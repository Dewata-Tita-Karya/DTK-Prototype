# Prototipe POS DTK Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prototipe statis back office POS DTK di `` yang menjalankan alur permintaan → penawaran → transaksi → invoice → surat jalan, pembayaran, stok per lokasi, persetujuan, dan backlog per bagian, dengan aturan hitungan teruji.

**Architecture:** Kerangka zip `dtk-pos-static` (shell, CSS, router hash) dipakai ulang. Aturan hitungan murni di `js/rules.js` (satu-satunya yang diuji), state di LocalStorage lewat `js/store.js`, satu modul layar per bagian di `js/screens/`, didaftarkan ke router di `js/app.js`.

**Tech Stack:** HTML, CSS, JavaScript script klasik (bukan ES modules) tanpa framework/build/CDN, dibuka klik dua kali `index.html`; `node --test` (Node v26).

**Spec:** `docs/superpowers/specs/2026-12-24-prototipe-pos-design.md`

## Global Constraints

- Kode prototipe di root repo: `index.html`, `css/`, `js/`; tes di `tests/pos/`. `README.md` root berlabel THROWAWAY: kode tidak disalin ke produksi.
- Tanpa framework, tanpa build, tanpa CDN, tanpa npm, tanpa `package.json`. Harus jalan dari `file://` (klik dua kali): tanpa ES modules, tanpa `fetch` berkas lokal. Setiap berkas `js/` adalah script klasik yang menambah ke `window.DTK` (`var DTK = window.DTK = window.DTK || {};`); `index.html` memuat urutan `rules, ui, seed, store, backlog, screens/*, app`. `js/rules.js` diakhiri `if (typeof module !== 'undefined') module.exports = DTK.rules;` (di Node, `window` tidak ada: pakai `globalThis`). Tes memakai `require('../../js/rules.js')`.
- Bahasa layar Indonesia. Desktop-first.
- Uang rupiah bulat; waktu bisnis WITA (`Asia/Makassar`) (R-071).
- PPN hanya 0, 11, atau 12 persen; bawaan 0 (R-021).
- Nomor dokumen `KODE-TAHUNBULAN-URUTAN` 4 digit, urut per bulan per kode: `PNW`, `TRX`, `INV`, `SJ`, `PMB` (R-050).
- Jatuh tempo bawaan 30 hari, masa berlaku penawaran 7 hari (R-023).
- Peran: `pemilik`, `admin`, `gudang`. Gudang tidak melihat harga, harga beli, margin, pembayaran, pelanggan; kecuali penerima dan alamat di surat jalan (R-057, R-049).
- Data karangan saja: merek, nama, telepon karangan. Jangan baca `products.xlsx` atau `lampiran/`.
- Setiap layar punya `refs` R/Q; bawaan usulan ditandai `Usulan — Q-xx` di mode tim.
- Kunci LocalStorage `dtk_pos_v1` (tidak memakai kunci zip `dtk_products`/`dtk_transactions`).
- Sebelum commit: `node --test "tests/pos/*.test.js"`, `uv run --no-project --with pytest --with openpyxl pytest tests -q`, `uv run --no-project python tools/check_trace.py docs` lolos.
- Commit: `chore(pos): <deskripsi huruf kecil>` (kode buangan, bukan fitur produksi).

## Review Focus

1. Jumlah desimal meter × harga ganjil menghasilkan pecahan float: total harus rupiah bulat (Task 1, `docTotal` 2,5 m).
2. Nomor dokumen saat daftar tidak urut atau ada nomor bulan lalu: urutan harus lanjut dari angka terbesar bulan ini (Task 2).
3. Pindah lokasi ke lokasi yang sama atau jumlah 0/negatif: harus ditolak (Task 2).
4. Bayar melebihi sisa: status Lunas, kelebihan tampil sebagai pengembalian, bukan sisa negatif (Task 1).
5. LocalStorage rusak atau berisi data zip lama: aplikasi memuat data contoh, tidak putih kosong (Task 3, cek browser).

---

