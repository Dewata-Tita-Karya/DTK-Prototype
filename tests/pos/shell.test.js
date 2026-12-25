const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const els = {};
const fake = () => ({ classList: { add() {}, remove() {}, toggle() {} }, addEventListener() {}, replaceChildren(c) { this.child = c; } });
const memory = { dtk_pos_v1: '{rusak' };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.location = { hash: '#backlog' };
globalThis.localStorage = { getItem: (k) => memory[k] ?? null, setItem: (k, v) => { memory[k] = v; } };
globalThis.document = { getElementById: (id) => (els[id] ||= fake()), createElement: fake };

// Urutan muat diambil dari index.html, jadi berkas yang salah urut atau hilang gagal di sini.
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, src] of html.matchAll(/<script src="\.\/(.+?)"/g)) fs.existsSync(path.join(root, src)) && require(path.join(root, src));

test('LocalStorage rusak atau salah bentuk memuat data contoh', () => {
  for (const rusak of ['{rusak', '[]', '{"ui":{}}', 'null']) {
    memory.dtk_pos_v1 = rusak;
    assert.deepEqual(DTK.store.load(), DTK.seed());
  }
});

test('aplikasi boot dan layar Backlog tampil', () => {
  assert.equal(els['page-title'].textContent, 'Backlog');
  for (const b of DTK.BACKLOG) assert.ok(els['app-content'].child.innerHTML.includes(DTK.ui.esc(b.ringkas)));
});

test('data contoh konsisten', () => {
  const s = DTK.seed();
  const skus = new Set(s.products.map((p) => p.sku));
  assert.equal(skus.size, s.products.length);
  assert.ok(Object.values(s.stock).every((n) => n >= 0));
  for (const d of [...s.transaksi, ...s.penawaran]) {
    for (const l of d.lines) {
      assert.ok(skus.has(l.sku));
      assert.ok(DTK.rules.isValidQty(l.qty, l.satuan));
    }
  }
});
