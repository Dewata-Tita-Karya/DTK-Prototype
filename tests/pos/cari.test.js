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

test('nomor dokumen ditemukan', () => {
  const g = DTK.cari(DTK.seed(), 'trx-202612-0003', 'pemilik');
  assert.equal(g[0].grup, 'Dokumen');
  assert.equal(g[0].item[0].rute, '#transaksi/TRX-202612-0003');
});

test('semua kata kueri harus cocok, tidak peka huruf besar', () => {
  const g = DTK.cari(DTK.seed(), 'ELBOW tirtaflow', 'pemilik');
  const produk = g.find((x) => x.grup === 'Produk');
  assert.ok(produk.item.length >= 1);
  assert.ok(produk.item.every((i) => /elbow/i.test(i.label)));
});

test('gudang tidak mendapat pelanggan, harga, atau dokumen uang', () => {
  const s = DTK.seed();
  for (const q of ['contoh', 'trx', 'inv', 'pmb', 'pnw', 'pipa']) {
    const g = DTK.cari(s, q, 'gudang');
    assert.ok(!g.some((x) => x.grup === 'Pelanggan'), q);
    assert.ok(!JSON.stringify(g).includes('Rp'), q);
    assert.ok(g.flatMap((x) => x.item).every((i) => !/^#(transaksi|invoice|pembayaran|penawaran)/.test(i.rute)), q);
  }
  assert.ok(DTK.cari(s, 'sj-202612-0001', 'gudang')[0].item.length);
});

test('halaman ditemukan dan dibatasi peran', () => {
  assert.ok(DTK.cari(DTK.seed(), 'tagihan', 'admin').some((x) => x.grup === 'Halaman'));
  assert.ok(!DTK.cari(DTK.seed(), 'akun', 'admin').some((x) => x.grup === 'Halaman'));
});

test('kueri kosong menampilkan yang terakhir, maksimal 5 per grup', () => {
  const t = [{ label: 'A', sub: '', rute: '#produk' }];
  assert.deepEqual(DTK.cari(DTK.seed(), '  ', 'pemilik', t), [{ grup: 'Terakhir', item: t }]);
  assert.ok(DTK.cari(DTK.seed(), 'pipa', 'pemilik').every((x) => x.item.length <= 5));
});

test('riwayat terakhir disaring peran: gudang tidak melihat dokumen uang atau pelanggan', () => {
  const t = [
    { label: 'TRX-202612-0003', sub: 'Made Misal', rute: '#transaksi/TRX-202612-0003' },
    { label: 'Wayan Contoh', sub: '', rute: '#pelanggan/PLG-1' },
    { label: 'SJ-202612-0001', sub: '', rute: '#suratjalan/SJ-202612-0001' },
  ];
  assert.deepEqual(DTK.cari(DTK.seed(), '', 'gudang', t), [{ grup: 'Terakhir', item: [t[2]] }]);
});
