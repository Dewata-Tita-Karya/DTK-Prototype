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

const now = new Date('2026-12-24T04:00:00.000Z');
const no = 'TRX-202612-0002';
const trx = (s) => s.transaksi.find((t) => t.nomor === no);
const tagihan = (s) => DTK.ops.tagihan(s, trx(s));
const bayar = (s, jumlah, metode = 'DP') => DTK.ops.bayar(s, no, { metode, jumlah }, now);
const layar = (id) => DTK.screens.find((x) => x.id === id);

test('DP 40% lalu sisanya: Sebagian lalu Lunas, nomor PMB urut', () => {
  const s = DTK.seed();
  const { total } = tagihan(s);
  const dp = Math.round(total * 0.4);
  assert.equal(tagihan(s).status, 'Belum bayar');
  assert.equal(bayar(s, dp).nomor, 'PMB-202612-0002');
  assert.equal(tagihan(s).status, 'Sebagian');
  assert.equal(bayar(s, total - dp, 'Transfer').nomor, 'PMB-202612-0003');
  assert.deepEqual(tagihan(s), { total, dibayar: total, sisa: 0, refund: 0, status: 'Lunas' });
});

test('bayar melebihi sisa ditolak tanpa mengubah state', () => {
  const s = DTK.seed();
  const { total } = tagihan(s);
  assert.throws(() => bayar(s, total + 1), /melebihi sisa/);
  assert.deepEqual(s, DTK.seed());
  bayar(s, total);
  assert.throws(() => bayar(s, 1), /melebihi sisa/);
});

test('retur berlaku mengurangi sisa; setelah lunas jadi pengembalian', () => {
  const s = DTK.seed();
  const { total } = tagihan(s);
  s.retur.push({ transaksi: no, nilai: 1000, status: 'menunggu' });
  assert.equal(tagihan(s).sisa, total);
  s.retur.at(-1).status = 'berlaku';
  assert.equal(tagihan(s).sisa, total - 1000);
  assert.throws(() => bayar(s, total), /melebihi sisa/);
  s.retur.at(-1).status = 'menunggu';
  bayar(s, total);
  s.retur.at(-1).status = 'berlaku';
  assert.equal(tagihan(s).status, 'Lunas');
  assert.equal(tagihan(s).refund, 1000);
});

test('jumlah atau metode tidak sah ditolak tanpa mengubah state', () => {
  const s = DTK.seed();
  for (const jumlah of [0, -5, 1.5, NaN, 1e300]) assert.throws(() => bayar(s, jumlah), /Jumlah/);
  assert.throws(() => bayar(s, 100, 'Pembalik'), /Metode/);
  assert.deepEqual(s, DTK.seed());
});

test('invoice sekali per transaksi', () => {
  const s = DTK.seed();
  assert.equal(DTK.ops.terbitkanInvoice(s, no, now).nomor, 'INV-202612-0002');
  assert.throws(() => DTK.ops.terbitkanInvoice(s, no, now), /sudah diterbitkan/);
  assert.equal(s.invoice.length, 2);
});

test('transaksi batal: tampil Batal, tanpa tagihan, pengembalian, invoice, atau pembayaran', () => {
  const s = DTK.seed();
  bayar(s, 1000);
  s.transaksi = [trx(s)];
  DTK.ops.applyBatal(s, no, PEMILIK, now);
  const b = tagihan(s);
  assert.deepEqual([b.status, b.sisa, b.refund, b.dibayar], ['Batal', 0, 0, 0]);
  assert.throws(() => DTK.ops.terbitkanInvoice(s, no, now), /batal/);
  assert.throws(() => bayar(s, 1000), /batal/);
  for (const id of ['invoice', 'pembayaran']) {
    const h = layar(id).render(s);
    assert.match(h, />Batal</);
    assert.doesNotMatch(h, /Belum bayar|data-aksi/);
  }
});

test('layar keuangan tersembunyi dari gudang', () => {
  for (const id of ['invoice', 'pembayaran']) assert.deepEqual(layar(id).hiddenFor, ['gudang']);
});