### Task 1: Kerangka paket dan aturan uang

**Files:**
- Create: `js/rules.js`, `tests/pos/money.test.js`

**Interfaces:**
- Produces (semua di `js/rules.js`, diekspor bernama):
  - `isValidQty(qty: number, satuan: string) -> boolean`: >0, terbatas; `satuan === 'meter'` boleh ≤2 desimal, satuan lain bilangan bulat.
  - `lineNet(line: {qty, harga, diskonBaris}) -> number`: `qty*harga - diskonBaris`, dibulatkan `Math.round`.
  - `docTotal({lines, diskon, ppnRate, biaya}) -> {subtotal, diskon, dpp, ppn, biaya, total}`: `subtotal = Σ lineNet`, `dpp = subtotal - diskon`, `ppn = Math.round(dpp*ppnRate/100)`, `total = dpp + ppn + biaya`. `ppnRate` di luar {0,11,12} → `throw new Error('PPN tidak sah')`.
  - `returValue(line, qty: number, ppnRate: number) -> number`: `Math.round(qty * lineNet(line)/line.qty * (1 + ppnRate/100))`.
  - `balance({total, payments: [{jumlah}], returs: [{nilai}]}) -> {dibayar, sisa, refund, status}`: `raw = total - Σjumlah - Σnilai`; `sisa = max(0, raw)`; `refund = max(0, -raw)`; `status` = `'Lunas'` bila `sisa === 0`, `'Sebagian'` bila `dibayar > 0`, selain itu `'Belum bayar'`.

- [ ] **Step 1: Tulis tes gagal** di `tests/money.test.js` (`node:test`, `node:assert/strict`):

```js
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
```

- [ ] **Step 2:** `node --test "tests/pos/*.test.js"` → FAIL (modul belum ada).
- [ ] **Step 3:** Buat fungsi di atas sebagai `DTK.rules`.
- [ ] **Step 4:** `node --test "tests/pos/*.test.js"` → semua PASS.
- [ ] **Step 5:** Commit `chore(pos): add money rules for pos prototype`.

### Task 2: Aturan stok, pengiriman, retur, nomor, peran

**Files:**
- Modify: `js/rules.js`
- Create: `tests/pos/stock.test.js`, `tests/pos/docs.test.js`

**Interfaces:**
- Produces (di `js/rules.js`):
  - `MUTATION_TYPES = ['datang','jual','pindah','rusak_hilang','koreksi','retur']` (F20).
  - `stockKey(lokasi, sku) -> string` = `` `${lokasi}|${sku}` ``.
  - `applyMutation(stock: Record<string,number>, m: {jenis, sku, lokasi, qty, tujuan?}) -> Record<string,number>`: salinan baru, tidak mengubah masukan. `datang`/`retur` +qty; `jual`/`rusak_hilang` −qty; `koreksi` qty bertanda; `pindah` −qty di `lokasi`, +qty di `tujuan`. Tolak dengan `Error`: jenis tak dikenal (`'Jenis mutasi tidak sah'`), qty ≤0 kecuali koreksi, koreksi 0, pindah ke lokasi sama (`'Lokasi tujuan sama'`), hasil negatif (`'Stok tidak cukup'`) (R-040).
  - `remainingToDeliver(line: {qty, terkirim, diretur}) -> number` = `max(0, qty - diretur - terkirim)` (R-079).
  - `maxRetur(line: {terkirim, diretur}) -> number` = `terkirim - diretur` (R-078).
  - `canCancel(trx: {status, lines}) -> boolean`: false bila `status === 'batal'` atau ada baris `diretur > 0` (R-027).
  - `witaParts(date: Date) -> {year, month, day}` via `Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Makassar'})`.
  - `nextNumber(kode: string, date: Date, existing: string[]) -> string` (R-050).
  - `needsApproval(role, action) -> boolean`: `role === 'pemilik'` → false; `action` ∈ {`batal`,`retur`,`rusak_hilang`,`koreksi`} → true; lainnya false.
  - `canApprove(role, action) -> boolean`: `batal`/`retur` → pemilik atau admin; `rusak_hilang`/`koreksi` → pemilik saja.
  - `canSee(role, field) -> boolean`: `gudang` false untuk `harga`, `hargaBeli`, `margin`, `pembayaran`, `pelanggan`; selain itu true.

