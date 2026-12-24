# Kriteria penerimaan

Satu kriteria atau lebih untuk setiap kebutuhan di `prd.md` yang bukan `Di luar`. UAT-01 sampai UAT-09 dari PRD v0.9 dan kriteria BRD bagian 4 dan 6.3 dipakai ulang bila masih berlaku; asalnya ditulis di akhir judul. Angka contoh adalah data uji, bukan data DTK.

## Website

### AC-001 — R-001: Halaman profil dan kontak tersedia
- Diketahui alamat, nomor kontak, dan titik peta usaha sudah diisi.
- Ketika pengunjung membuka beranda, profil perusahaan, dan kontak dari menu.
- Maka ketiga halaman terbuka dari menu di setiap halaman, dan halaman kontak menampilkan alamat, nomor kontak, dan peta lokasi.

### AC-069 — R-075: Profil dan kontak bisa diubah tanpa developer
- Diketahui staf berwenang sudah login dan halaman kontak menampilkan jam buka 08.00–16.00.
- Ketika staf mengubah jam buka menjadi 08.00–17.00 dan menyimpan.
- Maka halaman kontak publik menampilkan 08.00–17.00 tanpa deploy ulang, dan peta beserta tombol rute tetap tampil.

### AC-002 — R-002: Halaman konten bertahap
- Diketahui pemilik sudah menyetujui konten dua artikel dan tiga butir FAQ.
- Ketika staf menerbitkan konten itu dari back office.
- Maka halaman artikel menampilkan dua artikel dan halaman FAQ tiga butir, tanpa perubahan kode.

### AC-003 — R-003: Katalog per produk induk dengan saringan
- Diketahui katalog memuat satu produk induk dengan tiga SKU ukuran 20 mm, 25 mm, dan 32 mm.
- Ketika pengunjung menyaring kategori produk itu dan ukuran 25 mm.
- Maka produk induk tampil satu kali dengan varian 25 mm terpilih, dan halaman berisi lebih dari 24 produk dibagi bernomor.

### AC-004 — R-004: Pencarian gabungan kata kunci
- Diketahui ada SKU Equal Tee merek Fish ukuran 20 mm.
- Ketika pengunjung mencari "tee 20mm fish", lalu mencari nomor SKU-nya.
- Maka kedua pencarian menampilkan SKU itu di hasil pertama.

### AC-005 — R-005: Detail mengikuti varian
- Diketahui satu produk punya dua varian dengan harga dan satuan berbeda, dan salah satunya tanpa foto.
- Ketika pengunjung berpindah dari varian pertama ke varian kedua.
- Maka harga, satuan, dan ketersediaan berganti ke nilai varian kedua, varian tanpa foto menampilkan gambar bawaan kategori, dan tombol tanya harga lewat WhatsApp tetap tampil.

### AC-006 — R-006: Barang tanpa harga sah menjadi permintaan penawaran (dulu UAT-08)
- Diketahui keranjang berisi satu SKU berharga sah dan satu SKU berharga Rp15.000 yang harganya belum disahkan.
- Ketika pengunjung membuka detail kedua SKU dan mengirim permintaan.
- Maka SKU pertama menampilkan harganya, SKU kedua menampilkan "Minta penawaran" tanpa angka, permintaan tersimpan sebagai permintaan penawaran, dan harga beli atau margin tidak ada di HTML maupun respons halaman.

### AC-007 — R-007: Ketersediaan tanpa angka
- Diketahui SKU A punya stok 120 dan SKU B punya stok 0.
- Ketika pengunjung membuka detail kedua SKU.
- Maka SKU A menampilkan "Tersedia", SKU B menampilkan "Tanyakan stok", dan angka 120 tidak muncul di halaman maupun respons.

### AC-008 — R-008: Keranjang beberapa SKU dan jumlah desimal
- Diketahui keranjang kosong.
- Ketika pengunjung menambah tiga SKU, mengubah jumlah pipa per meter menjadi 12,5, lalu menghapus satu SKU.
- Maka keranjang berisi dua SKU, jumlah pipa 12,5 meter, dan estimasi subtotal sama dengan jumlah kali harga katalog setiap baris.

