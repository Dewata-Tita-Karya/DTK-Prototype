# PRD

Status: draf, belum disetujui pemilik. Dokumen ini menggantikan PRD v0.9 (S-03) dan menyatukan BRD v0.1 (S-02), setelah koreksi K-01 sampai K-10 (E-501 sampai E-510) dan catatan koreksi PRD (E-511 sampai E-518) diterapkan.

## Masalah

Dewata Tirta Karya (DTK) adalah distributor pipa PVC, fitting, valve, dan perlengkapan proyek yang baru dirintis di Bali, dengan satu lokasi usaha berisi toko dan gudang (E-004, E-005, E-006, E-407). Stok dan transaksi masih dicatat di Excel / Google Sheets (E-018, E-023). Pelanggan datang lewat toko, WhatsApp, telepon, sales, email, dan proyek, dan sering meminta penawaran harga sebelum membeli (E-008, E-012). Pekerjaan yang paling ingin dipermudah pemilik adalah update harga, ketersediaan stok, penawaran harga, invoice, dan surat jalan (E-050).

Pemilik ingin "semua terdata" dan "bisa memantau pekerjaan di mana saja" (E-052, E-053). Belum ada sistem milik DTK sendiri. ESAPIPA dan demo POS hanya dipakai sebagai acuan perilaku, sehingga kebutuhan yang hanya bersandar pada keduanya bertingkat `Usulan`.

## Pengguna

Pengguna internal diperkirakan 2–5 orang: pemilik, admin kantor, sales, kasir, gudang, dan keuangan, dengan satu orang boleh memegang beberapa peran (E-007, E-045, E-118). Mereka bekerja terutama di komputer / laptop; setiap karyawan punya akun sendiri dan hanya pemilik yang mengatur akses (E-046, E-048, E-049).

Pengguna publik adalah pelanggan campuran yang mencari barang, memilih ukuran dan jumlah, lalu meminta penawaran lewat WhatsApp tanpa akun (E-009, E-014, E-104). Pemilik membuka website dari perangkat yang bergantian dan memberi nilai 5 untuk kenyamanan di HP (E-033, E-040). Sasaran pelanggan yang lebih rinci masih ditanyakan (Q-15).

## Tujuan

Rilis 1 mengikuti prioritas tahap pertama pemilik: website profil, katalog online, pencatatan stok, pencatatan penjualan / transaksi, invoice, dan surat jalan (E-051), ditambah pekerjaan yang paling ingin dipermudah (E-050). Syarat minimum agar keduanya berjalan ikut masuk: akun per orang dan hak akses (E-048, E-049) serta pesan WhatsApp dari website (E-014). Selebihnya `Lanjutan`, karena tim tiga orang bekerja tanpa budget (E-401, E-512).

Batas yang sudah selaras antara formulir, BRD, dan PRD v0.9 dicatat di bagian Non-tujuan `open-questions.md` dan tampil di tabel sebagai `Di luar`. Sistem diharapkan dipakai secepatnya setelah siap dan diuji (E-054); tenggatnya masih ditanyakan (Q-19).

## Cara membaca

- `Bukti` merujuk `docs/evidence/facts.md`. `Dasar` adalah tingkat terkuat di antara bukti itu; fakta dari sumber `Acuan` dihitung paling tinggi `Usulan`.
- Jika sumber bertentangan, formulir pemilik (E-0xx) menang atas BRD (E-1xx), dan BRD menang atas PRD v0.9.
- Kebutuhan `Rilis 1` berdasar `Simpulan` atau `Usulan` wajib menyebut pertanyaan terbuka di kolom `Pertanyaan`. Kriteria penerimaannya ada di `acceptance-criteria.md`.
- Kode lama di akhir sel Kebutuhan: W, P, AB, NF dari PRD v0.9; BR dan QR dari BRD; K dari Kompendium.
- "Transaksi" berarti penjualan resmi yang di PRD v0.9 disebut faktur. Invoice adalah dokumen tagihannya.

## Website

