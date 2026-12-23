# Business Requirements Document
**Dewata Tirta Karya Digital Ecosystem**

| Identitas dokumen | Keterangan |
|---|---|
| ID | DTK-BRD-001 |
| Versi | 0.1 |
| Tanggal | 22 Desember 2026 |
| Status | Draft - untuk validasi pemilik |
| Pemilik bisnis | Dewata Tirta Karya (DTK) |
| Pengembang | Nabila Reyna Rahmadhani |
| Pembaca | Pemilik, karyawan, dan pengembang |

## Ringkasan eksekutif
Dewata Tirta Karya membutuhkan satu aplikasi web yang menghubungkan katalog publik dan pencatatan operasional. Pelanggan mencari barang, memilih spesifikasi dan jumlah, lalu mengirim permintaan melalui WhatsApp. Penawaran, negosiasi, penjualan, pembayaran manual, persediaan dan dokumen dikelola oleh petugas di dashboard internal (POS).

**Tujuan:** seluruh kegiatan bisnis tercatat dengan lebih rapi, pembaruan harga dan stok lebih mudah, serta pemilik dapat memantau operasional dari mana saja.

**Batas utama:** tidak ada payment gateway. Keranjang bukan transaksi lunas atau pesanan yang otomatis disetujui. Data harga dan stok operasional harus diverifikasi sebelum digunakan.

## Peta dokumen
1. Konteks bisnis dan tujuan
2. Ruang lingkup dan stakeholder
3. Proses bisnis yang diusulkan
4. Kebutuhan bisnis: website dan penjualan
5. Kebutuhan bisnis: operasional dan kualitas
6. Kesiapan data serta impor/ekspor
7. Validasi, risiko dan anggaran
8. Persetujuan dan dokumen lanjutan

## Riwayat revisi
| Versi | Perubahan | Status |
|---|---|---|
| 0.1 | Draft awal dari jawaban pemilik, analisis data contoh dan keputusan pengembang | Review |

<!-- page -->
# 1. Konteks bisnis dan tujuan
## 1.1 Kondisi saat ini
DTK mendistribusikan pipa PVC, fitting, valve, dan perlengkapan proyek kepada pelanggan perorangan, toko maupun perusahaan. Pemesanan datang dari toko, WhatsApp, telepon, sales, email, proyek dan pelanggan berulang. Pencatatan stok dan transaksi masih menggunakan Excel/Google Sheets. Pemilik menyatakan penawaran harga sering diminta, harga tergantung jenis produk dan proyek, dan seluruh pembayaran perlu dicatat.

| Masalah / kebutuhan | Dampak yang ingin dikurangi |
|---|---|
| Pencatatan tersebar dalam spreadsheet | Informasi sulit dipantau lintas aktivitas |
| Perubahan harga dan pemeriksaan stok | Pekerjaan berulang saat banyak barang berubah |
| Permintaan harga melalui berbagai kanal | Risiko kehilangan riwayat dan mengetik ulang daftar barang |
| Penawaran, invoice, surat jalan | Dokumen perlu konsisten dengan transaksi |
| Akses pemilik dari mana saja | Pemilik membutuhkan informasi tanpa harus berada di toko |

## 1.2 Sasaran bisnis
| ID | Sasaran | Indikator keberhasilan usulan |
|---|---|---|
| BG-01 | Memudahkan pelanggan menemukan produk | Pelanggan dapat mencari SKU/produk dan memilih ukuran serta jumlah dari HP |
| BG-02 | Mengurangi input berulang | Permintaan katalog dapat dimuat kembali untuk dibuat penawaran tanpa input ulang |
| BG-03 | Menertibkan harga dan stok | Pembaruan massal diverifikasi, tercatat, dan tampil konsisten |
| BG-04 | Menertibkan dokumen penjualan | Penawaran, invoice dan surat jalan memiliki referensi transaksi yang jelas |
| BG-05 | Memudahkan pemantauan bisnis | Pemilik dapat melihat penjualan, piutang, stok dan aktivitas yang membutuhkan tindak lanjut |