### AC-009 — R-009: Pesan WhatsApp memuat rincian keranjang (dulu BRD bagian 4)
- Diketahui pengunjung di HP memilih dua SKU berbeda beserta jumlahnya dan mengisi nama, perusahaan, telepon, dan lokasi pengiriman.
- Ketika pengunjung menekan "Minta penawaran via WhatsApp".
- Maka WhatsApp terbuka ke nomor yang diatur di pengaturan, dengan pesan berisi kedua SKU, ukuran, satuan, jumlah, estimasi total yang sama dengan keranjang, data kontak, dan nomor referensi; tombol salin rincian menyalin teks yang sama.

### AC-010 — R-010: Permintaan tersimpan dengan harga server (dulu UAT-04)
- Diketahui harga katalog SKU A Rp25.000 dan stok SKU A 50.
- Ketika permintaan dikirim dengan harga SKU A diubah menjadi Rp1.000 di browser.
- Maka permintaan tersimpan dengan nomor referensi unik dan harga Rp25.000, dan stok SKU A tetap 50.

### AC-011 — R-011: SEO dasar
- Diketahui katalog memuat 10 produk aktif.
- Ketika peta situs dan halaman detail produk diperiksa.
- Maka peta situs memuat 10 URL produk, dan setiap halaman punya judul, deskripsi, dan data terstruktur produk yang lolos validator schema.org.

### AC-012 — R-012: Dua bahasa di website publik
- Diketahui konten berbahasa Inggris untuk beranda dan profil sudah diisi.
- Ketika pengunjung memilih bahasa Inggris.
- Maka beranda dan profil tampil dalam bahasa Inggris, sedangkan menu back office tetap berbahasa Indonesia.

## Penjualan

### AC-013 — R-015: Penawaran untuk pelanggan offline
- Diketahui pelanggan menelepon meminta harga dua SKU, 20 batang dan 5 batang, dikirim ke Denpasar.
- Ketika petugas membuat penawaran, merevisi jumlah 5 menjadi 8, lalu mencetaknya.
- Maka penawaran memuat nama perusahaan, kedua barang dengan ukurannya, jumlah 20 dan 8, dan lokasi pengiriman Denpasar, dan hasil cetaknya sama dengan layar.

### AC-070 — R-076: Status dan isian penawaran
- Diketahui penawaran berstatus Draf berisi dua barang, dibuat 1 Februari 2027.
- Ketika petugas memberi diskon 5% pada baris pertama, menambah satu baris bebas, menandainya Terkirim lalu Disetujui, mengunduh PDF, dan menyalinnya.
- Maka penawaran memuat tiga baris dengan diskon 5% di baris pertama, berlaku sampai 8 Februari 2027, berstatus Disetujui, PDF-nya memuat ketiga baris, dan salinannya berstatus Draf baru.

### AC-014 — R-016: Penawaran sampai lunas (dulu UAT-01)
- Diketahui penawaran tiga barang berstatus Disetujui.
- Ketika penawaran dijadikan transaksi, dibayar DP 50%, dikirim lewat dua surat jalan, lalu dilunasi.
- Maka barang dan harga transaksi sama dengan penawaran, stok setiap barang berkurang tepat sebesar jumlah terjual (tidak dobel), dan sisa tagihan menjadi Rp0.

### AC-015 — R-017: Permintaan website menjadi penawaran tanpa mengetik ulang (dulu BRD bagian 4)
- Diketahui ada tiga permintaan website berstatus Baru; permintaan pertama berisi SKU A 20 batang, SKU B 5 batang, dan SKU C 12,5 meter.
- Ketika petugas menjadikan permintaan pertama penawaran tanpa mengisi barang atau jumlah, menjadikan permintaan kedua transaksi, dan menolak permintaan ketiga dengan alasan "stok kosong".
- Maka penawaran memuat tepat SKU A 20, SKU B 5, dan SKU C 12,5 dengan nol baris diketik ulang; status ketiga permintaan menjadi Penawaran, Transaksi, dan Ditolak, alasan tersimpan, dan daftar permintaan Baru kosong.

### AC-016 — R-018: Penjualan langsung tanpa website
- Diketahui pelanggan datang ke toko tanpa permintaan website.
- Ketika petugas mencatat transaksi dua SKU dengan harga final yang disepakati.
- Maka transaksi tersimpan dengan pelanggan, dua barang, jumlah, harga final, dan kanal "toko".