- [ ] **Step 1: Tulis tes gagal:**

```js
// stock.test.js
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

// docs.test.js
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
```

- [ ] **Step 2:** `node --test "tests/pos/*.test.js"` → FAIL pada tes baru.
- [ ] **Step 3:** Tambahkan fungsi di atas ke `js/rules.js`.
- [ ] **Step 4:** `node --test "tests/pos/*.test.js"` → semua PASS.
- [ ] **Step 5:** Commit `chore(pos): add stock, numbering, and role rules`.

### Task 3: Shell, data contoh, store, mode tim, Backlog

**Files:**
- Create: `index.html`, `css/style.css`; Modify: `README.md`; Create: `js/{app,store,seed,ui,backlog}.js`, `js/screens/backlog.js`
- Source kerangka: ekstrak `I:/job-works/dewata-tirta-indonesia/dtk-pos-static.zip` ke direktori scratch; salin `css/style.css` dan struktur `index.html` (sidebar, topbar, `#app-content`, toast). Ganti judul jadi "DTK POS — Prototipe", chip "PROTOTIPE".

**Interfaces:**
- Consumes: `js/rules.js` (Task 1–2).
- Produces:
  - `js/ui.js`: `money(n)`, `esc(s)` (dari zip), `refChips(refs: {R?: string[], Q?: string[]}) -> string` (kosong bila mode tim mati), `usulan(q: string) -> string` (label `Usulan — Q-xx`, kosong bila mode tim mati), `table(headers: string[], rows: string[][]) -> string`, `openForm(title, fieldsHtml, onSubmit(FormData))` memakai `<dialog>`.
  - `js/store.js`: `load() -> State` (parse `dtk_pos_v1`; gagal parse atau tidak ada → `structuredClone(seed())`), `save(state)`, `reset() -> State`.
  - `State`:

```js
{ ui: {modeTim: false, peran: 'pemilik'},
  lokasi: ['Toko', 'Gudang'],
  products: [{sku, induk, merek, kategori, jenis, diameter, panjang, kelas, bahan, satuan, hargaJual, hargaBeli, berStok}],
  hargaLog: [{sku, field, lama, baru, alasan, oleh, waktu}],
  stock: {'<lokasi>|<sku>': number},
  mutasi: [{id, jenis, sku, lokasi, tujuan, qty, alasan, oleh, waktu, status}],   // status: 'berlaku'|'menunggu'|'ditolak'
  pelanggan: [{id, nama, perusahaan, telepon, alamat}],
  permintaan: [{ref, pelanggan: {nama, perusahaan, telepon, alamat}, lines: [{sku, qty}], waktu, status}], // 'baru'|'diproses'
  penawaran: [{nomor, pelangganId, lines, diskon, ppnRate, biaya, status, dibuat, berlakuSampai}],      // Draf|Terkirim|Disetujui|Ditolak
  transaksi: [{nomor, sumber, penawaran, pelangganId, lines, diskon, ppnRate, biaya, dibuat, jatuhTempo, status, alasanBatal, batalStatus}],
  invoice: [{nomor, transaksi, dibuat}],
  suratJalan: [{nomor, transaksi, lokasi, lines: [{sku, qty}], dibuat}],
  pembayaran: [{nomor, transaksi, metode, jumlah, catatan, dibuat}],   // metode: Tunai|Transfer|DP|Termin|Tempo
  retur: [{id, transaksi, sku, qty, layak, nilai, alasan, status, dibuat}] }
```

  Baris dokumen: `{sku, nama, satuan, qty, harga, diskonBaris, terkirim, diretur}`; `sku` boleh `null` untuk baris bebas (R-076).
  - Modul layar: `DTK.screens.push({id, bagian, judul, refs: {R, Q}, hiddenFor: string[], render(state, ctx) -> string, bind(root, state, ctx)})`; `hiddenFor` = peran yang tidak melihat menu itu (bawaan `[]`); `bagian` ∈ `'Pemilik'|'Operasional'|'Keuangan'|'Gudang'|'Backlog'`; `ctx = {save(), go(hash), toast(msg), role}`.
  - `js/app.js`: impor daftar `screens` (array), sembunyikan layar yang `hiddenFor` memuat peran aktif (rute langsung ke layar itu jatuh ke layar pertama yang boleh), bangun menu dikelompokkan per `bagian` dengan urutan Pemilik, Operasional, Keuangan, Gudang, Backlog; router `#<id>`; sakelar mode tim dan pemilih peran di topbar; tombol reset di topbar dengan `confirm`.
  - `js/backlog.js`: `BACKLOG = [{q, bagian, ringkas, bawaan}]` minimal Q-05 Gudang, Q-33 Gudang, Q-07 Keuangan, Q-09 Keuangan, Q-08 Operasional, Q-13 Pemilik, Q-38 Pemilik, plus R-081 (pemeriksaan server) dan pemindahan dua langkah R-043 sebagai catatan Pemilik/Gudang. `ringkas` diringkas dari `docs/open-questions.md`; `bawaan` = aturan usulan yang dipakai prototipe.