Indikator di atas merupakan target penerimaan awal, bukan hasil yang sudah terbukti. Waktu kerja dan tingkat kesalahan sebelum/sesudah implementasi belum diukur; pengukuran dapat ditetapkan saat UAT.
## 1.3 Dasar keputusan
- Jawaban pemilik pada formulir kebutuhan, 21 Desember 2026 (satu responden).
- File contoh products.xlsx (master produk dengan 3.535 SKU; bukan data stok/biaya yang sudah disahkan).
- Arahan pengembang: satu domain, tanpa payment gateway, keranjang ke WhatsApp, invoice dan impor/ekspor Excel.
- Proposal Skipperwebs dan situs Esa Pipa (esapipa.co.id) sebagai referensi awal, bukan kontrak fitur yang harus disalin.

<!-- page -->
# 2. Ruang lingkup dan stakeholder
## 2.1 Cakupan
| Area | Rilis awal (MVP) |
|---|---|
| Website publik | Profil, kontak, katalog, kategori, pencarian, spesifikasi, foto, keranjang, WhatsApp |
| Penjualan | Permintaan pelanggan, penawaran harga, transaksi, pencatatan pembayaran manual, pelanggan |
| Operasional | Master barang dan SKU, harga, stok per lokasi, mutasi, retur/pembatalan dasar, impor/ekspor |
| Dokumen | Penawaran, invoice, nota, surat jalan, bukti pembayaran, laporan dasar |
| Pengelolaan | Akun individual, akses sesuai pekerjaan, ringkasan dan riwayat penting |

**Pengembangan bertahap:** halaman layanan, portofolio proyek, artikel dan FAQ diminta pemilik; usulan implementasi bertahap berdasarkan kesiapan konten. Bahasa Indonesia dan Inggris diminta; cakupan penerjemahan katalog dan tanggal rilis bilingual perlu dikonfirmasi. Peringatan stok rendah berlaku jika batas minimum telah ditetapkan.

**Di luar cakupan awal:** payment gateway, pemrosesan pembayaran otomatis, integrasi akuntansi atau ekspedisi otomatis, aplikasi mobile native, barcode scanner, otomatisasi pesan WhatsApp. Akun pelanggan belum dikonfirmasi; default usulan adalah tanpa login pelanggan.

## 2.2 Stakeholder
| Pengguna | Kepentingan / tanggung jawab |
|---|---|
| Pemilik | Validasi proses, kebijakan harga, hak akses, pantau laporan, persetujuan rilis |
| Admin kantor & sales | Pemeliharaan katalog, tindak lanjut permintaan, penawaran dan transaksi sesuai akses |
| Kasir & keuangan | Catat dan periksa pembayaran, dokumen, piutang sesuai akses |
| Gudang | Penerimaan, pengeluaran, perpindahan, koreksi dan retur barang |
| Pelanggan | Cari barang, pilih spesifikasi, minta penawaran lewat WhatsApp |
| Pengembang | Desain, pembangunan, pengujian, deployment, dokumentasi, dukungan awal |

Peran merupakan tanggung jawab, bukan kewajiban membuat enam jenis akun. Pemilik memperkirakan 2-5 pengguna internal dan berhak mengatur akses. Satu orang bisa menjalankan beberapa fungsi.

## 2.3 Konsep solusi
- Satu domain: halaman umum untuk pelanggan; area internal dengan login, misalnya /admin.
- Satu sumber data bisnis: SKU, harga publik, stok, permintaan, transaksi dan dokumen terkait.
- Data biaya, margin, pembayaran, pelanggan dan stok internal tidak boleh terekspos ke pengunjung publik.
- Lokasi usaha dilaporkan satu, dengan toko dan gudang. Jumlah lokasi stok fisik yang harus didaftarkan belum disahkan.