| ID | Kebutuhan | Bukti | Dasar | Rilis | Pertanyaan |
|---|---|---|---|---|---|
| R-001 | Website publik punya beranda, profil perusahaan, alamat, peta, dan kontak. (dulu W-01, W-12, BR-01) | E-029, E-051 | Langsung | Rilis 1 | Q-12, Q-14 |
| R-002 | Halaman layanan, proyek / portofolio, artikel, dan FAQ diluncurkan bertahap sesuai kesiapan konten dan dikelola tanpa mengubah kode. (dulu BR-11; K-02) | E-029, E-119, E-502 | Langsung | Lanjutan | Q-17 |
| R-003 | Katalog online mengelompokkan SKU per produk induk, bisa disaring menurut kategori, merek, dan ukuran, dan bernomor halaman. (dulu W-02, BR-02) | E-016, E-029, E-051 | Langsung | Rilis 1 | Q-01 |
| R-004 | Pencarian katalog mencocokkan nama, ukuran, merek, dan SKU, termasuk gabungan kata kunci. (dulu W-03, BR-02) | E-519 | Usulan | Rilis 1 | Q-03 |
| R-005 | Halaman detail produk memuat nama, foto, merek, ukuran / spesifikasi, satuan, deskripsi, harga, dan tombol tanya harga lewat WhatsApp. Harga, satuan, dan ketersediaan mengikuti varian yang dipilih. Produk tanpa foto memakai gambar bawaan kategori. (dulu W-04, BR-02) | E-030, E-031, E-041, E-042, E-517 | Langsung | Rilis 1 | Q-02 |
| R-006 | Harga katalog tampil di website untuk SKU aktif yang harganya sudah disahkan. SKU yang harganya belum disahkan, misalnya Rp1 atau margin 0, menampilkan "Minta penawaran" tanpa angka dan tetap bisa masuk keranjang. Harga beli dan margin tidak pernah tampil. (dulu AB-04, W-04; K-04) | E-011, E-117, E-504 | Langsung | Rilis 1 | Q-01, Q-07 |
| R-007 | Ketersediaan tampil sebagai "Tersedia" atau "Tanyakan stok", tanpa angka stok. (dulu W-05) | E-117 | Sekunder | Rilis 1 | Q-04 |
| R-008 | Keranjang tanpa akun: pelanggan menambah, mengubah jumlah, dan menghapus beberapa SKU, dengan estimasi subtotal dari harga katalog. Jumlah boleh desimal untuk satuan meter. (dulu W-06, BR-03) | E-104, E-111 | Sekunder | Rilis 1 | Q-33 |
| R-009 | Tombol "Minta penawaran via WhatsApp" menyusun pesan ke nomor perusahaan yang bisa diatur. Pesan memuat nama pelanggan, nama perusahaan, telepon, daftar produk (SKU, nama, ukuran, satuan), jumlah tiap produk, lokasi pengiriman, estimasi total, dan nomor referensi. Pelanggan mengirim pesan itu sendiri; untuk keranjang panjang tersedia tombol salin rincian. (dulu W-10, BR-04; K-03) | E-014, E-015, E-042, E-111, E-503 | Langsung | Rilis 1 | Q-10, Q-11 |
| R-010 | Sebelum WhatsApp dibuka, permintaan dan rinciannya disimpan dengan nomor referensi unik. Harga dihitung ulang di server dari katalog; harga kiriman browser diabaikan. Permintaan tidak mengurangi stok dan tidak berarti pesan terkirim. (dulu W-07, W-08, BR-05; K-03) | E-105, E-107, E-503 | Sekunder | Rilis 1 | Q-11 |
| R-011 | SEO dasar: judul dan deskripsi per halaman, peta situs, URL rapi, dan data terstruktur produk. (dulu W-11) | E-520 | Usulan | Lanjutan |  |
| R-012 | Website publik tersedia dalam bahasa Indonesia dan Inggris; back office tetap bahasa Indonesia sampai dikonfirmasi. (dulu NF-08, QR-04; K-01) | E-039, E-119, E-501 | Langsung | Lanjutan | Q-17 |
| R-013 | Akun atau login pelanggan. | E-104 | Sekunder | Di luar |  |
| R-014 | Otomatisasi pengiriman pesan WhatsApp. | E-103, E-111 | Sekunder | Di luar |  |
| R-075 | Teks, foto, alamat, kontak, dan jam buka diubah staf berwenang tanpa developer; halaman kontak punya tombol rute. (dulu W-01, W-12) | E-521 | Usulan | Rilis 1 | Q-35 |

