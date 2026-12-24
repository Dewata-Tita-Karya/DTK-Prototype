# Desain prototipe POS DTK

Status: disetujui Nabiel, 24 Desember 2026. Sumber percakapan: sesi brainstorming 24 Des.

## Maksud

Contoh `dtk-pos-static.zip` adalah POS kasir eceran generik dengan data Minuman/Galon. Catatan kita (formulir pemilik F1–F55, `docs/prd.md`) menggambarkan usaha pipa B2B: harga per proyek (F10), penawaran dulu (F12), dokumen penawaran–invoice–nota–surat jalan (F24), bayar DP / termin / tempo (F25), stok per gudang (F19) dengan 6 jenis mutasi (F20).

Prototipe ini menunjukkan alur back office DTK yang mengikuti catatan itu kepada pemilik (lewat Nabila) dan calon karyawan, supaya jawaban mereka mengubah `prd.md` sebelum kode produksi ditulis. Prototipe ini **dibuang** setelah dipakai (THROWAWAY); kode produksi ditulis ulang test-first di Laravel setelah G1.

## Tujuan

- Semua alur back office dalam satu putaran: permintaan → penawaran → transaksi → invoice/nota → surat jalan; pembayaran; stok per lokasi dan mutasi; ringkasan pemilik; akun dan peran; kasir toko berlabel Usulan.
- Setiap layar bisa ditelusuri ke R-xxx dan Q-xx lewat "mode tim".
- Aturan yang belum dijawab pemilik memakai satu bawaan usulan dari `prd.md` dan tercatat di halaman Backlog, dikelompokkan per bagian penanggung jawab.
- Dibuat hari ini, secepatnya; tidak ada timebox formal (keputusan Q4).

## Bukan tujuan

- Website publik, katalog, keranjang, pesan WhatsApp (itu putaran 01 di `docs/prototype-plan.md`, tetap terpisah).
- Login sungguhan, server, database, sinkronisasi antarperangkat, printer struk, barcode, impor/ekspor Excel (R-035, R-060), opname lewat unggah berkas (R-042), payment gateway.
- Pilihan warna dan suasana (F35, diuji di putaran website). Warna zip dipakai apa adanya.

## Anti-tujuan

- Prototipe yang diam-diam menjadi produk: kode tidak disalin ke produksi.
- Layar atau aturan tanpa R atau tanpa label "Usulan": itu tambahan tanpa dasar.
- Data pelanggan atau produk asli (Q-01 belum dijawab).

## Batasan

- HTML, CSS, JavaScript biasa (script klasik, bukan ES modules), tanpa framework, tanpa build, tanpa CDN (keputusan Q5).
- Data di LocalStorage browser; tombol reset mengembalikan data contoh.
- Dibuka dengan klik dua kali `index.html` (`file://`) di Chrome/Edge, tanpa server. Karena itu tidak memakai ES modules: `index.html` memuat `<script src>` berurutan, dan setiap berkas menambah ke objek global `DTK`. Untuk HP lewat Wi-Fi: `uv run --no-project python -m http.server 8000`.
- Aturan hitungan diuji dengan `node --test "tests/pos/*.test.js"` (Node v26 terpasang); `js/rules.js` diakhiri `if (typeof module !== 'undefined') module.exports = DTK.rules;`. Tanpa `package.json`.
- Bahasa layar: Indonesia (R-012: back office tetap Indonesia).
- Desktop-first untuk laptop (F46, R-066).
- Uang rupiah bulat, waktu WITA (R-071).
- Tetap di branch `chore/landasan-pvsad` (keputusan Q8); PR nanti satu, dengan catatan pengecualian ukuran.

## Pendekatan

| Pendekatan | Untung | Rugi |
|---|---|---|
| **1. Kerangka zip, isi diganti** (dipilih) | Tercepat; shell, CSS, router hash, `money()`, `esc()` sudah jadi | Gaya visual zip ikut |
| 2. Tulis dari nol | Struktur bersih | Lebih lambat, tanpa manfaat untuk kode buangan |
| 3. Pustaka CDN (Alpine/petite-vue) | Layar lebih ringkas | Melanggar "tanpa framework"; butuh internet saat demo |

