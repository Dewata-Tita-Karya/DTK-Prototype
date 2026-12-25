const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
globalThis.window = globalThis;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, src] of html.matchAll(/<script src="\.\/(.+?)"/g)) {
  if (src !== 'js/app.js' && fs.existsSync(path.join(root, src))) require(path.join(root, src));
}

test('gudang hanya melihat pengiriman dan persediaan', () => {
  assert.deepEqual(DTK.menu.untuk('gudang').map((m) => m.id), ['pengiriman', 'persediaan']);
});

test('pemilik melihat semua item, admin tanpa akun', () => {
  assert.equal(DTK.menu.untuk('pemilik').length, 8);
  assert.ok(!DTK.menu.untuk('admin').some((m) => m.id === 'akun'));
});

test('setiap tab menu adalah layar yang ada, dan setiap layar ada di menu', () => {
  const tabs = DTK.MENU.flatMap((m) => m.tabs);
  assert.deepEqual([...tabs].sort(), DTK.screens.map((s) => s.id).sort());
});

test('rute bolak-balik', () => {
  assert.deepEqual(DTK.rute.baca('#transaksi/TRX-202612-0003'), { layar: 'transaksi', id: 'TRX-202612-0003' });
  assert.deepEqual(DTK.rute.baca(''), { layar: '', id: null });
  assert.equal(DTK.rute.tulis('produk', 'PV/1'), '#produk/PV%2F1');
  assert.deepEqual(DTK.rute.baca('#produk/PV%2F1'), { layar: 'produk', id: 'PV/1' });
});

test('item menu untuk sebuah layar', () => {
  assert.equal(DTK.menu.itemDari('invoice').id, 'tagihan');
});
