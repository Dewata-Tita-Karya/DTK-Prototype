# Aturan yang masih terbuka

Untuk pemilik dan pihak DTK. Dokumen ini menggantikan halaman Backlog di prototipe POS.

> **Disclaimer.** Pembagian divisi di bawah adalah inferensi tim dari formulir pemilik dan BRD v0.1, bukan struktur resmi DTK. Pemilik memperkirakan 2–5 pengguna internal (E-007), jadi satu orang bisa memegang beberapa divisi.

Setiap butir menyebut pertanyaan (Q) atau kebutuhan (R) di `docs/open-questions.md` dan `docs/prd.md`. Kolom "Dipakai prototipe" adalah usulan sementara, bukan keputusan.

## Divisi

| Divisi | Dasar | Tingkat |
|---|---|---|
| Pemilik | Pengisi formulir adalah pemilik / pimpinan (E-003); hanya pemilik yang mengatur akses (E-049). | Langsung |
| Admin / Sales | Admin kantor dan sales disebut sebagai calon pengguna (E-045); sales butuh rincian sebelum memberi harga (E-013). | Simpulan |
| Keuangan | Bagian keuangan disebut sebagai calon pengguna (E-045); semua pembayaran perlu dicatat (E-026). | Simpulan |
| Gudang | Staf gudang disebut sebagai calon pengguna (E-045); setiap gudang punya catatan stok sendiri (E-019). | Simpulan |

## Pemilik

| Rujukan | Pertanyaan | Dipakai prototipe |
|---|---|---|
| Q-13 | Siapa boleh mengubah harga, stok, transaksi, dan pembayaran, serta melihat biaya dan margin? | Batal dan retur disetujui Pemilik atau Admin. Rusak/hilang dan koreksi stok disetujui Pemilik. Gudang tidak melihat harga dan pelanggan. |
| Q-38 | Apakah setiap aksi internal diperiksa per peran di server? | Belum ada server. Prototipe hanya menyembunyikan menu dan tombol. |
| R-055 | Perlukah menonaktifkan akun dan mengatur ulang sandi? | Belum dibuat. Prototipe memakai login contoh dengan sandi demo. |
| R-081 | Pemeriksaan peran di server. | Tidak bisa ditunjukkan prototipe statis; dikerjakan di sistem produksi. |

## Admin / Sales

| Rujukan | Pertanyaan | Dipakai prototipe |
|---|---|---|
| Q-08 | Format, penomoran, dan waktu terbit penawaran, invoice, nota, dan surat jalan? | KODE-TAHUNBULAN-URUTAN, urut per bulan per kode: PNW, TRX, INV, SJ, PMB. |
| Q-09 | Bolehkah penawaran yang lewat masa berlaku disetujui atau dijadikan transaksi? | Masih bisa; masa berlaku belum ditegakkan. |

## Keuangan

| Rujukan | Pertanyaan | Dipakai prototipe |
|---|---|---|
| Q-07 | Rumus harga, margin, diskon, ongkir, pembulatan, dan status PKP serta pajak? | PPN 0/11/12% per dokumen, bawaan 0%, dibulatkan ke rupiah terdekat. |
| Q-09 | Aturan DP, termin, tempo, retur, pengembalian dana, pembatalan, dan penyetujunya? | Jatuh tempo 30 hari, penawaran berlaku 7 hari. Kelebihan bayar karena retur jadi pengembalian uang. |
| Q-12 | Alamat usaha, kontak, dan rekening yang dicantumkan di dokumen? | Alamat, telepon, dan rekening di invoice dan nota adalah placeholder karangan. |
| Q-08 | Seperti apa bukti pembayaran (R-051)? | Belum dibuat; pembayaran hanya tercatat di daftar. |

## Gudang

| Rujukan | Pertanyaan | Dipakai prototipe |
|---|---|---|
| Q-06 | Perlukah pengingat stok hampir habis, untuk produk mana, dan berapa batasnya? | Ringkasan menandai stok 10 atau kurang per lokasi, sama untuk semua barang berstok. |
| Q-05 | Kapan stok berkurang, dan bolehkah pengiriman sebagian? | Stok berkurang saat barang keluar (surat jalan atau serah terima di toko); boleh bertahap. |
| Q-05 | Apakah pengajuan yang menunggu persetujuan menahan stok? | Tidak; stok berubah setelah disetujui. |
| Q-05 | Barang diretur setelah dikirim: bolehkah dikirim ulang sebagai pengganti? | Tidak; jumlah retur mengurangi sisa kirim (R-079). |
| Q-33 | Bolehkah jumlah berdesimal untuk meter atau roll, dan berapa angka di belakang koma? | Meter dua desimal; satuan lain bilangan bulat. |
| R-043 | Pindah lokasi dua langkah: kirim, lalu terima dengan jumlah aktual dan selisih. | Prototipe memindahkan dalam satu langkah. |