Nabiel memilih 1 karena paling cepat.

## Yang sudah diputuskan

### Letak dan berkas

Root repo ini (keputusan Nabiel 24 Des: repo ini utamanya prototipe; dokumen, alat, dan tes di folder masing-masing). `README.md` root berlabel THROWAWAY dan menjelaskan cara buka. Ini membalik aturan "kode hidup di `dtk-sandbox`" di `docs/prototype-plan.md`; dokumen itu diubah dalam pekerjaan yang sama.

Pembagian modul (usulan; builder boleh menggeser selama aturan hitungan tetap murni dan teruji):

- `js/rules.js`: fungsi murni tanpa DOM dan tanpa LocalStorage. Satu-satunya yang diuji.
- `js/seed.js`: data contoh karangan.
- `js/store.js`: baca/tulis LocalStorage, reset.
- `js/backlog.js`: daftar aturan terbuka per bagian.
- `js/app.js`: shell, router hash, mode tim, pemilih peran.
- `js/screens/*.js`: satu berkas per bagian.

### Menu per bagian

| Bagian | Layar | R |
|---|---|---|
| Pemilik | Ringkasan | R-059 |
| Pemilik | Akun & peran (pemilih peran, tanpa login) | R-055, R-056, R-057 |
| Pemilik | Persetujuan: batal transaksi, retur, penyesuaian stok | R-025, R-026, R-044 |
| Operasional | Permintaan masuk (contoh dari website) | R-017 |
| Operasional | Pelanggan | R-019 |
| Operasional | Penawaran: Draf, Terkirim, Disetujui, Ditolak; masa berlaku; diskon per baris; baris bebas; cetak | R-015, R-076, R-023 |
| Operasional | Transaksi: dari penawaran atau langsung (toko, telepon, sales, proyek); tidak bisa diubah; batal beralasan; retur | R-016, R-018, R-020, R-024, R-025, R-027, R-078 |
| Operasional | Kasir toko — label "Usulan, Lanjutan" | R-029 |
| Keuangan | Invoice / nota: cetak, PPN, jatuh tempo | R-021, R-048, R-051 |
| Keuangan | Pembayaran: tunai, transfer, DP, termin, tempo; banyak kali per tagihan; sisa tagihan | R-022, R-028 |
| Gudang | Produk: produk induk dan SKU dengan atribut F16; ubah harga jual dan harga beli dengan riwayat (siapa, kapan, lama, baru, alasan) | R-033, R-034 |
| Gudang | Stok per lokasi (Toko, Gudang) | R-037, R-041 |
| Gudang | Mutasi: 6 jenis F20, pindah lokasi | R-038, R-043 |
| Gudang | Surat jalan: dari transaksi, bertahap, cetak | R-039, R-049, R-079 |
| Backlog | Aturan terbuka per bagian | — |

### Aturan hitungan (bawaan usulan, diuji)

- Total = subtotal − diskon + PPN + biaya tambahan; PPN dari subtotal setelah diskon; pilihan 0%, 11%, 12%, bawaan 0% (R-021; Q-07).
- Rupiah dibulatkan ke rupiah terdekat setelah PPN (R-071).
- Jumlah boleh dua desimal untuk satuan meter; satuan lain bilangan bulat (R-041; Q-33).
- Sisa tagihan = total − jumlah pembayaran − nilai retur; status Belum bayar, Sebagian, Lunas (R-022, R-028; Q-09).
- Jatuh tempo bawaan 30 hari, masa berlaku penawaran 7 hari (R-023).
- Permintaan dan penawaran tidak mengubah stok; stok berkurang saat barang keluar: surat jalan, atau aksi "Serah terima di toko" pada transaksi (juga dipakai kasir) (R-039; Q-05). Keduanya mencatat jumlah terkirim per baris.
- Stok tidak boleh negatif; mutasi yang membuatnya negatif ditolak (R-040).
- Total jumlah semua surat jalan per baris ≤ jumlah transaksi dikurangi retur (R-079).
- Retur per baris ≤ terkirim dikurangi retur sebelumnya (barang yang belum keluar tidak bisa diretur, supaya tidak ada stok hantu); barang layak jual menambah stok, rusak tidak (R-078).
- Nilai retur = jumlah retur × harga baris setelah diskon baris, dikalikan faktor diskon dokumen (DPP ÷ subtotal), ditambah PPN dengan tarif dokumen; biaya tambahan tidak ikut. Faktor ini mencegah pengembalian palsu saat dokumen berdiskon belum dibayar. Bila sisa tagihan jadi di bawah 0, kelebihannya dicatat sebagai pengembalian uang dan sisa tagihan menjadi 0 (R-028; Usulan — Q-09).
- Transaksi yang punya retur tidak bisa dibatalkan (R-027); batal wajib alasan (R-025).
- Nomor dokumen `KODE-TAHUNBULAN-URUTAN`, mis. `INV-202701-0001`, urut per bulan per kode (R-050; Q-08). Kode: `PNW` penawaran, `TRX` transaksi, `INV` invoice, `SJ` surat jalan, `PMB` pembayaran (kode selain INV adalah usulan).
- Harga final disalin ke dokumen; ubah harga master tidak mengubah dokumen lama (R-020).

