# Rencana prototipe 01

Status: Usulan, belum ditandatangani tim. Disusun 24 Desember 2026 dari kebutuhan `Rilis 1` di `prd.md` yang berdasar `Usulan` atau yang masih menunggu pertanyaan terbuka. Prototipe menjawab pertanyaan, bukan membangun fitur.

## Asumsi berisiko

Dampak dinilai dari banyaknya pekerjaan yang harus diulang bila asumsi salah. Kolom terakhir menyebut putaran yang mengujinya.

| ID | Asumsi | R | Q | Dampak bila salah | Bisa diuji prototipe? |
|---|---|---|---|---|---|
| A-01 | Pelanggan mau memilih beberapa SKU di keranjang lalu mengirim sendiri pesan WhatsApp, dan isi pesannya cukup bagi penjual untuk membuat penawaran. | R-008, R-009 | Q-10, Q-11 | Tinggi | Ya, putaran 01 |
| A-02 | Pengunjung menemukan ukuran yang benar lewat pencarian gabungan kata kunci, saringan, dan pengelompokan per produk induk. | R-003, R-004 | Q-01, Q-03 | Tinggi | Ya, putaran 01 |
| A-03 | Pemilik menerima katalog yang menampilkan harga sah dan "Minta penawaran" untuk yang belum sah, walaupun F11 membolehkan semua harga tampil (K-04). | R-006 | Q-01, Q-07 | Tinggi | Ya, putaran 01 |
| A-04 | Halaman produk tetap berguna di HP dengan gambar bawaan kategori, karena belum ada baris data yang berfoto. | R-005, R-065, R-066 | Q-02, Q-16 | Sedang | Ya, putaran 01 |
| A-05 | "Tersedia" atau "Tanyakan stok" tanpa angka sudah cukup bagi pelanggan. | R-007 | Q-04 | Rendah | Ya, putaran 01 |
| A-06 | Jumlah desimal untuk satuan meter dipahami pelanggan. | R-008, R-041 | Q-33 | Sedang | Sebagian, putaran 01: hanya cara mengisinya |
| A-07 | Permintaan, penawaran, invoice, dan surat jalan cukup sebagai satu alur tanpa mengetik ulang, dengan isian dan status yang sesuai kebiasaan DTK. | R-015, R-016, R-017, R-048, R-049, R-076 | Q-08, Q-11 | Tinggi | Ya, putaran 02 |
| A-08 | Stok berkurang saat barang keluar, dan pengiriman boleh bertahap. | R-039, R-079 | Q-05 | Tinggi | Sebagian, putaran 02: urutan layar, bukan hitungan stok |
| A-09 | Format nomor dan isi dokumen usulan sama dengan yang dipakai DTK. | R-048, R-049, R-050 | Q-08, Q-12 | Sedang | Ya, putaran 02 |
| A-10 | PPN dipilih per dokumen dengan bawaan 0%, dan harga diisi langsung tanpa rumus. | R-020, R-021 | Q-07 | Tinggi | Sebagian, putaran 02: tampilan total; status PKP hanya dijawab pemilik |
| A-11 | Aturan bayar, jatuh tempo, retur, dan pembatalan usulan sesuai praktik DTK. | R-022, R-023, R-024, R-025, R-026, R-027, R-078 | Q-09 | Tinggi | Tidak, tunggu jawaban pemilik |
| A-12 | Tiga peran awal dan pemeriksaan hak di server cukup. | R-056, R-057, R-081 | Q-13, Q-38 | Sedang | Tidak |
| A-13 | Stok tidak boleh negatif, juga saat dua petugas bersamaan. | R-040 | Q-05 | Tinggi | Tidak, dibuktikan dengan uji otomatis |
| A-14 | Pengaman, kinerja, waktu WITA, dan rupiah bulat usulan sudah cukup. | R-067, R-069, R-071, R-080 | Q-11, Q-34, Q-36, Q-37 | Sedang | Tidak |
| A-15 | Isi halaman profil bisa diubah staf tanpa developer, dan aturan stok serta uang punya uji otomatis. | R-072, R-075 | Q-20, Q-35 | Rendah | Tidak |

## Putaran

Paling banyak 2 putaran (PVSAD Ringkas), masing-masing 1–2 hari. Kode hidup di repo terpisah `dtk-sandbox`, tidak pernah di repo ini. Repo itu belum ada dan menunggu keputusan tim (Q-26).

### Putaran 01: katalog, keranjang, lalu pesan WhatsApp di HP

Timebox: 1–2 hari. Data: 30 SKU nyata dari products.xlsx (S-05, profilnya di `evidence/data-produk.md`), tanpa harga Rp1 dan tanpa varian kembar.