<!-- page -->
# 3. Proses bisnis yang diusulkan
## 3.1 Pelanggan dan sales
| Langkah | Aktivitas | Hasil |
|---|---|---|
| 1 | Pelanggan membuka katalog, memilih ukuran/varian serta jumlah | Keranjang berisi SKU yang tepat |
| 2 | Pelanggan meninjau rincian dan informasi kontak/pengiriman | Estimasi harga katalog, bukan harga final |
| 3 | Pelanggan klik Minta Penawaran via WhatsApp | Pesan terisi; usulan: referensi permintaan tersimpan |
| 4 | Sales menindaklanjuti dan bernegosiasi | Harga, jumlah, ongkir dan ketersediaan disepakati |
| 5 | Petugas membuat penawaran dari permintaan atau transaksi langsung | Dokumen penawaran; dapat direvisi |
| 6 | Pelanggan menyetujui kesepakatan | Petugas mengonversi ke transaksi, menerbitkan invoice |
| 7 | Petugas mencatat tunai/transfer/DP/termin | Saldo tagihan dan riwayat pembayaran |
| 8 | Gudang menyiapkan dan menyerahkan/mengirim barang | Surat jalan dan mutasi sesuai aturan |
| 9 | Petugas menyelesaikan transaksi | Riwayat penjualan, stok dan dokumen dapat ditelusuri |

Pelanggan yang datang langsung atau menghubungi sales dapat dibuatkan transaksi/penawaran tanpa harus melalui website.

## 3.2 Aturan operasional usulan
- Keranjang membawa identitas SKU, nama, merek, ukuran, satuan, jumlah, harga katalog dan subtotal, beserta nama pelanggan, perusahaan (jika ada), telepon dan lokasi pengiriman.
- Pesan WhatsApp memuat rincian tersebut; untuk keranjang sangat panjang, sediakan salin rincian lengkap atau tautan referensi aman sebagai alternatif tambahan. Pelanggan tetap harus mengirim pesan sendiri.
- Permintaan baru tidak mengurangi stok, tidak melunasi pembayaran, dan tidak menandakan pesan benar-benar terkirim.
- Catat harga final, diskon, biaya tambahan, pajak (jika berlaku) dan barang pada dokumen transaksi; perubahan harga master tidak mengubah dokumen lama.
- Pisahkan status permintaan, penawaran, pembayaran dan pengiriman. Pembayaran dapat dicatat lebih dari sekali untuk satu invoice.
- Stok berkurang pada peristiwa bisnis yang disepakati; rekomendasi awal: reservasi ketika disetujui dan stok fisik berkurang saat pengeluaran barang. Mekanisme reservasi dan pelepasan perlu validasi.
- Pembatalan/retur memerlukan persetujuan pemilik/admin; status stok kembali bergantung kondisi barang dan pemeriksaan gudang.
- Jangan menerbitkan dokumen final atas nama pelanggan sebelum kesepakatan diverifikasi petugas.

<!-- page -->
# 4. Kebutuhan bisnis: website dan penjualan
Status: T = teridentifikasi dari pemilik/arahan pengembang; U = usulan untuk divalidasi. M = MVP; P = pengembangan bertahap. Status T bukan persetujuan final seluruh aturan.

| ID | Kebutuhan / hasil yang diharapkan | Status |
|---|---|---|
| BR-01 | Tampilkan informasi perusahaan, lokasi, kontak dan katalog publik yang dapat dikelola staf. | T / M |
| BR-02 | Pelanggan dapat mencari, menyaring dan melihat spesifikasi, foto, merek, ukuran, satuan serta harga katalog. | T / M |
| BR-03 | Pelanggan dapat menambah, mengubah jumlah dan menghapus beberapa SKU dalam keranjang, dengan estimasi harga. | T / M |
| BR-04 | Semua rincian keranjang dan data kontak yang diperlukan disusun menjadi pesan WhatsApp ke nomor perusahaan yang dapat diatur. | T / M |
| BR-05 | Simpan permintaan dan rincian barang dengan referensi unik agar sales tidak perlu mengetik ulang; pelacakan tindak lanjut dilakukan manual. | U / M |
| BR-06 | Petugas dapat membuat dan merevisi penawaran harga, termasuk dari permintaan atau pelanggan offline. | T / M |
| BR-07 | Penawaran yang disetujui dapat menjadi transaksi; harga final dan detail barang tetap tersimpan sesuai kesepakatan. | U / M |
| BR-08 | Catat penjualan langsung, data pelanggan, metode dan riwayat pembayaran manual (tunai, transfer, DP, termin, tempo). | T / M |
| BR-09 | Petugas dapat menerbitkan dan mencetak/mengunduh penawaran, invoice, nota, surat jalan dan bukti pembayaran sesuai format perusahaan. | T / M |
| BR-10 | Lacak tagihan, pembayaran sebagian, sisa tagihan serta jatuh tempo sesuai ketentuan yang disepakati. | T / M |
| BR-11 | Tampilkan layanan, proyek, artikel dan FAQ; pemilik dapat mengelola konten tanpa mengubah kode. | T / P |

