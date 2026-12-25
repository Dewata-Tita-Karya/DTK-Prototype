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
const ctxUntuk = (peran) => ({ role: peran, pelaku: { nama: 'Uji', peran }, toast() {}, save() {}, go() {} });
const LARANG = [/klik di sini/i, /silakan/i, /\p{Extended_Pictographic}/u, />\s*(OK|Ya|Submit)\s*</];

test('layar dan panel bebas frasa terlarang dan subjudul penjelasan', () => {
  const s0 = DTK.seed();
  for (const peran of ['pemilik', 'admin', 'gudang']) {
    for (const s of DTK.screens) {
      if ((s.hiddenFor || []).includes(peran)) continue;
      const h = s.render(DTK.seed(), ctxUntuk(peran));
      for (const r of LARANG) assert.doesNotMatch(h, r, `${s.id}/${peran}`);
      assert.doesNotMatch(h, /class="(muted|subtitle|eyebrow|subtext)"/, s.id);
    }
    for (const p of DTK.panels) {
      if ((p.hiddenFor || []).includes(peran)) continue;
      const id = { penawaran: s0.penawaran[0].nomor, transaksi: s0.transaksi[0].nomor, invoice: s0.transaksi[0].nomor, suratjalan: s0.suratJalan[0].nomor, pembayaran: s0.pembayaran[0].nomor, pelanggan: s0.pelanggan[0].id, produk: s0.products[0].sku }[p.layar];
      const h = p.render(s0, id, ctxUntuk(peran));
      for (const r of LARANG) assert.doesNotMatch(h, r, `panel ${p.layar}/${peran}`);
    }
  }
});

test('judul layar satu kata benda', () => {
  // 'Surat jalan' istilah dokumen DTK, dihitung satu kata benda.
  for (const s of DTK.screens) assert.match(s.judul, /^(\S+( & \S+)?|Surat jalan)$/, s.id);
});

test('daftar aturan terbuka tidak lagi ada di aplikasi', () => {
  assert.equal(DTK.BACKLOG, undefined);
  assert.ok(!html.includes('backlog'));
});