### AC-017 — R-019: Data kontak pelanggan dipakai ulang
- Diketahui pelanggan baru dari sebuah perusahaan kontraktor.
- Ketika petugas menyimpan nama, perusahaan, telepon, dan lokasi pengiriman, lalu membuat penawaran dan transaksi untuknya.
- Maka penawaran dan transaksi memakai data itu tanpa diketik ulang, dan pelanggan bisa dicari dari nama atau telepon.

### AC-071 — R-077: Data pelanggan dan sisa tagihan
- Diketahui pelanggan punya dua transaksi bertotal Rp10.000.000 dengan pembayaran Rp4.000.000.
- Ketika petugas membuka data pelanggan itu.
- Maka tampil nama, perusahaan, telepon, alamat, NPWP, kedua transaksi, dan sisa tagihan Rp6.000.000.

### AC-018 — R-020: Dokumen lama tidak ikut berubah (dulu BRD bagian 4)
- Diketahui invoice diterbitkan dengan harga SKU A Rp25.000.
- Ketika harga master SKU A diubah menjadi Rp27.500.
- Maka invoice lama tetap menampilkan Rp25.000, dan penawaran baru memakai Rp27.500.

### AC-019 — R-021: Perhitungan total dan PPN
- Diketahui subtotal Rp1.000.000, diskon Rp100.000, dan biaya tambahan Rp50.000.
- Ketika PPN 11% dipilih, lalu diganti 0%.
- Maka total menjadi Rp1.049.000 dengan PPN Rp99.000, lalu Rp950.000; transaksi baru tanpa pilihan memakai PPN 0%.

### AC-020 — R-022: Pembayaran bertahap (dulu BRD bagian 4)
- Diketahui tagihan Rp10.000.000 belum dibayar.
- Ketika dicatat pembayaran transfer 40% (Rp4.000.000), lalu tunai 60% (Rp6.000.000), lalu dicoba pembayaran Rp1.
- Maka status menjadi sebagian, lalu lunas dengan sisa Rp0, dan pembayaran Rp1 ditolak karena melebihi sisa tagihan.

### AC-021 — R-023: Bawaan jatuh tempo dan masa berlaku
- Diketahui pengaturan masih bawaan.
- Ketika transaksi dan penawaran dibuat pada 1 Februari 2027, lalu bawaan jatuh tempo diubah menjadi 14 hari.
- Maka jatuh tempo transaksi 3 Maret 2027 dan penawaran berlaku sampai 8 Februari 2027; transaksi berikutnya yang dibuat 1 Februari jatuh tempo 15 Februari 2027.

### AC-022 — R-024: Transaksi tersimpan tidak bisa diubah
- Diketahui transaksi dua barang sudah disimpan.
- Ketika petugas mencoba mengubah jumlah atau harga salah satu barang.
- Maka sistem menolak perubahan dan hanya menawarkan pembatalan atau retur.

### AC-023 — R-025: Pembatalan transaksi yang sudah dibayar (dulu UAT-03)
- Diketahui transaksi Rp2.000.000 sudah dibayar Rp1.000.000 dan barangnya sudah keluar 5 unit.
- Ketika admin berhak membatalkannya dengan alasan "salah pelanggan".
- Maka transaksi berstatus batal dan tetap tersimpan, stok kembali 5 unit, dan pembayaran Rp1.000.000 dikoreksi dengan catatan pembalik tanpa menghapus catatan asal; pembatalan tanpa alasan ditolak.

### AC-024 — R-026: Retur berlaku setelah disetujui
- Diketahui transaksi menjual 5 unit SKU A dan stok gudang SKU A 20.
- Ketika retur 2 unit diajukan, lalu disetujui admin yang berhak.
- Maka stok tetap 20 sebelum disetujui, lalu menjadi 22 dengan satu mutasi berjenis retur pelanggan.

### AC-025 — R-078: Barang retur rusak tidak menambah stok
- Diketahui transaksi menjual 5 unit SKU A dan stok SKU A 20.
- Ketika retur 1 unit berkondisi rusak disetujui.
- Maka stok SKU A tetap 20 dan retur tercatat dengan kondisi rusak.