## Kriteria penerimaan bisnis (contoh)
- Pilih dua SKU berbeda berikut kuantitasnya dari HP; pesan WhatsApp memuat kedua SKU, ukuran, satuan, jumlah dan estimasi total yang sama dengan keranjang.
- Dari referensi permintaan, petugas membuat penawaran tanpa memasukkan ulang barang, mengubah harga final, lalu melakukan konversi ke transaksi.
- Invoice yang diterbitkan tetap menampilkan harga semula walaupun harga master berubah.
- Catat dua pembayaran pada tagihan yang sama; sisa tagihan sesuai total dan pembayaran yang sah.
- Dokumen surat jalan mencantumkan barang yang benar-benar disiapkan untuk pengiriman.

<!-- page -->
# 5. Kebutuhan bisnis: operasional dan kualitas
| ID | Kebutuhan / hasil yang diharapkan | Status |
|---|---|---|
| BR-12 | Kelola barang, SKU unik, spesifikasi, satuan, merek, kategori, foto, harga dan status publikasi. | T / M |
| BR-13 | Catat stok per lokasi, barang masuk/keluar, transfer, rusak/hilang, koreksi dan retur. | T / M |
| BR-14 | Pembaruan harga dan persediaan secara massal melalui Excel dengan validasi dan preview sebelum simpan. | T / M |
| BR-15 | Unduh laporan produk, harga, stok per lokasi, mutasi, penjualan dan pembayaran dalam Excel. | T / M |
| BR-16 | Catat pembatalan/retur dan persetujuan pemilik/admin serta dampak stok dan pembayaran. | T / M |
| BR-17 | Pemilik melihat ringkasan penjualan, transaksi, stok, barang terlaris, permintaan yang perlu ditindaklanjuti dan piutang (usulan). | T+U / M |
| BR-18 | Setiap karyawan memiliki akun individual; pemilik mengatur akses data dan tindakan. | T / M |
| BR-19 | Riwayat perubahan harga, stok dan dokumen penting mencatat siapa, kapan, apa yang berubah dan alasannya. | U / M |
| BR-20 | Peringatan stok rendah untuk produk dengan batas minimum yang dikonfigurasi. | T / P |

## 5.1 Kualitas layanan dan pengalaman pengguna
| ID | Kebutuhan | Cara memeriksa |
|---|---|---|
| QR-01 | Tampilan modern, profesional, tulisan cukup besar, kontras jelas, label sederhana. | Uji prototype bersama pemilik dan satu karyawan |
| QR-02 | Website nyaman digunakan pada HP dan komputer; foto dan WA mudah ditemukan. | Uji pencarian hingga keranjang di kedua perangkat |
| QR-03 | Dashboard desktop-first, tabel mudah dipindai, pencarian dan tombol Excel jelas, bisa dipantau jarak jauh. | Uji alur kerja inti pada perangkat staf |
| QR-04 | Bahasa Indonesia dan Inggris sesuai cakupan konten yang disepakati. | Review terjemahan dan navigasi |
| QR-05 | Akses internal terlindungi, data tidak bocor ke halaman publik, perubahan penting terlacak. | Uji hak akses dan privasi |
| QR-06 | Cadangan data berkala, pemulihan teruji, tampilan kesalahan mudah dipahami. | Uji backup/restore dan kegagalan impor |

Target kecepatan, ketersediaan, retensi data dan jadwal pencadangan dirinci pada SRS setelah kebutuhan operasional disepakati. Tidak ada SLA yang dijanjikan pada draft ini.