- [ ] **Step 1:** Data contoh di `seed.js`: ±30 SKU dalam ≥6 produk induk (pipa PVC beberapa diameter, fitting tee/elbow, pipa HDPE satuan meter dan roll, lem, satu item jasa `berStok: false`), merek karangan (mis. "Tirtaflow", "Baliplast"), stok di Toko dan Gudang, 3 pelanggan, 2 permintaan baru, 2 penawaran (Draf, Terkirim), 2 transaksi (satu sebagian terkirim dan sebagian dibayar). Nomor contoh mengikuti format R-050.
- [ ] **Step 2:** Shell, store, ui, app, layar Backlog (tabel per bagian; mode tim menampilkan Q).
- [ ] **Step 3:** `README.md` root ditulis ulang: label THROWAWAY, cara buka (klik dua kali `index.html`; untuk HP `uv run --no-project python -m http.server 8000`), isi lama (dokumen, perintah, hook) dipertahankan di bawahnya, cara tes `node --test "tests/pos/*.test.js"`, data karangan, peringatan jangan isi data asli.
- [ ] **Step 4: Verifikasi browser:** klik dua kali `index.html` (alamat `file://`); menu tampil 5 kelompok; Backlog berisi semua butir; mode tim menyalakan chip Q; set `localStorage.dtk_pos_v1 = '{rusak'` lalu muat ulang → data contoh tampil, konsol tanpa error.
- [ ] **Step 5:** `node --test "tests/pos/*.test.js"` PASS; commit `chore(pos): add prototype shell, seed data, and backlog`.

### Task 4: Layar Operasional

**Files:**
- Create: `js/screens/{permintaan,pelanggan,penawaran,transaksi,kasir}.js`; daftarkan di `app.js`.

**Interfaces:**
- Consumes: `State`, `ui.js`, `rules.js` (`docTotal`, `isValidQty`, `nextNumber`, `applyMutation`, `remainingToDeliver`, `maxRetur`, `returValue`, `canCancel`, `needsApproval`, `canSee`).

Isi (refs dari tabel menu di spec):