### AC-072 — R-078: Retur tidak melebihi jumlah terjual (dulu UAT-07)
- Diketahui transaksi menjual 5 unit SKU A.
- Ketika retur 2 unit layak disetujui, lalu diajukan retur 4 unit lagi.
- Maka retur pertama menambah stok 2 unit dan retur kedua ditolak karena melebihi sisa 3 unit.

### AC-026 — R-027: Transaksi ber-retur tidak bisa dibatalkan
- Diketahui transaksi sudah punya satu retur yang disetujui.
- Ketika admin mencoba membatalkan transaksi itu.
- Maka pembatalan ditolak dengan pesan bahwa transaksi sudah punya retur.

### AC-027 — R-028: Retur mengurangi tagihan
- Diketahui tagihan Rp1.000.000 sudah dibayar Rp900.000.
- Ketika retur senilai Rp300.000 disetujui.
- Maka sisa tagihan Rp0 dan pengembalian uang Rp200.000 tercatat.

### AC-028 — R-029: Kasir dengan keyboard
- Diketahui katalog memuat 3.535 SKU.
- Ketika kasir mencari barang, mengisi jumlah, memilih tunai Rp100.000 untuk total Rp85.000, dan menyimpan, semuanya tanpa tetikus.
- Maka hasil pencarian tampil kurang dari 500 ms, kembalian Rp15.000, dan struk 80 mm siap dicetak.

### AC-029 — R-030: Diskon melebihi batas (dulu UAT-09)
- Diketahui batas diskon kasir 5%.
- Ketika kasir memberi diskon 10%.
- Maka transaksi tidak bisa disimpan.

## Persediaan

### AC-030 — R-033: Master barang dengan atribut lengkap
- Diketahui petugas membuat produk induk dengan dua SKU berbeda diameter.
- Ketika petugas mengisi merek, kategori, ukuran, kelas, bahan, satuan "batang", kode barang, menandai satu SKU tidak tampil di website, lalu menambahkan SKU ketiga dengan kode barang yang sama dengan SKU kedua.
- Maka dua SKU pertama tersimpan dengan SKU unik, dan hanya satu yang tampil di katalog.
- Maka SKU ketiga dengan kode yang sama ditolak.

### AC-031 — R-034: Riwayat harga
- Diketahui harga jual SKU A Rp25.000.
- Ketika petugas berwenang mengubahnya menjadi Rp27.500 dengan alasan "harga supplier naik".
- Maka riwayat harga mencatat nama petugas, waktu, Rp25.000, Rp27.500, dan alasannya; petugas tanpa hak tidak melihat tombol ubah harga.

### AC-032 — R-035: Impor tanpa duplikasi (dulu BRD 6.3)
- Diketahui berkas Excel berisi 10 baris: 7 SKU lama dengan harga baru dan 3 SKU baru.
- Ketika berkas diunggah, dipratinjau, lalu dikonfirmasi, kemudian berkas yang sama diunggah ulang.
- Maka pratinjau menampilkan nilai lama dan baru untuk 7 SKU, impor menambah 3 SKU, dan impor ulang tidak menambah SKU apa pun.

### AC-033 — R-035: Baris rusak terlihat jelas (dulu BRD 6.3)
- Diketahui berkas Excel berisi 5 baris: satu harga berisi teks, satu SKU ganda, satu sel stok kosong.
- Ketika berkas diunggah.
- Maka pratinjau menandai 2 baris gagal dengan alasannya, sel stok kosong tidak mengubah stok menjadi 0, dan tidak ada data yang tersimpan sebelum dikonfirmasi.

### AC-034 — R-036: Migrasi awal products.xlsx
- Diketahui products.xlsx dengan 3.535 baris.
- Ketika migrasi awal dijalankan.
- Maka 39 SKU berharga Rp1 dan 134 baris varian kembar berstatus nonaktif, 17 item jasa tidak diimpor, dan tidak ada SKU yang berstok 1.000 dari berkas.

### AC-035 — R-037: Stok per lokasi
- Diketahui lokasi toko dan gudang sudah terdaftar.
- Ketika SKU A dicatat 10 di toko dan 40 di gudang.
- Maka laporan stok SKU A menampilkan toko 10, gudang 40, total 50.