## Penjualan

| ID | Kebutuhan | Bukti | Dasar | Rilis | Pertanyaan |
|---|---|---|---|---|---|
| R-015 | Petugas membuat dan merevisi penawaran harga untuk pelanggan, berisi nama perusahaan, barang, ukuran, jumlah, dan lokasi pengiriman, lalu mencetak atau mengunduhnya. (dulu P-08, BR-06) | E-012, E-013, E-024, E-050 | Langsung | Rilis 1 | Q-08 |
| R-016 | Penawaran yang disetujui dijadikan transaksi tanpa input ulang; barang dan harga final tersalin dari penawaran. (dulu P-08, P-10, BR-07) | E-106 | Sekunder | Rilis 1 |  |
| R-017 | Petugas membuka daftar permintaan website, lalu menjadikannya penawaran atau transaksi dengan barang dan jumlah yang sama tanpa mengetik ulang, atau menolaknya dengan alasan. Status tindak lanjut diubah manual. (dulu P-13, BR-05) | E-047, E-105 | Langsung | Rilis 1 | Q-11 |
| R-018 | Penjualan dari toko, telepon, sales, email, atau proyek dicatat sebagai transaksi tanpa melalui website, lengkap dengan pelanggan, barang, jumlah, dan harga final. (dulu BR-08) | E-008, E-023, E-051 | Langsung | Rilis 1 |  |
| R-019 | Data pelanggan: nama, perusahaan, telepon, dan lokasi pengiriman, dipakai ulang di penawaran dan transaksi. (dulu P-07) | E-009, E-013, E-014 | Langsung | Rilis 1 | Q-11 |
| R-020 | Barang, harga final, diskon, biaya tambahan, dan pajak disalin ke penawaran, transaksi, dan dokumen saat dibuat. Perubahan harga master tidak mengubah dokumen lama. (dulu AB-03) | E-109 | Sekunder | Rilis 1 | Q-07 |
| R-021 | Total transaksi = subtotal − diskon + PPN + biaya tambahan. PPN dipilih per dokumen (0%, 11%, atau 12%) dari subtotal setelah diskon, dengan bawaan 0% sampai status PKP diketahui. (dulu AB-11) | E-305, E-317 | Usulan | Rilis 1 | Q-07 |
| R-022 | Pembayaran manual (tunai, transfer, DP, termin, tempo) dicatat, termasuk yang terjadi di luar website; satu tagihan boleh dibayar lebih dari sekali. Status bayar belum / sebagian / lunas dihitung dari pembayaran, dan pembayaran tidak boleh melebihi sisa tagihan. Diperlukan agar status tagihan invoice tercatat; F26. (dulu AB-12, P-10, BR-08, BR-10) | E-025, E-026, E-110, E-112 | Langsung | Rilis 1 | Q-09 |
| R-023 | Jatuh tempo transaksi dan masa berlaku penawaran diisi per dokumen; bawaannya 30 hari dan 7 hari dan bisa diubah di pengaturan. (dulu AB-13) | E-305, E-306 | Usulan | Rilis 1 | Q-09 |
| R-024 | Transaksi yang sudah disimpan tidak bisa diubah isinya; koreksi dilakukan lewat pembatalan atau retur. (dulu AB-14) | E-307 | Usulan | Rilis 1 | Q-09 |
| R-025 | Pembatalan transaksi wajib beralasan dan disetujui pemilik atau admin yang diberi hak. Transaksi tetap tersimpan berstatus batal, stok yang sudah keluar kembali, dan pembayaran dikoreksi dengan catatan pembalik, tidak dihapus. (dulu AB-16, BR-16) | E-027, E-307 | Langsung | Rilis 1 | Q-09 |
| R-026 | Retur barang dari pelanggan dicatat sebagai mutasi stok dan berlaku setelah disetujui pemilik atau admin. (dulu P-11, BR-16) | E-020, E-027 | Langsung | Rilis 1 | Q-09 |
| R-027 | Transaksi yang sudah punya retur tidak bisa dibatalkan. (dulu AB-17) | E-312 | Usulan | Rilis 1 | Q-09 |
| R-028 | Nilai retur mengurangi sisa tagihan; kelebihannya dicatat sebagai pengembalian uang. (dulu AB-19) | E-312 | Usulan | Lanjutan | Q-09 |
| R-029 | Halaman kasir untuk penjualan di toko: bisa dipakai penuh dengan keyboard, menerima tunai / transfer / QRIS, menghitung kembalian, mencetak struk 80 mm, dan menampilkan hasil pencarian barang kurang dari 500 ms pada sekitar 3.500 SKU. (dulu P-09, NF-04) | E-202, E-311 | Usulan | Lanjutan | Q-18 |
| R-030 | Batas diskon per pengguna dan keterikatan staf ke satu lokasi. (dulu P-17) | E-303 | Usulan | Lanjutan | Q-13 |
| R-031 | Payment gateway dan pemrosesan pembayaran otomatis. | E-102, E-103 | Sekunder | Di luar |  |
| R-032 | Harga bertingkat per pelanggan; harga khusus ditangani lewat penawaran. | E-318 | Usulan | Di luar |  |
| R-076 | Penawaran punya status Draf, Terkirim, Disetujui, Ditolak, masa berlaku, diskon per baris, dan baris bebas di luar katalog; penawaran bisa disalin dan diunduh PDF. (dulu P-08) | E-306 | Usulan | Rilis 1 | Q-08 |
| R-077 | Data pelanggan juga memuat NPWP, riwayat transaksi, dan sisa tagihan. (dulu P-07) | E-316 | Usulan | Lanjutan | Q-11 |
| R-078 | Jumlah retur per baris tidak melebihi jumlah terjual dikurangi retur sebelumnya. Barang layak jual menambah stok; barang rusak tidak. (dulu AB-18, AB-19) | E-312 | Usulan | Rilis 1 | Q-09 |

