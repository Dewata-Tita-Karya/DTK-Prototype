const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

globalThis.window = globalThis;
require(path.join(__dirname, '..', '..', 'js', 'ui.js'));

test('kolom angka rata kanan dan baris bisa diklik', () => {
  const h = DTK.ui.table(['No', 'Total'], [['A', 'Rp 1']], { angka: [1], klik: ['#transaksi/A'] });
  assert.match(h, /<td class="num">Rp 1<\/td>/);
  assert.match(h, /<th class="num">Total<\/th>/);
  assert.match(h, /data-rute="#transaksi\/A"/);
});

test('tabel tanpa opsi tetap seperti semula', () => {
  assert.equal(DTK.ui.table(['A'], [['x']]), '<div class="table-wrap"><table><thead><tr><th>A</th></tr></thead><tbody><tr><td>x</td></tr></tbody></table></div>');
});

test('pill dan ikon di-escape dan berlabel kelas', () => {
  assert.equal(DTK.ui.pill('<b>', 'ok'), '<span class="pill ok">&lt;b&gt;</span>');
  assert.match(DTK.ui.ikon('cari'), /href="#i-cari"/);
});

test('setiap ikon menu ada di sprite', () => {
  for (const n of ['ringkasan', 'jual', 'pelanggan', 'kirim', 'tagih', 'stok', 'setuju', 'akun', 'cari', 'tutup', 'perkecil', 'keluar', 'tambah', 'cetak'])
    assert.match(DTK.ui.SPRITE, new RegExp(`id="i-${n}"`));
});

test('status kosong memakai judul yang di-escape', () => {
  assert.match(DTK.ui.kosong('<x>'), /<b>&lt;x&gt;<\/b>/);
});
