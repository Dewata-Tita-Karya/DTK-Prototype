const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const els = {};
const fake = () => ({
  innerHTML: '', textContent: '', dataset: {},
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {}, insertAdjacentHTML() {},
  querySelector: () => fake(), querySelectorAll: () => [],
  replaceChildren(c) { this.child = c; },
});
const memory = { dtk_pos_v1: '{rusak' };
const sesiMem = {};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.innerWidth = 1280;
globalThis.location = { hash: '#backlog' };
globalThis.localStorage = { getItem: (k) => memory[k] ?? null, setItem: (k, v) => { memory[k] = v; } };
globalThis.sessionStorage = { getItem: (k) => sesiMem[k] ?? null, setItem: (k, v) => { sesiMem[k] = v; }, removeItem: (k) => { delete sesiMem[k]; } };
globalThis.document = { getElementById: (id) => (els[id] ||= fake()), createElement: fake, body: fake(), addEventListener() {} };

// Urutan muat diambil dari index.html, jadi berkas yang salah urut atau hilang gagal di sini.
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, src] of html.matchAll(/<script src="\.\/(.+?)"/g)) fs.existsSync(path.join(root, src)) && require(path.join(root, src));

test('LocalStorage rusak atau salah bentuk memuat data contoh', () => {
  for (const rusak of ['{rusak', '[]', '{"ui":{}}', 'null']) {
    memory.dtk_pos_v1 = rusak;
    assert.deepEqual(DTK.store.load(), DTK.seed());
  }
});

test('tanpa sesi, aplikasi menampilkan form login', () => {
  assert.match(els.app.innerHTML, /<form/);
  assert.match(els.app.innerHTML, /Masuk/);
});

test('gudang masuk: menu tanpa pelanggan dan tanpa harga, rute tak dikenal jatuh ke layar pertama', () => {
  DTK.auth.simpan({ id: 'AKN-3', peranAktif: 'gudang' });
  location.hash = '#pelanggan';
  // muat ulang app dengan sesi baru
  delete require.cache[require.resolve(path.join(root, 'js/app.js'))];
  require(path.join(root, 'js/app.js'));
  assert.doesNotMatch(els.app.innerHTML, /Pelanggan/);
  assert.match(els.app.innerHTML, /aria-current="page"[^>]*aria-label="Pengiriman"/);
  assert.doesNotMatch(els.halaman.child.innerHTML, /Rp/);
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