## Persediaan

| ID | Kebutuhan | Bukti | Dasar | Rilis | Pertanyaan |
|---|---|---|---|---|---|
| R-033 | Master barang: produk induk dan SKU unik dengan merek, kategori, jenis / tipe, diameter / ukuran, panjang, ketebalan / kelas, bahan, satuan penjualan, kode barang, foto, deskripsi, status aktif, izin tampil di website, dan jenis barang atau jasa. SKU dari products.xlsx dipakai sebagai kode barang sampai dikonfirmasi. (dulu P-02, BR-12) | E-016, E-017, E-518 | Langsung | Rilis 1 | Q-02, Q-03 |
| R-034 | Petugas berwenang mengubah harga jual dan harga beli per SKU. Setiap perubahan masuk riwayat harga: siapa, kapan, nilai lama, nilai baru, dan alasan. (dulu AB-05, BR-19) | E-050, E-115 | Langsung | Rilis 1 | Q-13 |
| R-035 | Pembaruan harga dan stok massal lewat Excel: dicocokkan lewat SKU, kolom dan tipe divalidasi, nilai lama dan baru dipratinjau, baris gagal dilaporkan, sel kosong tidak menghapus data atau menjadi nol, dan impor ulang tidak menggandakan SKU. Ekspor Excel memakai kolom yang sama. (dulu P-03, BR-14) | E-113, E-121 | Sekunder | Rilis 1 | Q-01 |
| R-036 | Migrasi awal products.xlsx: 39 SKU berharga Rp1 dan 134 baris lebih pada 45 kelompok varian kembar diimpor nonaktif sampai diperiksa; stok awal 1.000 diabaikan karena stok awal berasal dari opname; 17 item jasa tidak diimpor sampai disahkan. (dulu PRD v0.9 bagian 10) | E-123, E-205, E-206, E-207, E-208, E-209 | Sekunder | Rilis 1 | Q-01 |
| R-037 | Stok dicatat per SKU per lokasi, dan setiap lokasi punya catatan stok sendiri. Lokasi awal: toko dan gudang. (dulu AB-06, BR-13; K-05) | E-006, E-019, E-505 | Langsung | Rilis 1 | Q-04 |
| R-038 | Setiap perubahan stok tercatat sebagai mutasi berjenis: barang datang dari supplier, keluar karena penjualan, pindah lokasi, rusak / hilang, koreksi hasil hitung fisik, dan retur pelanggan. Saldo tiap SKU per lokasi sama dengan jumlah mutasinya; mutasi tidak diubah atau dihapus. (dulu AB-06, BR-13) | E-020, E-115 | Langsung | Rilis 1 |  |
| R-039 | Permintaan dan penawaran tidak mengubah stok. Stok fisik berkurang saat barang dikeluarkan (surat jalan atau serah terima di toko), bukan saat transaksi disimpan. Reservasi sejak disetujui menunggu keputusan pemilik. (dulu AB-07; K-06) | E-107, E-108, E-506 | Sekunder | Rilis 1 | Q-05 |
| R-040 | Stok tidak boleh negatif, termasuk saat dua petugas mengeluarkan stok terakhir bersamaan; perubahan stok, dokumen, dan pembayaran tersimpan seluruhnya atau tidak sama sekali. Pengecualian untuk barang indent hanya oleh pemilik dan tercatat di riwayat. (dulu AB-08, NF-03) | E-302 | Usulan | Rilis 1 | Q-05 |
| R-041 | Jumlah barang mendukung dua angka desimal untuk satuan meter; SKU jasa tidak punya stok. (dulu AB-10) | E-209 | Usulan | Rilis 1 | Q-01, Q-33 |
| R-042 | Stok opname: ekspor lembar hitung per lokasi, unggah hasil hitung, dan selisihnya menjadi mutasi koreksi. Stok awal tiap lokasi diisi lewat opname pertama. (dulu P-05) | E-020, E-123 | Langsung | Rilis 1 | Q-04 |
| R-043 | Pemindahan stok antarlokasi: lokasi asal mengirim dan stoknya berkurang; lokasi tujuan menerima dengan jumlah aktual dan stoknya bertambah; selisih tercatat. (dulu P-06) | E-019, E-020, E-309 | Langsung | Rilis 1 | Q-04 |
| R-044 | Penyesuaian stok yang diajukan staf gudang berlaku setelah disetujui pemilik. (dulu AB-09) | E-304 | Usulan | Lanjutan | Q-13 |
| R-045 | Pengingat stok hampir habis untuk SKU yang batas minimumnya diisi per lokasi. (dulu BR-20, P-04) | E-021, E-116 | Langsung | Lanjutan | Q-06 |
| R-046 | Rumus harga: harga beli = pricelist − diskon pabrik + biaya pabrik + ongkir; harga jual = harga beli + margin; margin bisa diisi massal per merek atau kategori. (dulu AB-01, AB-02) | E-308, E-513 | Usulan | Lanjutan | Q-07 |
| R-047 | Pembelian ke supplier: permintaan barang, terima barang, bayar supplier, dan opsi memperbarui harga beli. (dulu P-14) | E-310, E-512 | Usulan | Lanjutan |  |

