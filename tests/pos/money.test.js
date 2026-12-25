const test = require('node:test');
const assert = require('node:assert/strict');
const { isValidQty, lineNet, docTotal, returValue, balance } = require('../../js/rules.js');

test('qty meter dua desimal, batang bulat', () => {
  assert.equal(isValidQty(2.5, 'meter'), true);
  assert.equal(isValidQty(2.555, 'meter'), false);
  assert.equal(isValidQty(2.5, 'batang'), false);
  assert.equal(isValidQty(0, 'pcs'), false);
  assert.equal(isValidQty(-1, 'pcs'), false);
  assert.equal(isValidQty(NaN, 'pcs'), false);
});

test('total R-021 dengan PPN 11%', () => {
  const t = docTotal({lines:[{qty:10,harga:45000,diskonBaris:0},{qty:2.5,harga:12345,diskonBaris:0}], diskon:10000, ppnRate:11, biaya:50000});
  assert.deepEqual(t, {subtotal:480863, diskon:10000, dpp:470863, ppn:51795, biaya:50000, total:572658});
});

test('PPN di luar 0/11/12 ditolak', () => {
  assert.throws(() => docTotal({lines:[], diskon:0, ppnRate:10, biaya:0}), /PPN tidak sah/);
});

test('nilai retur pakai harga neto baris dan PPN dokumen', () => {
  assert.equal(returValue({qty:10,harga:45000,diskonBaris:50000}, 2, 11), 88800);
});

test('sisa tagihan, lunas, kelebihan jadi refund', () => {
  assert.deepEqual(balance({total:100000, payments:[], returs:[]}), {dibayar:0, sisa:100000, refund:0, status:'Belum bayar'});
  assert.deepEqual(balance({total:100000, payments:[{jumlah:40000}], returs:[]}), {dibayar:40000, sisa:60000, refund:0, status:'Sebagian'});
  assert.deepEqual(balance({total:100000, payments:[{jumlah:100000}], returs:[{nilai:30000}]}), {dibayar:100000, sisa:0, refund:30000, status:'Lunas'});
});

test('lineNet pembulatan qty desimal', () => {
  assert.equal(lineNet({qty:1.15, harga:12350, diskonBaris:0}), 14203);
});

test('retur dikali faktor diskon dokumen', () => {
  assert.equal(returValue({qty:1, harga:100000, diskonBaris:0}, 1, 0, 0.9), 90000);
});
