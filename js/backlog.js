var DTK = window.DTK = window.DTK || {};

// Ringkasan docs/open-questions.md; "bawaan" = usulan yang dipakai prototipe.
DTK.BACKLOG = [
  { q: 'Q-13', bagian: 'Pemilik', ringkas: 'Siapa boleh mengubah harga, stok, transaksi, dan pembayaran, serta melihat biaya dan margin?', bawaan: 'Batal dan retur disetujui Pemilik atau Admin; rusak/hilang dan koreksi stok disetujui Pemilik; Gudang tidak melihat harga dan pelanggan.' },
  { q: 'Q-38', bagian: 'Pemilik', ringkas: 'Apakah setiap aksi internal diperiksa per peran di server?', bawaan: 'Belum ada server; prototipe hanya menyembunyikan menu dan tombol.' },
  { q: 'Q-13', bagian: 'Pemilik', ringkas: 'Perlukah menonaktifkan akun dan mengatur ulang sandi (R-055)?', bawaan: 'Belum dibuat; prototipe tidak punya login.' },
  { q: 'R-081', bagian: 'Pemilik', ringkas: 'Catatan: pemeriksaan peran di server tidak bisa ditunjukkan prototipe statis.', bawaan: 'Dikerjakan di sistem produksi.' },
  { q: 'Q-08', bagian: 'Operasional', ringkas: 'Format, penomoran, dan waktu terbit penawaran, invoice, nota, dan surat jalan?', bawaan: 'KODE-TAHUNBULAN-URUTAN, urut per bulan per kode: PNW, TRX, INV, SJ, PMB.' },
  { q: 'Q-09', bagian: 'Operasional', ringkas: 'Bolehkah penawaran yang lewat masa berlaku disetujui atau dijadikan transaksi?', bawaan: 'Masih bisa; masa berlaku belum ditegakkan.' },
  { q: 'Q-07', bagian: 'Keuangan', ringkas: 'Rumus harga, margin, diskon, ongkir, pembulatan, dan status PKP serta pajak?', bawaan: 'PPN 0/11/12% per dokumen, bawaan 0%; dibulatkan ke rupiah terdekat.' },
  { q: 'Q-09', bagian: 'Keuangan', ringkas: 'Aturan DP, termin, tempo, retur, pengembalian dana, pembatalan, dan penyetujunya?', bawaan: 'Jatuh tempo 30 hari, penawaran berlaku 7 hari; kelebihan bayar karena retur jadi pengembalian uang.' },
  { q: 'Q-12', bagian: 'Keuangan', ringkas: 'Apa alamat usaha, kontak, dan rekening pembayaran yang dicantumkan di dokumen?', bawaan: 'Alamat, telepon, dan rekening di invoice/nota adalah placeholder karangan.' },
  { q: 'Q-08', bagian: 'Keuangan', ringkas: 'Seperti apa bukti pembayaran (R-051)?', bawaan: 'Belum dibuat; pembayaran hanya tercatat di daftar.' },
  { q: 'Q-06', bagian: 'Gudang', ringkas: 'Apakah perlu pengingat stok hampir habis, untuk produk mana, dan berapa batas minimumnya?', bawaan: 'Ringkasan menandai stok 10 atau kurang per lokasi, sama untuk semua barang berstok.' },
  { q: 'Q-05', bagian: 'Gudang', ringkas: 'Kapan stok berkurang, dan apakah pengiriman sebagian diperbolehkan?', bawaan: 'Stok berkurang saat barang keluar (surat jalan atau serah terima di toko); boleh bertahap.' },
  { q: 'Q-33', bagian: 'Gudang', ringkas: 'Bolehkah jumlah berdesimal untuk meter atau roll, dan berapa angka di belakang koma?', bawaan: 'Meter dua desimal; satuan lain bilangan bulat.' },
  { q: 'R-043', bagian: 'Gudang', ringkas: 'Catatan: pindah lokasi dua langkah (kirim, lalu terima dengan jumlah aktual dan selisih).', bawaan: 'Prototipe memindahkan dalam satu langkah.' },
  { q: 'Q-05', bagian: 'Gudang', ringkas: 'Apakah pengajuan yang menunggu persetujuan menahan stok?', bawaan: 'Tidak; stok baru berubah setelah disetujui.' },
  { q: 'Q-05', bagian: 'Gudang', ringkas: 'Barang diretur setelah dikirim: bolehkah dikirim ulang sebagai pengganti?', bawaan: 'Tidak bisa; jumlah retur mengurangi sisa kirim (R-079).' },
];
