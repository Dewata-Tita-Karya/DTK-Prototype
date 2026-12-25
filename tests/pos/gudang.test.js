const test = require('node:test');
const assert = require('node:assert/strict');
const PEMILIK = { nama: 'Pemilik Contoh', peran: 'pemilik' };
const ADMIN = { nama: 'Admin Contoh', peran: 'admin' };
const GUDANG = { nama: 'Gudang Contoh', peran: 'gudang' };
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
globalThis.window = globalThis;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, src] of html.matchAll(/<script src="\.\/(.+?)"/g)) {
  if (src !== 'js/app.js') fs.existsSync(path.join(root, src)) && require(path.join(root, src));
}

const now = new Date('2026-12-24T04:00:00.000Z');
const NO = 'TRX-202612-0001'; // sisa: baris 0 = 30, baris 1 = 0

test('dua surat jalan bertahap menghabiskan sisa; ketiga ditolak', () => {
  const s = DTK.seed();
  const stok = s.stock['Gudang|TF-AW-100'];
  const a = DTK.ops.buatSuratJalan(s, NO, [10, 0], 'Gudang', { sopir: 'Sopir Contoh' }, GUDANG, now);
  const b = DTK.ops.buatSuratJalan(s, NO, [20, 0], 'Gudang', {}, GUDANG, now);
  assert.deepEqual([a.nomor, b.nomor], ['SJ-202612-0002', 'SJ-202612-0003']);
  assert.equal(s.transaksi[0].lines[0].terkirim, 50);
  assert.equal(s.stock['Gudang|TF-AW-100'], stok - 30);
  assert.equal(s.mutasi.at(-1).alasan, b.nomor);
  const sebelum = structuredClone(s);
  assert.throws(() => DTK.ops.buatSuratJalan(s, NO, [1, 0], 'Gudang', {}, GUDANG, now), /Melebihi sisa/);
  assert.deepEqual(s, sebelum);
  // Batal mengembalikan juga barang yang keluar lewat surat jalan.
  DTK.ops.applyBatal(s, NO, PEMILIK, now);
  assert.equal(s.stock['Gudang|TF-AW-100'], stok + 20);
});

test('surat jalan melebihi stok tidak mengubah state', () => {
  const s = DTK.seed();
  s.stock['Gudang|TF-AW-100'] = 1;
  const sebelum = structuredClone(s);
  assert.throws(() => DTK.ops.buatSuratJalan(s, NO, [2, 0], 'Gudang', {}, GUDANG, now), /Stok tidak cukup/);
  assert.deepEqual(s, sebelum);
});

test('koreksi gudang menunggu; pemilik langsung berlaku', () => {
  const s = DTK.seed();
  const data = { jenis: 'koreksi', sku: 'TF-AW-100', lokasi: 'Gudang', qty: -2, alasan: 'hitung' };
  const stok = s.stock['Gudang|TF-AW-100'];
  DTK.ops.catatMutasi(s, data, GUDANG, now);
  assert.equal(s.mutasi.at(-1).status, 'menunggu');
  assert.equal(s.stock['Gudang|TF-AW-100'], stok);
  DTK.ops.catatMutasi(s, data, PEMILIK, now);
  assert.equal(s.mutasi.at(-1).status, 'berlaku');
  assert.equal(s.stock['Gudang|TF-AW-100'], stok - 2);
  const sebelum = structuredClone(s);
  assert.throws(() => DTK.ops.catatMutasi(s, { ...data, qty: -9999 }, GUDANG, now), /Stok tidak cukup/);
  assert.throws(() => DTK.ops.catatMutasi(s, { ...data, jenis: 'jual', qty: 1 }, PEMILIK, now), /Jenis/);
  assert.throws(() => DTK.ops.catatMutasi(s, { ...data, jenis: 'pindah', qty: 1, tujuan: 'Gudang' }, GUDANG, now), /sama/);
  assert.deepEqual(s, sebelum);
});

test('ubah harga: wajib alasan dan berwenang; dokumen lama tetap', () => {
  const s = DTK.seed();
  const sebelum = structuredClone(s);
  assert.throws(() => DTK.ops.ubahHarga(s, 'TF-AW-100', 'hargaJual', 50000, ' ', PEMILIK, now), /Alasan/);
  assert.throws(() => DTK.ops.ubahHarga(s, 'TF-AW-100', 'hargaJual', 50000, 'x', GUDANG, now), /Peran/);
  assert.deepEqual(s, sebelum);
  DTK.ops.ubahHarga(s, 'TF-AW-100', 'hargaJual', 50000, 'naik', ADMIN, now);
  assert.equal(s.hargaLog.length, sebelum.hargaLog.length + 1);
  assert.deepEqual(s.hargaLog.at(-1), { sku: 'TF-AW-100', field: 'hargaJual', lama: 49000, baru: 50000, alasan: 'naik', oleh: 'Admin Contoh', olehPeran: 'admin', waktu: now.toISOString() });
  assert.equal(s.transaksi[0].lines[0].harga, 49000);
});

test('layar gudang tanpa harga untuk peran gudang; cetak SJ memuat alamat', () => {
  const s = DTK.seed();
  const layar = (id) => DTK.screens.find((x) => x.id === id);
  for (const id of ['produk', 'stok', 'mutasi', 'suratjalan']) {
    assert.ok(!layar(id).hiddenFor);
    assert.ok(!/Rp|Harga/.test(layar(id).render(s, { role: 'gudang' })), id);
  }
  assert.ok(layar('produk').render(s, { role: 'pemilik' }).includes('Harga beli'));
  // Buka pratinjau cetak lewat handler klik yang sama dengan browser.
  let klik;
  const ctx = { role: 'gudang', go() {}, toast: assert.fail };
  layar('suratjalan').bind({ addEventListener: (_, f) => { klik = f; } }, s, ctx);
  klik({ target: { closest: () => ({ dataset: { aksi: 'lihat', id: 'SJ-202612-0001' } }) } });
  const out = layar('suratjalan').render(s, ctx);
  assert.ok(out.includes('Jalan Karangan 1') && out.includes('Wayan Contoh') && !/Rp|Harga|undefined|0800-0000-0001/.test(out));
});

test('riwayat harga mencatat nama dan peran pelaku', () => {
  const s = DTK.seed();
  DTK.ops.ubahHarga(s, s.products[0].sku, 'hargaJual', 1000, 'Naik', ADMIN, new Date());
  const log = s.hargaLog.at(-1);
  assert.equal(log.oleh, 'Admin Contoh');
  assert.equal(log.olehPeran, 'admin');
});