### AC-036 — R-038: Saldo sama dengan jumlah mutasi
- Diketahui SKU A di gudang berstok 0.
- Ketika dicatat barang datang 100, penjualan keluar 30, rusak 2, dan koreksi hitung fisik +1.
- Maka saldo 69, riwayat memuat empat mutasi berjenis berbeda yang berjumlah 69, dan mutasi tidak bisa diubah atau dihapus.

### AC-037 — R-039: Stok berkurang saat barang keluar
- Diketahui SKU A berstok 50.
- Ketika permintaan 10 unit masuk, penawaran 10 unit disetujui, transaksi disimpan, lalu surat jalan 10 unit diterbitkan.
- Maka stok tetap 50 sampai surat jalan diterbitkan, lalu menjadi 40.

### AC-038 — R-040: Stok terakhir dijual bersamaan (dulu UAT-02)
- Diketahui SKU A berstok 1.
- Ketika dua petugas mengeluarkan 1 unit SKU A pada saat bersamaan.
- Maka hanya satu yang berhasil, stok menjadi 0, dan pengeluaran lainnya ditolak tanpa meninggalkan dokumen atau pembayaran setengah jadi.

### AC-039 — R-041: Jumlah desimal dan jasa tanpa stok
- Diketahui SKU pipa bersatuan meter dan SKU jasa pemasangan.
- Ketika transaksi mencatat 12,75 meter pipa dan 1 jasa.
- Maka stok pipa berkurang 12,75 dan jasa tidak punya catatan stok; jumlah 12,755 ditolak.

### AC-040 — R-042: Opname menjadi mutasi koreksi
- Diketahui sistem mencatat SKU A di toko berstok 20.
- Ketika lembar hitung diekspor dan hasil hitung 18 diunggah.
- Maka stok menjadi 18 dan tercatat satu mutasi koreksi −2.

### AC-041 — R-043: Pemindahan dengan selisih (dulu UAT-05)
- Diketahui gudang berstok 50 untuk SKU A.
- Ketika gudang mengirim 10 unit ke toko dan toko menerima 9 unit.
- Maka stok gudang berkurang 10, stok toko bertambah 9, dan selisih 1 tercatat.

### AC-042 — R-044: Penyesuaian perlu persetujuan
- Diketahui staf gudang mengajukan penyesuaian −3 untuk SKU A berstok 20.
- Ketika pengajuan belum disetujui, lalu disetujui pemilik.
- Maka stok tetap 20 sebelum disetujui dan menjadi 17 sesudahnya.

### AC-043 — R-045: Pengingat stok minimum
- Diketahui SKU A di gudang berbatas minimum 10 dan SKU B tanpa batas minimum.
- Ketika stok keduanya turun menjadi 8.
- Maka hanya SKU A yang muncul di daftar stok hampir habis.

### AC-044 — R-046: Rumus harga
- Diketahui pricelist Rp100.000, diskon pabrik 10%, biaya pabrik 2%, ongkir Rp1.000, dan margin 20%.
- Ketika harga dihitung.
- Maka harga beli Rp92.800 dan harga jual Rp111.360.

### AC-045 — R-047: Penerimaan barang dari supplier
- Diketahui permintaan pembelian 100 unit SKU A ke satu supplier.
- Ketika gudang menerima 100 unit dan memilih perbarui harga beli.
- Maka stok gudang bertambah 100 dan harga beli SKU A berganti, tercatat di riwayat harga.

## Dokumen

### AC-046 — R-048: Invoice dari transaksi
- Diketahui transaksi dua barang dengan PPN 11% dan jatuh tempo 30 hari.
- Ketika petugas menerbitkan invoice dan mengunduh PDF.
- Maka PDF memuat kop, identitas usaha, rekening, pelanggan, dua barang, harga final, PPN, total, dan jatuh tempo yang sama dengan transaksi.

### AC-047 — R-049: Surat jalan dari transaksi
- Diketahui transaksi 10 unit SKU A untuk pelanggan dengan alamat kirim.
- Ketika petugas membuat surat jalan 10 unit dan mengunduh PDF-nya.
- Maka PDF memuat nomor transaksi, penerima, alamat, SKU A, dan jumlah 10.

### AC-048 — R-049: Surat jalan dari transaksi batal ditolak
- Diketahui transaksi berstatus batal.
- Ketika petugas membuat surat jalan untuk transaksi itu.
- Maka sistem menolak pembuatan surat jalan.

