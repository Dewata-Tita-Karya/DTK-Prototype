const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
globalThis.window = globalThis;
for (const f of ['js/rules.js', 'js/ui.js', 'js/seed.js', 'js/config.example.js', 'js/auth.js']) require(path.join(root, f));

const cfg = { akun: [{ id: 'AKN-1', sandi: 'demo1' }, { id: 'AKN-4', sandi: 'demo4' }, { id: 'AKN-9', sandi: 'x' }] };

test('login benar memakai peran pertama', () => {
  assert.deepEqual(DTK.auth.login(cfg, DTK.seed().akun, 'AKN-4', 'demo4'), { id: 'AKN-4', peranAktif: 'admin' });
});

test('login salah atau akun tanpa pasangan ditolak', () => {
  for (const [id, s] of [['AKN-1', 'salah'], ['AKN-7', 'demo1'], ['AKN-9', 'x']])
    assert.throws(() => DTK.auth.login(cfg, DTK.seed().akun, id, s), /ID atau sandi salah/);
});

test('peran aktif yang dicabut jatuh ke peran pertama', () => {
  const akun = DTK.seed().akun;
  akun.find((a) => a.id === 'AKN-4').peran = ['gudang'];
  assert.deepEqual(DTK.auth.pelaku({ id: 'AKN-4', peranAktif: 'admin' }, akun), { nama: 'Serbabisa Contoh', peran: 'gudang' });
});

test('akun yang hilang tidak punya pelaku', () => {
  assert.equal(DTK.auth.pelaku({ id: 'AKN-7', peranAktif: 'admin' }, DTK.seed().akun), null);
});

test('config contoh punya satu akun per akun data contoh', () => {
  assert.equal(DTK.config.contoh, true);
  assert.deepEqual(DTK.config.akun.map((a) => a.id), DTK.seed().akun.map((a) => a.id));
});
