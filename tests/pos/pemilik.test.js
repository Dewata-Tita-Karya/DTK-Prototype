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
const NO = 'TRX-202612-0001';
const retur = { baris: 0, qty: 5, kondisi: 'layak', lokasi: 'Gudang' };
const koreksi = { jenis: 'koreksi', sku: 'TF-AW-100', lokasi: 'Gudang', qty: -2, alasan: 'hitung' };

test('retur disetujui pemilik: stok naik, sisa tagihan turun', () => {
  const s = DTK.seed();
  const stok = s.stock['Gudang|TF-AW-100'];
  const sisa = DTK.ops.tagihan(s, s.transaksi[0]).sisa;
  const r = DTK.ops.ajukanRetur(s, NO, retur, ADMIN, now);
  assert.equal(s.stock['Gudang|TF-AW-100'], stok);
  DTK.ops.setujui(s, 'retur', r.id, PEMILIK, now);
  assert.equal(s.stock['Gudang|TF-AW-100'], stok + 5);
  assert.equal(DTK.ops.tagihan(s, s.transaksi[0]).sisa, sisa - r.nilai);
  assert.throws(() => DTK.ops.setujui(s, 'retur', r.id, PEMILIK, now), /sudah diproses/);
});

test('batal: gudang tidak boleh menyetujui; tolak tidak mengubah stok; batal kedua kali', () => {
  const s = DTK.seed();
  DTK.ops.ajukanBatal(s, NO, 'salah', ADMIN, now);
  const sebelum = structuredClone(s);
  assert.throws(() => DTK.ops.setujui(s, 'batal', NO, GUDANG, now), /Peran/);
  assert.deepEqual(s, sebelum);
  DTK.ops.tolak(s, 'batal', NO, ADMIN);
  assert.equal(s.transaksi[0].batalStatus, 'ditolak');
  assert.deepEqual(s.stock, sebelum.stock);
  DTK.ops.ajukanBatal(s, NO, 'salah', ADMIN, now);
  DTK.ops.setujui(s, 'batal', NO, ADMIN, now);
  assert.equal(s.transaksi[0].status, 'batal');
  assert.throws(() => DTK.ops.applyBatal(s, NO, PEMILIK, now), /sudah batal/);
  assert.throws(() => DTK.ops.ajukanBatal(s, NO, 'x', PEMILIK, now), /sudah batal/);
});

test('koreksi: setuju mengubah stok, tolak tidak, gagal stok tetap menunggu', () => {
  const s = DTK.seed();
  const stok = s.stock['Gudang|TF-AW-100'];
  const ajukan = () => { DTK.ops.catatMutasi(s, koreksi, GUDANG, now); return s.mutasi.at(-1).id; };
  const a = ajukan();
  assert.throws(() => DTK.ops.setujui(s, 'mutasi', a, ADMIN, now), /Peran/);
  DTK.ops.setujui(s, 'mutasi', a, PEMILIK, now);
  assert.equal(s.stock['Gudang|TF-AW-100'], stok - 2);
  const b = ajukan();
  DTK.ops.tolak(s, 'mutasi', b, PEMILIK);
  assert.equal(s.mutasi.at(-1).status, 'ditolak');
  assert.equal(s.stock['Gudang|TF-AW-100'], stok - 2);
  const c = ajukan();
  s.stock['Gudang|TF-AW-100'] = 1;
  assert.throws(() => DTK.ops.setujui(s, 'mutasi', c, PEMILIK, now), /Stok tidak cukup/);
  assert.equal(s.mutasi.at(-1).status, 'menunggu');
  assert.equal(s.stock['Gudang|TF-AW-100'], 1);
});

test('koreksi dan rusak wajib alasan', () => {
  const s = DTK.seed();
  for (const jenis of ['koreksi', 'rusak_hilang']) {
    assert.throws(() => DTK.ops.catatMutasi(s, { ...koreksi, jenis, qty: 1, alasan: '  ' }, PEMILIK, now), /Alasan/);
  }
});

test('peran akun: hanya pemilik, minimal satu pemilik', () => {
  const s = DTK.seed();
  const sebelum = structuredClone(s);
  assert.throws(() => DTK.ops.ubahPeran(s, 'AKN-2', ['gudang'], ADMIN), /pemilik/);
  assert.throws(() => DTK.ops.ubahPeran(s, 'AKN-1', ['admin'], PEMILIK), /minimal satu akun/);
  assert.deepEqual(s, sebelum);
  DTK.ops.ubahPeran(s, 'AKN-2', ['admin', 'gudang'], PEMILIK);
  assert.deepEqual(s.akun[1].peran, ['admin', 'gudang']);
});

test('layar pemilik: tombol sesuai peran, teks di-escape, batal tidak dihitung', () => {
  const s = DTK.seed();
  const layar = (id) => DTK.screens.find((x) => x.id === id);
  DTK.ops.ajukanBatal(s, NO, '<b>x</b>', ADMIN, now);
  DTK.ops.catatMutasi(s, koreksi, GUDANG, now);
  const admin = layar('persetujuan').render(s, { role: 'admin' });
  assert.ok(!admin.includes('<b>x</b>') && admin.includes(`batal:${NO}`) && !admin.includes('mutasi:MT-'));
  assert.ok(layar('persetujuan').render(s, { role: 'pemilik' }).includes('mutasi:MT-'));
  assert.ok(!layar('akun').render(s, { role: 'admin' }).includes('data-aksi'));
  for (const id of ['ringkasan', 'persetujuan']) assert.deepEqual(layar(id).hiddenFor, ['gudang']);
  assert.deepEqual(layar('akun').hiddenFor, ['gudang', 'admin']);
  assert.ok(layar('mutasi').render(s, { role: 'gudang' }).includes('Koreksi hitung fisik'));
  DTK.ops.applyBatal(s, NO, PEMILIK, now);
  assert.ok(!layar('ringkasan').render(s, { role: 'pemilik' }).includes(NO));
});