<!-- page -->
# 6. Kesiapan data, impor dan ekspor
## 6.1 Audit file contoh
| Pemeriksaan products.xlsx | Hasil |
|---|---|
| Data barang | 3.535 baris; 19 kolom; 3.535 SKU unik |
| Merek / kategori / satuan | 34 / 23 / 6 nilai tercatat |
| Data foto / deskripsi kosong | 3.535 / 3.534 baris |
| Ukuran / stok awal kosong | 2 / 12 baris |
| Stok awal bernilai 1.000 | 3.514 baris |
| Harga beli = harga jual / margin 0% | 3.535 / 3.535 baris |

File dapat dijadikan referensi struktur dan data uji. Nilai stok awal, harga dan margin membutuhkan konfirmasi karena pola tersebut dapat menunjukkan data contoh. Tidak ada kolom lokasi stok, sehingga file ini tidak cukup untuk menginisialisasi stok fisik per lokasi. Foto dan deskripsi dari sumber terpisah harus dipetakan ke SKU/kelompok produk.

## 6.2 Format pengelolaan data
| Template usulan | Isi dan tujuan |
|---|---|
| Master produk | SKU, merek, kategori, nama, spesifikasi, satuan, harga, status |
| Pembaruan harga | SKU, harga baru, tanggal efektif dan catatan; harga beli/harga jual dipisah |
| Stok awal | SKU, lokasi, jumlah awal, tanggal verifikasi |
| Penyesuaian stok | SKU, lokasi, saldo hasil hitung/kuantitas perubahan yang jelas, alasan |
| Ekspor laporan | Periode, filter lokasi, SKU, mutasi, penjualan atau pembayaran sesuai kebutuhan |

**Aturan impor:** cocokkan menggunakan SKU, validasi kolom dan tipe data, deteksi SKU ganda/asing, tampilkan baris valid dan bermasalah, preview nilai lama/baru, konfirmasi oleh petugas berwenang dan catat hasil impor. Impor stok harus membentuk riwayat mutasi; data kosong tidak otomatis berarti nol.

**Aturan harga:** komponen pricelist, diskon, biaya supplier, ongkir, harga beli, margin dan harga jual terdapat pada file. Rumus, urutan perhitungan, pembulatan, pajak dan harga publik belum disepakati. Jangan membuat asumsi perhitungan otomatis dari nama kolom semata.

## 6.3 Kriteria penerimaan data
- Impor SKU baru dan perubahan harga SKU yang ada tanpa membuat duplikasi.
- Impor dengan data rusak menampilkan baris gagal secara jelas tanpa perubahan tersembunyi.
- Stok toko/gudang dapat direkonsiliasi dan diekspor dengan jumlah serta riwayat yang sesuai.
- Harga beli, margin dan data pelanggan hanya tersedia untuk pengguna yang berwenang.

<!-- page -->
# 7. Validasi, risiko dan anggaran
## 7.1 Keputusan yang harus divalidasi
| ID | Pertanyaan / keputusan terbuka | Prioritas |
|---|---|---|
| D-01 | Apakah produk, stok dan harga pada Excel aktual? Siapa mengesahkan data dan memasok foto? | Tinggi |
| D-02 | Berapa lokasi stok? Kapan reservasi/pengurangan stok dan apakah pengiriman parsial diperbolehkan? | Tinggi |
| D-03 | Bagaimana rumus harga beli/jual, margin, diskon, ongkir, pajak, negosiasi dan pembulatan? | Tinggi |
| D-04 | Apa format dan penomoran penawaran/invoice/nota/surat jalan? Kapan dokumen diterbitkan? | Tinggi |
| D-05 | Aturan DP, termin, jatuh tempo, retur, refund dan pembatalan? Siapa menyetujui? | Tinggi |
| D-06 | Nomor WhatsApp tujuan, data kontak wajib, serta izin simpan permintaan dan masa retensinya? | Tinggi |
| D-07 | Siapa boleh mengubah harga, stok, transaksi, pembayaran dan melihat biaya/margin? | Tinggi |
| D-08 | Kapan konten bilingual, layanan, proyek, artikel dan FAQ diluncurkan? | Sedang |
| D-09 | Nama domain, akses pemilik, budget infrastruktur, prosedur dukungan setelah rilis? | Sedang |