- **Permintaan** (R-017): daftar status `baru`; aksi "Jadikan penawaran" dan "Jadikan transaksi" menyalin pelanggan dan baris tanpa mengetik ulang, status → `diproses`.
- **Pelanggan** (R-019): daftar dan tambah; `hiddenFor: ['gudang']`.
- **Penawaran** (R-015, R-076, R-023, R-020): buat dari pelanggan; baris katalog atau baris bebas; diskon per baris; PPN pilihan 0/11/12 (bawaan 0, `usulan('Q-07')`); berlaku 7 hari; status Draf → Terkirim → Disetujui/Ditolak; salin penawaran; "Jadikan transaksi" bila Disetujui; tampilan cetak.
- **Transaksi** (R-016, R-018, R-020, R-024, R-025, R-027, R-078): sumber `penawaran|toko|telepon|sales|proyek`; harga disalin saat dibuat; jatuh tempo bawaan 30 hari dari tanggal dibuat (R-023); tidak bisa diedit; aksi "Serah terima di toko" (keluarkan stok per baris ≤ `remainingToDeliver`, mutasi `jual` di lokasi pilihan, tambah `terkirim`); "Ajukan batal" wajib alasan, `canCancel`; "Ajukan retur" per baris ≤ `maxRetur`, pilihan layak/rusak, nilai `returValue`. Aksi butuh persetujuan (`needsApproval`) masuk status `menunggu`; aksi pemilik langsung berlaku.
- **Kasir** (R-029): label "Usulan, Lanjutan" di judul; keranjang cepat → transaksi `sumber: 'toko'` langsung diserahterimakan dan dibayar penuh (Tunai/Transfer) dalam satu langkah.

- [ ] **Step 1:** Buat kelima layar.
- [ ] **Step 2: Verifikasi browser** (peran Admin): permintaan → penawaran → Terkirim → Disetujui → transaksi; barang dan harga sama tanpa mengetik ulang. Serah terima 2 dari 10 → stok Toko turun 2. Coba serah terima melebihi stok → toast "Stok tidak cukup", stok tidak berubah. Ajukan batal tanpa alasan → ditolak form. Kasir menghasilkan transaksi Lunas.
- [ ] **Step 3:** Tes node PASS; commit `chore(pos): add operasional screens`.

### Task 5: Layar Keuangan

**Files:**
- Create: `js/screens/{invoice,pembayaran}.js`; daftarkan di `app.js`; `@media print` di `css/style.css` (sembunyikan sidebar/topbar).

**Interfaces:**
- Consumes: `docTotal`, `balance`, `nextNumber`, `State.invoice`, `State.pembayaran`, `State.retur` (yang `status: 'berlaku'`).

Kedua layar `hiddenFor: ['gudang']`.

- **Invoice / nota** (R-021, R-048, R-051): terbitkan dari transaksi aktif (satu per transaksi), nomor `INV`; tampilan cetak: kop "Dewata Tirta Karya" dengan identitas dan rekening placeholder bertanda `usulan('Q-12')`, pelanggan, baris, subtotal, diskon, PPN, biaya, total, jatuh tempo; tombol "Cetak nota" memakai tampilan yang sama berjudul "Nota penjualan".
- **Pembayaran** (R-022, R-028): catat metode Tunai/Transfer/DP/Termin/Tempo, jumlah bulat >0, berkali-kali per transaksi, nomor `PMB`; daftar tagihan dengan `balance` (dibayar, sisa, status, pengembalian).

- [ ] **Step 1:** Buat kedua layar dan gaya cetak.
- [ ] **Step 2: Verifikasi browser:** bayar DP 40% lalu sisanya → status Sebagian lalu Lunas; bayar lebih → tampil pengembalian; jumlah 0 ditolak; pratinjau cetak invoice hanya berisi dokumen.
- [ ] **Step 3:** Tes node PASS; commit `chore(pos): add keuangan screens`.

### Task 6: Layar Gudang

**Files:**
- Create: `js/screens/{produk,stok,mutasi,suratjalan}.js`; daftarkan di `app.js`.

**Interfaces:**
- Consumes: `applyMutation`, `MUTATION_TYPES`, `remainingToDeliver`, `nextNumber`, `needsApproval`, `canSee`, `isValidQty`.

