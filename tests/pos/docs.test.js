const test = require('node:test');
const assert = require('node:assert/strict');
const { nextNumber, canCancel, needsApproval, canApprove, canSee } = require('../../js/rules.js');

test('nomor pertama bulan WITA', () => {
  assert.equal(nextNumber('INV', new Date('2026-12-31T16:30:00Z'), []), 'INV-202701-0001');
});

test('lanjut dari terbesar bulan ini, abaikan bulan lain dan kode lain', () => {
  const d = new Date('2027-01-10T02:00:00Z');
  assert.equal(nextNumber('INV', d, ['INV-202701-0002','INV-202612-0009','INV-202701-0001','SJ-202701-0005']), 'INV-202701-0003');
});

test('batal tidak boleh bila ada retur', () => {
  assert.equal(canCancel({status:'aktif', lines:[{diretur:0}]}), true);
  assert.equal(canCancel({status:'aktif', lines:[{diretur:1}]}), false);
  assert.equal(canCancel({status:'batal', lines:[]}), false);
});

test('persetujuan dan visibilitas peran', () => {
  assert.equal(needsApproval('pemilik','batal'), false);
  assert.equal(needsApproval('admin','retur'), true);
  assert.equal(needsApproval('gudang','datang'), false);
  assert.equal(canApprove('admin','batal'), true);
  assert.equal(canApprove('admin','koreksi'), false);
  assert.equal(canSee('gudang','harga'), false);
  assert.equal(canSee('admin','hargaBeli'), true);
});

test('nomor lanjut melewati 9999 tanpa mengulang', () => {
  assert.equal(nextNumber('INV', new Date('2027-01-10T02:00:00Z'), ['INV-202701-9999']), 'INV-202701-10000');
  assert.equal(nextNumber('INV', new Date('2027-01-10T02:00:00Z'), ['INV-202701-10000']), 'INV-202701-10001');
});