## 7.2 Risiko utama
| Risiko | Pencegahan |
|---|---|
| Data awal salah | Validasi master dan stok fisik sebelum migrasi |
| Harga/stock berubah bersamaan | Preview, validasi ulang, riwayat perubahan dan kontrol transaksi |
| Pesan WA tidak dikirim | Referensi permintaan, status tindak lanjut manual |
| Lingkup terlalu besar untuk satu developer | Rilis bertahap, validasi MVP, perubahan dicatat |
| Kehilangan data / gangguan layanan | Backup terpisah, uji pemulihan, monitoring |
| Adopsi rendah | Bahasa sederhana, prototype, pelatihan singkat dan UAT |

## 7.3 Anggaran infrastruktur awal
Alokasi perencanaan, bukan penawaran harga terbaru: domain Rp285-325 ribu/tahun, VPS Rp1,2-2,52 juta/tahun, backup eksternal Rp600 ribu-1,2 juta/tahun, SSL gratis bila sesuai konfigurasi. Total indikatif Rp2,085-4,045 juta/tahun, sebelum pajak, email bisnis, maintenance dan biaya jasa pengembangan. Usulan cadangan anggaran sekitar Rp3-4 juta untuk infrastruktur awal; harga perpanjangan dan kapasitas perlu diperiksa sebelum pembelian. Satu domain, bukan dua. Akun domain/server sebaiknya dimiliki perusahaan.

<!-- page -->
# 8. Persetujuan dan dokumen lanjutan
## 8.1 Rencana pengembangan bertahap
| Tahap | Keluaran / syarat lanjut |
|---|---|
| Discovery | BRD draft, daftar keputusan, data contoh dan wawancara lanjutan |
| Requirements | BRD disetujui; SRS dengan kebutuhan fungsional, aturan bisnis, batasan, kriteria penerimaan |
| Design | UI/UX prototype, sitemap, user flow, ERD, arsitektur dan rancangan data |
| Build A | Akun internal, master barang, harga, stok dan impor/ekspor |
| Build B | Katalog publik, keranjang, WhatsApp, permintaan |
| Build C | Penawaran, transaksi, pembayaran manual, dokumen dan laporan |
| Validasi & rilis | UAT, migrasi data sah, uji keamanan/backup, training, deployment |
| Operasional | Monitoring, maintenance, koreksi bug dan pengembangan berikutnya |

Urutan build adalah rekomendasi, bukan jadwal yang disepakati. Target pemilik: secepatnya setelah siap dan diuji. Estimasi durasi ditentukan setelah SRS dan kapasitas pengembang diketahui.

## 8.2 Dokumentasi proyek
| Dokumen | Status |
|---|---|
| Project Charter ringkas | Tercakup pada BRD bagian 1-2 |
| BRD (dokumen ini) | v0.1 draft |
| Decision Log & SRS | Berikutnya, setelah D-01 s.d. D-09 dibahas |
| Sitemap, user flow, UI/UX | Setelah SRS cukup stabil |
| Arsitektur, ERD, data dictionary | Setelah aturan harga, stok dan transaksi disepakati |
| Roadmap, backlog, test plan dan UAT | Sebelum implementasi / pengujian terkait |
| Deployment & maintenance guide | Sebelum rilis produksi |

Markdown adalah dokumen sumber; PDF dibuat dari versi yang sama untuk review manusia. Perubahan kebutuhan dicatat dengan ID, tanggal, alasan, dampak dan persetujuan.

## 8.3 Catatan persetujuan
| Pihak | Nama / tanggal / keputusan |
|---|---|
| Pemilik bisnis | ........................................................ |
| Pengembang | ........................................................ |
| Status persetujuan | Belum disetujui; menunggu review |

**Gerbang persetujuan:** pemilik memeriksa cakupan MVP, keputusan harga/stock, dokumen, akses dan anggaran. Draft ini tidak menetapkan kontrak, jadwal final atau persetujuan pembelian layanan.