- **Produk** (R-033, R-034): tabel per produk induk dengan atribut F16; ubah harga jual/beli wajib alasan → `hargaLog`; riwayat tampil. Harga dan harga beli tersembunyi bagi gudang. Dokumen lama tidak ikut berubah (R-020).
- **Stok** (R-037, R-041): matriks SKU × lokasi; item `berStok: false` tidak tampil; angka meter dua desimal.
- **Mutasi** (R-038, R-043, R-044): form jenis dari `MUTATION_TYPES` kecuali `jual`/`retur` (berasal dari transaksi); `rusak_hilang`/`koreksi` dari gudang → `menunggu`; daftar mutasi dengan status.
- **Surat jalan** (R-039, R-049, R-079): buat dari transaksi aktif; jumlah per baris ≤ `remainingToDeliver`; pilih lokasi asal; menghasilkan mutasi `jual`, menambah `terkirim`, nomor `SJ`; boleh beberapa per transaksi; cetak berisi penerima dan alamat tanpa harga (juga untuk gudang).

- [ ] **Step 1:** Buat keempat layar.
- [ ] **Step 2: Verifikasi browser** (peran Gudang): tidak ada harga di Produk dan Surat jalan, tidak ada menu Pelanggan/Keuangan; dua surat jalan bertahap menghabiskan sisa, ketiga ditolak; koreksi −2 berstatus menunggu dan stok belum berubah. Ubah harga (peran Pemilik) → riwayat bertambah, transaksi lama tetap.
- [ ] **Step 3:** Tes node PASS; commit `chore(pos): add gudang screens`.

### Task 7: Layar Pemilik

**Files:**
- Create: `js/screens/{ringkasan,akun,persetujuan}.js`; daftarkan di `app.js`.

**Interfaces:**
- Consumes: `docTotal`, `balance`, `applyMutation`, `canApprove`, `witaParts`.

- **Ringkasan** (R-059): penjualan hari ini dan bulan ini (WITA, transaksi aktif), transaksi terbaru, produk paling sering terjual, permintaan belum ditindaklanjuti, ringkasan stok per lokasi, stok hampir habis dengan batas `usulan('Q-06')`.
- **Akun & peran** (R-055, R-056, R-057): daftar akun karangan (Pemilik, Admin/Sales, Gudang; satu orang boleh beberapa peran); hanya pemilik yang mengubah; catatan bahwa pemeriksaan di server (R-081) tidak ada di prototipe.
- **Persetujuan** (R-025, R-026, R-044): antrean `menunggu` untuk batal, retur, rusak/hilang, koreksi; tombol Setujui/Tolak hanya bila `canApprove`. Setujui menerapkan efek: batal → status `batal` dan stok yang sudah keluar kembali lewat mutasi `retur`; retur → mutasi `retur` bila layak, nilai mengurangi tagihan; mutasi → `applyMutation`. Gagal stok → toast, tetap menunggu.

- [ ] **Step 1:** Buat ketiga layar.
- [ ] **Step 2: Verifikasi browser:** ajukan retur (Admin) → setujui (Pemilik) → stok bertambah dan sisa tagihan turun; peran Gudang tidak bisa menyetujui batal; ringkasan berubah setelah transaksi baru.
- [ ] **Step 3:** Tes node PASS; commit `chore(pos): add pemilik screens`.

### Task 8: Dokumen dan uji jalan penuh

**Files:**
- Modify: `docs/prototype-plan.md`, `README.md`

- [ ] **Step 1:** `docs/prototype-plan.md`: putaran 02 menjadi "Putaran POS" yang menunjuk spec dan `index.html` di root repo ini; syarat `dtk-sandbox` hanya berlaku untuk putaran 01; Temuan putaran POS memakai templat yang sama. Putaran 01 tidak diubah.
- [ ] **Step 2:** `README.md` root: pastikan cara buka dan tes sesuai hasil akhir.
- [ ] **Step 3: Uji jalan penuh di browser** dari reset: permintaan → penawaran → transaksi → invoice → DP → surat jalan bertahap → pelunasan → retur disetujui; mode tim nyala: setiap layar punya chip R; konsol tanpa error.
- [ ] **Step 4:** Ketiga perintah Global Constraints lolos; commit `docs(prd): move pos prototype round into this repo`.