### Mode tim

Sakelar di topbar, tersimpan di LocalStorage. Nyala: setiap layar menampilkan chip R-xxx dan Q-xx, dan setiap bawaan usulan menampilkan "Usulan — Q-xx". Mati saat demo ke pemilik.

### Peran

Pemilih peran (Pemilik, Admin/Sales, Gudang) menggantikan login. Peran Gudang tidak melihat harga beli, margin, pembayaran, dan data pelanggan (R-057), kecuali penerima dan alamat di surat jalan (R-049); Gudang tidak punya layar Pelanggan dan tidak melihat harga.

Persetujuan (bawaan usulan, Usulan — Q-13):

- Batal transaksi dan retur: diajukan Admin/Sales, disetujui Pemilik atau Admin (R-025, R-026).
- Mutasi rusak / hilang dan koreksi: diajukan Gudang, berlaku setelah disetujui Pemilik (R-044). Barang datang, keluar karena penjualan, dan pindah lokasi berlaku langsung.
- Aksi Pemilik sendiri langsung berlaku tanpa antre.
- Selama menunggu, stok dan sisa tagihan belum berubah. Pemeriksaan di server (R-081) tidak bisa ditunjukkan di prototipe statis dan tercatat di Backlog.

### Data contoh

Karangan, meniru pola `docs/evidence/data-produk.md`: ±30 SKU dalam beberapa produk induk dengan beberapa ukuran; merek, kategori, jenis, diameter, panjang, kelas, bahan, satuan (batang, meter, pcs, roll); minimal satu satuan meter; satu item jasa tanpa stok (R-041). Nama merek karangan. Dua lokasi: Toko, Gudang. Beberapa pelanggan, permintaan, penawaran, dan transaksi contoh supaya setiap layar tidak kosong. Nama dan telepon karangan.

### Backlog per bagian

Halaman Backlog menampilkan Q terbuka yang menyentuh prototipe, dikelompokkan: Pemilik, Operasional, Keuangan, Gudang. Minimal: Q-05 (Gudang), Q-07 dan Q-09 (Keuangan), Q-08 (Operasional), Q-13 (Pemilik), Q-33 (Gudang), Q-38 (Pemilik). Teks pertanyaan diringkas dari `docs/open-questions.md`, ID tetap sama.

### Perubahan dokumen

- `docs/prototype-plan.md`: kode prototipe hidup di root repo ini; putaran 02 diganti "putaran POS" sesuai desain ini; syarat `dtk-sandbox` dihapus dari syarat masuk putaran POS.
- `README.md` root: cara buka (klik dua kali `index.html`), cara tes, label THROWAWAY, lalu tautan dokumen.

## Diserahkan ke builder

- Tata letak tiap layar, susunan tabel dan formulir. Formulir memakai `<dialog>`/form biasa, bukan `prompt()`.
- Gaya cetak (`@media print`) untuk penawaran, invoice, surat jalan.
- Isi persis data contoh selama mengikuti pola di atas.
- Pembagian berkas layar.
