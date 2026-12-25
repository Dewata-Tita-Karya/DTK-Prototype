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
const ctx = (peran) => ({ role: peran, pelaku: { nama: 'Uji', peran }, toast() {}, save() {}, go() {} });
const ctxPemilik = ctx('pemilik');
const ctxGudang = ctx('gudang');

test('panel transaksi memuat baris, pembayaran, dan aksi', () => {
  const s = DTK.seed();
  const p = DTK.panel.untuk(s, 'transaksi', 'TRX-202612-0003', 'pemilik');
  const html = p.render(s, 'TRX-202612-0003', ctxPemilik);
  assert.match(html, /Sisa tagihan/);
  assert.match(html, /data-aksi="retur"/);
});

test('catatan tak ada atau peran terlarang tidak membuka panel', () => {
  const s = DTK.seed();
  assert.equal(DTK.panel.untuk(s, 'transaksi', 'TRX-X', 'pemilik'), null);
  assert.equal(DTK.panel.untuk(s, 'pelanggan', s.pelanggan[0].id, 'gudang'), null);
  assert.equal(DTK.panel.untuk(s, 'stok', 'x', 'pemilik'), null);
});

test('panel surat jalan dan produk untuk gudang tanpa harga dan pelanggan', () => {
  const s = DTK.seed();
  const sj = s.suratJalan[0].nomor;
  const a = DTK.panel.untuk(s, 'suratjalan', sj, 'gudang').render(s, sj, ctxGudang);
  assert.ok(!a.includes('Rp') && !a.includes('Penerima'));
  const sku = s.products[0].sku;
  const b = DTK.panel.untuk(s, 'produk', sku, 'gudang').render(s, sku, ctxGudang);
  assert.ok(!b.includes('Rp'));
});

test('setiap jenis panel merender catatan contoh pertama', () => {
  const s = DTK.seed();
  const contoh = { penawaran: s.penawaran[0].nomor, transaksi: s.transaksi[0].nomor, invoice: s.transaksi[0].nomor, suratjalan: s.suratJalan[0].nomor, pembayaran: s.pembayaran[0].nomor, pelanggan: s.pelanggan[0].id, produk: s.products[0].sku };
  for (const [layar, id] of Object.entries(contoh)) {
    const p = DTK.panel.untuk(s, layar, id, 'pemilik');
    assert.ok(p, layar);
    assert.ok(p.render(s, id, ctxPemilik).length > 50, layar);
  }
});