## Dokumen

| ID | Kebutuhan | Bukti | Dasar | Rilis | Pertanyaan |
|---|---|---|---|---|---|
| R-048 | Invoice diterbitkan dari transaksi dan memuat kop, identitas usaha, rekening, pelanggan, barang, harga final, PPN, total, dan jatuh tempo; bisa dicetak atau diunduh PDF. (dulu P-10, P-19, BR-09) | E-024, E-050, E-051 | Langsung | Rilis 1 | Q-08, Q-12 |
| R-049 | Surat jalan dibuat dari transaksi yang tidak batal, memuat penerima, alamat, barang, dan jumlah yang dikirim, dan bisa dicetak atau diunduh PDF. (dulu P-12, BR-09) | E-024, E-050, E-051 | Langsung | Rilis 1 | Q-08 |
| R-050 | Nomor dokumen otomatis berformat KODE-TAHUNBULAN-URUTAN, misalnya INV-202701-0001, urut per bulan dan tidak pernah ganda. (dulu AB-20) | E-306 | Usulan | Rilis 1 | Q-08 |
| R-051 | Nota penjualan dan bukti pembayaran. (dulu BR-09; K-08) | E-024, E-508 | Langsung | Lanjutan | Q-08 |
| R-052 | Banyak kop perusahaan untuk satu usaha. | E-319 | Usulan | Di luar |  |
| R-053 | Hitung ongkir otomatis dan integrasi ekspedisi. | E-103 | Sekunder | Di luar |  |
| R-079 | Satu transaksi boleh punya beberapa surat jalan untuk pengiriman bertahap, dan total jumlah semua surat jalan tidak melebihi jumlah transaksi dikurangi retur. Surat jalan memuat tanggal kirim, sopir, nomor kendaraan atau ekspedisi dan resi, serta kolom tanda tangan. (dulu AB-15, P-12) | E-522 | Usulan | Rilis 1 | Q-05, Q-08 |