### AC-073 — R-079: Pengiriman bertahap (dulu BRD bagian 4)
- Diketahui transaksi 10 unit SKU A tanpa retur.
- Ketika dibuat surat jalan 6 unit, lalu 4 unit, lalu dicoba 1 unit lagi.
- Maka dua surat jalan PDF memuat barang dan jumlah yang dikirim, penerima, alamat, sopir atau ekspedisi, dan kolom tanda tangan; surat jalan ketiga ditolak.

### AC-049 — R-050: Nomor dokumen tidak ganda
- Diketahui invoice terakhir Januari 2027 bernomor INV-202701-0007.
- Ketika dua invoice dibuat bersamaan pada Januari, lalu satu pada Februari 2027.
- Maka nomornya INV-202701-0008, INV-202701-0009, dan INV-202702-0001, tanpa nomor ganda.

### AC-050 — R-051: Nota dan bukti pembayaran
- Diketahui transaksi tunai Rp500.000 sudah lunas.
- Ketika petugas mencetak nota dan bukti pembayaran.
- Maka nota memuat barang dan total Rp500.000, dan bukti pembayaran memuat tanggal, metode tunai, dan jumlah Rp500.000.

## Akun dan akses

### AC-051 — R-054: Satu domain, area internal perlu login
- Diketahui website berjalan di satu domain.
- Ketika pengunjung tanpa login membuka /admin.
- Maka pengunjung diarahkan ke halaman login, dan katalog publik membaca SKU yang sama dengan back office.

### AC-052 — R-055: Akun per orang
- Diketahui tiga karyawan punya akun sendiri.
- Ketika pemilik menonaktifkan satu akun dan mengatur ulang sandi akun lain.
- Maka akun nonaktif tidak bisa login, dan akun lain login hanya dengan sandi baru.

### AC-053 — R-056: Hanya pemilik mengatur akses
- Diketahui satu orang berperan admin / sales sekaligus gudang.
- Ketika orang itu membuka halaman pengaturan pengguna, lalu pemilik membukanya.
- Maka orang itu ditolak, pemilik bisa mengubah peran, dan orang itu bisa memakai menu kedua perannya.

### AC-054 — R-057: Data internal tidak bocor (dulu UAT-06)
- Diketahui pengguna berperan gudang sudah login.
- Ketika ia membuka URL laporan laba rugi atau halaman harga produk secara langsung.
- Maka akses ditolak, dan harga beli serta margin tidak muncul di respons halaman, API, maupun ekspor apa pun untuk peran itu atau pengunjung publik.

### AC-055 — R-058: Riwayat aktivitas
- Diketahui admin login lalu mengubah stok SKU A dari 20 menjadi 18 dengan alasan "rusak".
- Ketika pemilik membuka riwayat aktivitas.
- Maka tercatat dua entri: login admin, dan perubahan stok berisi nama admin, waktu, 20, 18, dan alasan "rusak".

## Laporan

### AC-056 — R-059: Ringkasan pemilik
- Diketahui hari ini ada tiga transaksi bertotal Rp3.000.000 dan dua permintaan website belum ditindaklanjuti.
- Ketika pemilik membuka ringkasan dari HP.
- Maka tampil penjualan hari ini Rp3.000.000, penjualan bulan ini, tiga transaksi terbaru, dua permintaan tertunda, stok hampir habis, produk terlaris, dan stok per lokasi.

### AC-057 — R-060: Unduh laporan Excel
- Diketahui ada transaksi dan pembayaran pada Januari 2027.
- Ketika laporan penjualan Januari 2027 diunduh.
- Maka berkas Excel memuat setiap transaksi Januari, dan totalnya sama dengan total di layar.

### AC-058 — R-061: Laba rugi manajemen
- Diketahui penjualan Rp11.100.000 termasuk PPN Rp1.100.000, HPP Rp7.000.000, dan biaya operasional Rp1.000.000.
- Ketika laporan laba rugi periode itu dibuka.
- Maka laba bersih manajemen Rp2.000.000.

### AC-059 — R-062: Mutasi kas otomatis
- Diketahui akun kas toko bersaldo Rp1.000.000.
- Ketika pembayaran tunai Rp500.000 dicatat, lalu Rp200.000 dipindah ke rekening bank.
- Maka saldo kas toko Rp1.300.000 dan saldo bank bertambah Rp200.000.

