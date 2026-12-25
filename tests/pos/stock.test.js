const test = require('node:test');
const assert = require('node:assert/strict');
const { applyMutation, remainingToDeliver, maxRetur } = require('../../js/rules.js');

test('datang lalu jual', () => {
  let s = applyMutation({}, {jenis:'datang', sku:'A', lokasi:'Gudang', qty:10});
  s = applyMutation(s, {jenis:'jual', sku:'A', lokasi:'Gudang', qty:4});
  assert.equal(s['Gudang|A'], 6);
});

test('tidak mengubah objek masukan', () => {
  const s = {'Gudang|A': 5};
  applyMutation(s, {jenis:'jual', sku:'A', lokasi:'Gudang', qty:1});
  assert.equal(s['Gudang|A'], 5);
});

test('stok tidak boleh negatif', () => {
  assert.throws(() => applyMutation({'Toko|A':1}, {jenis:'rusak_hilang', sku:'A', lokasi:'Toko', qty:2}), /Stok tidak cukup/);
});

test('pindah lokasi', () => {
  const s = applyMutation({'Gudang|A':5}, {jenis:'pindah', sku:'A', lokasi:'Gudang', tujuan:'Toko', qty:3});
  assert.deepEqual(s, {'Gudang|A':2, 'Toko|A':3});
});

test('pindah ke lokasi sama dan qty 0 ditolak', () => {
  assert.throws(() => applyMutation({'Toko|A':5}, {jenis:'pindah', sku:'A', lokasi:'Toko', tujuan:'Toko', qty:1}), /Lokasi tujuan sama/);
  assert.throws(() => applyMutation({'Toko|A':5}, {jenis:'jual', sku:'A', lokasi:'Toko', qty:0}));
});

test('koreksi bertanda', () => {
  assert.equal(applyMutation({'Toko|A':5}, {jenis:'koreksi', sku:'A', lokasi:'Toko', qty:-2})['Toko|A'], 3);
});

test('sisa kirim dan batas retur', () => {
  assert.equal(remainingToDeliver({qty:10, terkirim:4, diretur:0}), 6);
  assert.equal(remainingToDeliver({qty:10, terkirim:10, diretur:2}), 0);
  assert.equal(maxRetur({terkirim:4, diretur:1}), 3);
  assert.equal(maxRetur({terkirim:0, diretur:0}), 0);
});

test('desimal tidak menyisakan drift: jual 0.1 lalu 0.2 dari 0.3 jadi 0', () => {
  let s = applyMutation({'Toko|A':0.3}, {jenis:'jual', sku:'A', lokasi:'Toko', qty:0.1});
  s = applyMutation(s, {jenis:'jual', sku:'A', lokasi:'Toko', qty:0.2});
  assert.equal(s['Toko|A'], 0);
});

test('sisa kirim desimal tanpa drift', () => {
  assert.equal(remainingToDeliver({qty:0.3, terkirim:0.1, diretur:0}), 0.2);
  assert.equal(maxRetur({terkirim:0.3, diretur:0.1}), 0.2);
});

test('pindah tanpa tujuan ditolak', () => {
  assert.throws(() => applyMutation({'Gudang|A':5}, {jenis:'pindah', sku:'A', lokasi:'Gudang', qty:1}), /Lokasi tujuan wajib/);
});