## Akun dan akses

| ID | Kebutuhan | Bukti | Dasar | Rilis | Pertanyaan |
|---|---|---|---|---|---|
| R-054 | Website publik dan area internal (misalnya /admin) berada di satu domain dengan satu sumber data; area internal hanya bisa dibuka setelah login. (dulu BRD 2.3) | E-101, E-405 | Keterangan | Rilis 1 | Q-20 |
| R-055 | Setiap karyawan punya akun sendiri; tidak ada akun bersama. Akun bisa dinonaktifkan dan sandinya diatur ulang. (dulu P-17, BR-18) | E-007, E-048 | Langsung | Rilis 1 |  |
| R-056 | Hanya pemilik yang mengatur akses. Peran awal: pemilik, admin / sales, dan gudang; satu orang boleh memegang beberapa peran. (dulu P-17, BR-18; K-07) | E-045, E-049, E-118, E-507 | Langsung | Rilis 1 | Q-13 |
| R-057 | Harga beli, margin, laba, data pelanggan, pembayaran, dan angka stok hanya terlihat oleh peran berwenang dan tidak pernah muncul di halaman publik atau di respons untuk peran lain. (dulu NF-02, QR-05) | E-117 | Sekunder | Rilis 1 | Q-13 |
| R-058 | Riwayat aktivitas mencatat login serta perubahan harga, stok, transaksi, pembayaran, dan pengguna: siapa, kapan, apa yang berubah, dan alasannya. (dulu P-18, BR-19) | E-115 | Sekunder | Lanjutan |  |
| R-081 | Setiap aksi internal (ubah harga, ubah stok, batal transaksi, catat pembayaran, atur pengguna) diperiksa terhadap peran pengguna di server, bukan hanya dengan menyembunyikan tombol. (dulu NF-01, P-17) | E-524 | Usulan | Rilis 1 | Q-13, Q-38 |

## Laporan