| Butir | Yang diuji | R | Q | Terbukti bila |
|---|---|---|---|---|
| F14 | Pesan WhatsApp berisi rincian yang dikirim pelanggan sendiri | R-009 | Q-10, Q-11 | Penjual bisa menyusun penawaran dari pesan saja, tanpa bertanya ulang soal barang dan jumlah |
| F35 | Dua atau tiga pilihan warna dan suasana | R-065 | Q-16 | Pemilik memilih satu |
| F40-F42 | Nyaman di HP, foto, tombol WhatsApp | R-005, R-065, R-066 | Q-02 | Lolos AC-060: teks minimal 16 px, kontras minimal 4,5:1, tombol WhatsApp terlihat tanpa menggulir |
| F43-F44 | Website yang disukai dan tidak disukai (belum diisi pemilik) | R-065 | Q-16 | Pemilik menyebut setidaknya satu contoh atau alasan |
| F55 | Kebutuhan lain setelah melihat contoh | | | Setiap permintaan baru tercatat di temuan |
| F11 terhadap K-04 | Harga tampil berdampingan dengan "Minta penawaran" | R-006 | Q-01, Q-07 | Pemilik memilih: semua harga tampil, atau hanya yang sah |
| Format pesan | Urutan dan panjang pesan, tombol salin rincian | R-009 | Q-10 | Pesan berisi 10 SKU tetap utuh di WhatsApp dan terbaca |
| Pencarian | "tee 20mm fish" dan nomor SKU | R-003, R-004 | Q-03 | Penonton menemukan 3 barang yang disebutkan tanpa dibantu |

R-007, R-008, dan R-041 ikut terlihat di layar yang sama (A-05, A-06).

### Putaran 02: permintaan, penawaran, invoice, surat jalan (F50)

Dijalankan hanya bila putaran 01 tidak mengubah alur pesanan. Bila alur berubah, `prd.md` diperbaiki dulu dan tim memutuskan isi putaran kedua.

Timebox: 1–2 hari. Layar saja, dengan data contoh, di komputer / laptop.

Yang diuji: A-07 sampai A-10 (R-015, R-016, R-017, R-048, R-049, R-076, R-079, R-039, R-050, R-021). Terbukti bila penonton menjalankan permintaan sampai surat jalan tanpa mengetik ulang barang, dan pemilik menyatakan isi serta urutan dokumen sesuai atau menyebut bedanya.

## Penonton, pencatatan, dan kondisi selesai

Berlaku untuk kedua putaran.

- **Penonton:** pemilik (lewat Nabila) dan minimal satu calon karyawan. Penonton memegang sendiri HP atau laptop; tim memberi tugas lalu diam.
- **Data saat uji:** nama dan telepon karangan, bukan data pelanggan asli.
- **Pencatatan:** satu blok per pertanyaan di bagian Temuan, memakai templat PVSAD bagian 10:

```markdown
## Prototype NN: <question it answered>
Assumption tested:
Method (who saw it, how):
Result: confirmed | refuted | partly
PRD changes:
Carry into architecture? (concept only, never code):
```

- **Selesai bila:** pemilik dan minimal satu calon karyawan sudah mencoba, setiap asumsi putaran itu punya blok temuan, dan perubahan `prd.md` serta `open-questions.md` sudah dibuat. Bila timebox habis lebih dulu, asumsi yang belum teruji dicatat `partly` dengan alasannya; timebox tidak diperpanjang.

## Syarat masuk

- [ ] `uv run --no-project python tools/check_trace.py docs` lolos.
- [ ] `owner-questions.md` sudah dikirim ke pemilik. Jawaban tidak wajib sudah datang.
- [ ] Repo `dtk-sandbox` sudah diputuskan dan dibuat (Q-26).

## Brief putaran 01

Bagian ini disalin menjadi README `dtk-sandbox`.

THROWAWAY: kode di repo ini tidak boleh disalin ke kode produksi; fitur ditulis ulang test-first.

### Pertanyaan yang dijawab

1. Bisakah pelanggan di HP menemukan barang dan ukuran yang benar, mengisi keranjang, dan mengirim permintaan lewat WhatsApp tanpa dibantu?
2. Apakah pesan yang diterima cukup untuk membuat penawaran?
3. Harga: semua tampil, atau sebagian "Minta penawaran"?
4. Warna, suasana, dan tata letak mana yang dipilih pemilik?

### Teknologi

- HTML statis dan JavaScript, tanpa backend, tanpa framework.
- Data dari satu berkas JSON hasil ekspor 30 SKU: SKU, merek, kategori, nama, ukuran, satuan. Pilih beberapa produk induk yang punya beberapa ukuran, sertakan satuan meter bila ada. Jangan sertakan harga beli, margin, stok, item jasa, harga Rp1, atau varian kembar.
- Harga di JSON adalah angka karangan berlabel "harga contoh", karena belum ada harga yang disahkan (Q-01). Separuh SKU berharga, separuh "Minta penawaran". Status "Tersedia" atau "Tanyakan stok" juga karangan.
- Tanpa foto asli, pakai gambar bawaan buatan sendiri per kategori. Jangan mengambil gambar dari situs lain.
- Tautan WhatsApp `https://wa.me/?text=<pesan ter-encode>` tanpa nomor, sehingga penguji memilih sendiri penerimanya (Q-10). Nomor referensi cukup dibuat di browser.
- Tombol salin rincian: `navigator.clipboard` tidak tersedia di HTTP selain localhost, jadi tampilkan teksnya di kotak yang bisa diseleksi dan disalin manual.
- Repo bersifat privat, karena JSON memuat nama barang asli. Bila pemilik menolak datanya dipakai (Q-01), ganti dengan data karangan.

### Cara membuka

1. Di folder repo: `uv run --no-project python -m http.server 8000`
2. Laptop dan HP di Wi-Fi yang sama. Buka `http://<IP-laptop>:8000` di HP.
3. Halaman tidak dipasang online. Bila pemilik tidak bisa bertemu langsung, Nabila menunjukkan lewat panggilan video.

## Temuan

Belum ada; putaran 01 belum dijalankan.
