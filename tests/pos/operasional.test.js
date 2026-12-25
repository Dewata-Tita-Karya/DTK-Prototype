const test = require('node:test');
const assert = require('node:assert/strict');
const PEMILIK = { nama: 'Pemilik Contoh', peran: 'pemilik' };
const ADMIN = { nama: 'Admin Contoh', peran: 'admin' };
const GUDANG = { nama: 'Gudang Contoh', peran: 'gudang' };
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
globalThis.window = globalThis;
// app.js tidak dimuat: hanya berkas data, operasi, dan layar.
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, src] of html.matchAll(/<script src="\.\/(.+?)"/g)) {
  if (src !== 'js/app.js') fs.existsSync(path.join(root, src)) && require(path.join(root, src));
}

const R = DTK.rules;
const now = new Date('2026-12-24T04:00:00.000Z');
const salinan = () => DTK.seed();
const tanpaStatus = (lines) => lines.map(({ sku, qty, harga, diskonBaris }) => ({ sku, qty, harga, diskonBaris }));

test('permintaan jadi penawaran: pelanggan dan baris tersalin', () => {
  const s = salinan();
  const m = s.permintaan[0];
  const p = DTK.ops.permintaanKePenawaran(s, m.ref, now);
  assert.deepEqual(p.lines.map(({ sku, qty }) => ({ sku, qty })), m.lines);
  assert.equal(p.status, 'Draf');
  assert.equal(p.berlakuSampai, '2026-12-31T04:00:00.000Z');
  assert.equal(DTK.ui.pelanggan(s, p.pelangganId).nama, m.pelanggan.nama);
  assert.equal(s.permintaan[0].status, 'diproses');
  assert.throws(() => DTK.ops.permintaanKeTransaksi(s, m.ref, 'telepon', now), /sudah diproses/);
});

test('penawaran jadi transaksi: harga disalin, hanya sekali', () => {
  const s = salinan();
  assert.throws(() => DTK.ops.penawaranKeTransaksi(s, 'PNW-202612-0002', now), /belum disetujui/);
  DTK.ops.ubahStatusPenawaran(s, 'PNW-202612-0002', 'Disetujui');
  s.products.find((p) => p.sku === 'BP-HR-032').hargaJual = 1;
  const t = DTK.ops.penawaranKeTransaksi(s, 'PNW-202612-0002', now);
  const p = s.penawaran.find((x) => x.nomor === 'PNW-202612-0002');
  assert.deepEqual(tanpaStatus(t.lines), tanpaStatus(p.lines));
  assert.equal(R.docTotal(t).total, R.docTotal(p).total);
  assert.equal(t.sumber, 'penawaran');
  assert.equal(t.jatuhTempo, '2027-01-23T04:00:00.000Z');
  assert.throws(() => DTK.ops.penawaranKeTransaksi(s, p.nomor, now), /sudah jadi/);
});

test('serah terima melebihi stok atau sisa tidak mengubah state', () => {
  const s = salinan();
  s.stock['Toko|BP-HM-025'] = 1;
  const sebelum = structuredClone(s);
  // Baris kedua sah; baris pertama gagal stok, jadi tidak boleh ada yang tersimpan.
  assert.throws(() => DTK.ops.serahTerima(s, 'TRX-202612-0002', [12.5, 2], 'Toko', ADMIN, now), /Stok tidak cukup/);
  assert.throws(() => DTK.ops.serahTerima(s, 'TRX-202612-0002', [0, 3], 'Toko', ADMIN, now), /Melebihi sisa/);
  assert.deepEqual(s, sebelum);
  DTK.ops.serahTerima(s, 'TRX-202612-0002', [0, 2], 'Toko', ADMIN, now);
  assert.equal(s.stock['Toko|RK-LEM-040'], sebelum.stock['Toko|RK-LEM-040'] - 2);
});

test('batal dan retur admin menunggu; pemilik langsung berlaku', () => {
  const s = salinan();
  const no = 'TRX-202612-0001';
  const stok = s.stock['Gudang|TF-AW-100'];
  assert.throws(() => DTK.ops.ajukanBatal(s, no, '  ', ADMIN, now), /Alasan/);
  DTK.ops.ajukanBatal(s, no, 'salah pesan', ADMIN, now);
  assert.equal(s.transaksi[0].batalStatus, 'menunggu');
  assert.equal(s.transaksi[0].status, 'aktif');
  assert.equal(s.stock['Gudang|TF-AW-100'], stok);
  DTK.ops.applyBatal(s, no, PEMILIK, now);
  assert.equal(s.transaksi[0].status, 'batal');
  assert.equal(s.stock['Gudang|TF-AW-100'], stok + 20);
  assert.equal(s.pembayaran.reduce((n, p) => n + p.jumlah, 0), 0);

  const r = salinan();
  const data = { baris: 0, qty: 20, kondisi: 'layak', lokasi: 'Gudang' };
  const antre = DTK.ops.ajukanRetur(r, no, data, ADMIN, now);
  assert.equal(antre.nilai, 20 * 49000);
  assert.equal(r.stock['Gudang|TF-AW-100'], stok);
  assert.throws(() => DTK.ops.ajukanRetur(r, no, { ...data, qty: 1 }, ADMIN, now), /retur/);
  assert.throws(() => DTK.ops.ajukanBatal(r, no, 'x', PEMILIK, now), /menunggu/);
  DTK.ops.applyRetur(r, antre.id, PEMILIK, now);
  assert.equal(r.stock['Gudang|TF-AW-100'], stok + 20);
  assert.throws(() => DTK.ops.ajukanBatal(r, no, 'x', PEMILIK, now), /retur/);
});

test('kasir: satu langkah, lunas; stok kurang tidak meninggalkan jejak', () => {
  const s = salinan();
  const lines = [DTK.ops.baris(s, { sku: 'TF-EL-050', qty: 3 })];
  const no = DTK.ops.kasir(s, { pelangganId: 'PLG-1', lines, metode: 'Tunai' }, ADMIN, now);
  const t = s.transaksi.find((x) => x.nomor === no);
  assert.equal(t.lines[0].terkirim, 3);
  const bayar = R.balance({ total: R.docTotal(t).total, payments: s.pembayaran.filter((p) => p.transaksi === no), returs: [] });
  assert.equal(bayar.status, 'Lunas');
  const sebelum = structuredClone(s);
  assert.throws(() => DTK.ops.kasir(s, { pelangganId: 'PLG-1', lines: [DTK.ops.baris(s, { sku: 'TF-EL-050', qty: 9999 })], metode: 'Tunai' }, ADMIN, now), /Stok tidak cukup/);
  assert.deepEqual(s, sebelum);
});

test('nama produk melewati bagian kosong, dan semua layar bisa digambar', () => {
  assert.equal(DTK.namaProduk({ induk: 'Lem', merek: 'R', diameter: '-', panjang: '' }), 'Lem R');
  const s = salinan();
  s.pelanggan[0].nama = '<img>';
  for (const layar of DTK.screens) {
    const out = layar.render(s, { role: 'pemilik' });
    assert.ok(out.length && !out.includes('<img>') && !out.includes('undefined'), layar.id);
  }
});