| ID | Kebutuhan | Bukti | Dasar | Rilis | Pertanyaan |
|---|---|---|---|---|---|
| R-059 | Ringkasan pemilik: total penjualan hari ini dan bulan ini, transaksi terbaru, stok hampir habis, produk paling sering terjual, permintaan yang belum ditindaklanjuti, dan stok per lokasi, bisa dibuka dari HP. (dulu P-01, BR-17; K-09) | E-047, E-053, E-509 | Langsung | Lanjutan | Q-06 |
| R-060 | Laporan produk, harga, stok per lokasi, mutasi, penjualan, dan pembayaran bisa diunduh dalam Excel. (dulu P-16, BR-15) | E-024, E-114 | Langsung | Lanjutan |  |
| R-061 | Laporan piutang dan laba rugi manajemen: pendapatan tanpa PPN dikurangi HPP dan biaya operasional. (dulu P-16) | E-314, E-512 | Usulan | Lanjutan | Q-07 |
| R-062 | Kas dan biaya operasional: akun kas, mutasi kas otomatis dari pembayaran, transfer antarkas, dan biaya operasional. (dulu P-15) | E-315, E-512 | Usulan | Lanjutan |  |
| R-063 | Akuntansi penuh dan integrasi akuntansi otomatis. | E-103 | Sekunder | Di luar |  |
| R-064 | SDM, absensi, dan penggajian. | E-315 | Usulan | Di luar |  |

## Nonfungsional

| ID | Kebutuhan | Bukti | Dasar | Rilis | Pertanyaan |
|---|---|---|---|---|---|
| R-065 | Tampilan modern dan profesional, tulisan cukup besar, kontras jelas, dan label sederhana; foto produk jelas dan tombol WhatsApp mudah ditemukan di setiap halaman produk. (dulu QR-01, QR-02) | E-034, E-036, E-041, E-042 | Langsung | Rilis 1 | Q-16 |
| R-066 | Website nyaman dipakai di HP, tablet, dan komputer; back office desktop-first untuk laptop. (dulu NF-07, QR-02, QR-03) | E-033, E-040, E-046, E-120 | Langsung | Rilis 1 |  |
| R-067 | Halaman katalog termuat kurang dari 2,5 detik pada jaringan 4G dengan katalog 3.535 SKU. (dulu NF-05) | E-202 | Usulan | Rilis 1 | Q-34 |
| R-068 | Pengunjung publik yang belum login tidak bisa membuka halaman, aksi, atau respons internal, dan data biaya, margin, pembayaran, pelanggan, serta stok internal tidak pernah dikirim ke halaman publik. (dulu NF-01, QR-05) | E-117 | Sekunder | Rilis 1 |  |
| R-069 | Formulir permintaan publik dibatasi laju pengirimannya dan diberi honeypot untuk menahan pengiriman otomatis. (dulu W-13) | E-503 | Usulan | Rilis 1 | Q-11 |
| R-070 | Cadangan basis data harian di luar server utama, disimpan 30 hari; pemulihan diuji sebelum rilis. (dulu NF-06, QR-06) | E-124 | Sekunder | Rilis 1 | Q-20 |
| R-071 | Waktu bisnis memakai WITA (Asia/Makassar), dan uang dicatat dalam rupiah bulat tanpa desimal. (dulu AB-21) | E-313 | Usulan | Rilis 1 | Q-37 |
| R-072 | Aturan stok dan uang punya uji otomatis; prosedur pemasangan dan pemulihan terdokumentasi. (dulu NF-09) | E-512 | Usulan | Rilis 1 | Q-20 |
| R-073 | Dukungan barcode scanner. (dulu PRD v0.9 bagian 13) | E-103, E-511 | Sekunder | Lanjutan | Q-18 |
| R-074 | Aplikasi mobile native. | E-103 | Sekunder | Di luar |  |
| R-080 | HTTPS, penahanan login setelah beberapa kali gagal, dan validasi berkas unggahan untuk menjaga data internal. (dulu NF-01) | E-523 | Usulan | Rilis 1 | Q-36 |

## Konflik yang diputuskan