## Nonfungsional

### AC-075 — R-068: Pengunjung publik tidak menjangkau data internal
- Diketahui pengunjung belum login, dan SKU A punya harga beli Rp20.000, margin 25%, dan stok 120.
- Ketika pengunjung membuka /admin, memanggil URL aksi ubah harga, dan membuka halaman serta respons data katalog untuk SKU A.
- Maka /admin dan URL aksi mengarah ke login atau ditolak dengan status 401 atau 403, dan halaman serta respons katalog tidak memuat Rp20.000, 25%, angka 120, atau data pelanggan.

### AC-060 — R-065: Uji tampilan bersama pemilik (dulu QR-01)
- Diketahui prototipe katalog dibuka bersama pemilik dan satu karyawan.
- Ketika keduanya membaca tiga halaman produk di HP.
- Maka teks isi berukuran minimal 16 px, kontras teks minimal 4,5:1, foto tampil, dan tombol WhatsApp terlihat tanpa menggulir di ketiga halaman.

### AC-061 — R-066: Perangkat
- Diketahui website dibuka pada lebar 375 px, 768 px, dan 1366 px.
- Ketika alur cari barang sampai keranjang dijalankan di ketiga lebar, dan back office dibuka pada 1366 px.
- Maka tidak ada gulir mendatar di website, dan tabel back office terbaca penuh pada 1366 px.

### AC-062 — R-067: Kinerja katalog
- Diketahui katalog memuat 3.535 SKU.
- Ketika halaman katalog dibuka dengan profil jaringan 4G pada alat ukur peramban.
- Maka halaman termuat kurang dari 2,5 detik.

### AC-063 — R-081: Aksi internal diperiksa per peran di server
- Diketahui pengguna berperan gudang sudah login, dan tombol ubah harga tidak tampil baginya.
- Ketika ia mengirim permintaan ubah harga SKU A langsung ke server.
- Maka server menolak dengan status 403 dan harga SKU A tidak berubah.

### AC-064 — R-069: Pengiriman otomatis ditahan
- Diketahui formulir permintaan publik.
- Ketika satu alamat IP mengirim 11 permintaan dalam 1 menit, dan satu kiriman mengisi kolom honeypot.
- Maka kiriman ke-11 ditolak, kiriman berhoneypot tidak tersimpan, dan permintaan normal tetap tersimpan.

### AC-065 — R-070: Cadangan dan pemulihan
- Diketahui cadangan harian berjalan selama 31 hari.
- Ketika lokasi cadangan di luar server diperiksa dan cadangan terbaru dipulihkan ke server uji.
- Maka tersedia 30 cadangan terakhir, dan data hasil pemulihan sama dengan jumlah SKU dan transaksi asal.

### AC-066 — R-071: WITA dan rupiah bulat
- Diketahui server berzona waktu UTC.
- Ketika transaksi Rp12.500 dibuat pukul 23.30 UTC tanggal 31 Januari 2027.
- Maka transaksi tercatat 1 Februari 2027 pukul 07.30 WITA, bernomor Februari, dan nilai Rp12.500 tersimpan tanpa desimal.

### AC-067 — R-072: Uji otomatis dan prosedur
- Diketahui repo aplikasi.
- Ketika rangkaian uji dijalankan dan prosedur pemasangan diikuti oleh anggota tim lain.
- Maka uji AC-019, AC-020, AC-024, AC-036, AC-038, dan AC-041 lulus otomatis, dan aplikasi terpasang di server kosong hanya dengan langkah tertulis.

### AC-068 — R-073: Barcode scanner
- Diketahui pemindai USB yang bekerja seperti keyboard.
- Ketika kode SKU A dipindai di kolom pencarian transaksi.
- Maka SKU A yang cocok persis langsung masuk ke daftar barang.

### AC-074 — R-080: Keamanan akses
- Diketahui satu akun internal.
- Ketika login gagal 5 kali berturut-turut, situs dibuka lewat HTTP, dan berkas .php diunggah sebagai foto produk.
- Maka percobaan login berikutnya ditahan minimal 1 menit, HTTP dialihkan ke HTTPS, dan unggahan .php ditolak.