| Topik | Sumber yang bertentangan | Keputusan |
|---|---|---|
| Harga di website | AB-04 menyembunyikan harga; F11 membolehkan semua harga tampil | Formulir menang: semua harga yang sah tampil; penyembunyian hanya untuk harga yang belum disahkan (R-006) |
| Kapan stok berkurang | AB-07: saat faktur disimpan; BRD 3.2: saat barang keluar, reservasi saat disetujui | BRD menang: stok berkurang saat barang keluar; reservasi menunggu Q-05 (R-039) |
| Lokasi stok | PRD v0.9 memakai dua lokasi demo; F5, F6, F19: satu lokasi dengan toko dan gudang | Formulir menang: toko dan gudang (R-037) |
| Bahasa | NF-08: Indonesia saja; F39: Indonesia dan Inggris | Formulir menang, dijadwalkan `Lanjutan` (R-012) |
| Halaman website | W-01: empat halaman; F29: termasuk layanan, portofolio, artikel, FAQ | Formulir menang, bertahap (R-001, R-002) |
| Pemesanan website | W-07, W-09, W-10: formulir pesanan, halaman status, WhatsApp hanya nomor pesanan; F14, BR-04: pesan WhatsApp berisi rincian lengkap | Formulir dan BRD menang (R-009, R-010); W-09 dibuang |
| Pengatur akses dan peran | PRD v0.9: super admin, kasir, gudang; F49: hanya pemilik mengatur akses; F45: daftar peran | Formulir menang (R-056) |
| Penyetuju batal dan retur | AB-16, AB-18: hanya super admin; F27: pemilik / admin | Formulir menang (R-025, R-026) |
| Cakupan rilis | PRD v0.9: satu rilis penuh termasuk kas, pembelian, laba rugi; F51: tahap pertama terbatas | Formulir menang: kas, pembelian, laba rugi `Lanjutan` (R-047, R-061, R-062) |
| Barcode scanner | PRD v0.9: sejak rilis pertama; BRD: di luar rilis awal | BRD menang: `Lanjutan` sampai Q-18 dijawab (R-073) |
| Isi dasbor | P-01; F47 | Formulir menang (R-059) |
| Dokumen | P-08 sampai P-12; F24 menambah nota dan bukti pembayaran | Formulir menang (R-051) |
| Rumus harga | AB-01, AB-02 dari demo; BRD 6.2: rumus belum disepakati | BRD menang: harga diisi langsung di Rilis 1 (R-034), rumus `Lanjutan` (R-046) |

## Dibuang

Semua AB-01 sampai AB-21 masuk ke R; tidak ada aturan bisnis yang dibuang. Butir PRD v0.9 lain yang tidak diteruskan:

- W-09 halaman status pesanan lewat tautan acak: alur BRD memakai WhatsApp dan pembayaran dicatat petugas, jadi pelanggan tidak perlu halaman status. Rincian keranjang panjang cukup lewat salin rincian (R-009).
- Pilihan "dikirim atau diambil sendiri" dan isian alamat pada formulir pesanan W-07: diganti lokasi pengiriman di pesan WhatsApp (R-009).
- Grafik 12 bulan, hutang, dan tagihan jatuh tempo di dasbor P-01: tidak diminta di F47. Piutang tetap ada di R-061.
- Ekspor penawaran ke Word dan Excel: tidak diminta pemilik; PDF cukup (R-015).
- Google Business Profile: dikerjakan manual oleh pemilik, bukan pekerjaan kode.

## Kekuatan bukti Rilis 1

| Dasar | Jumlah R Rilis 1 |
|---|---|
| Langsung | 24 |
| Keterangan | 1 |
| Sekunder | 11 |
| Simpulan | 0 |
| Usulan | 18 |
| Total | 54 |

Dihitung dari kolom `Dasar` dan `Rilis` di tabel di atas. Kedelapan belas R `Usulan` (R-004, R-021, R-023, R-024, R-027, R-040, R-041, R-050, R-067, R-069, R-071, R-072, R-075, R-076, R-078, R-079, R-080, R-081) bersandar pada PRD v0.9, demo POS, atau usulan tim, dan masing-masing menunggu pertanyaan terbuka.

Dasar = bukti terkuat; klausa mekanisme dalam baris bisa bersandar pada bukti lebih lemah yang ikut dirujuk.
