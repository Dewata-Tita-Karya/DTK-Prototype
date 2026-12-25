# Desain prototipe POS v2 DTK

Status: draf, menunggu persetujuan Nabiel. Menggantikan tampilan dan navigasi `2026-12-24-prototipe-pos-design.md`; aturan hitungan, peran, persetujuan, dan data contoh di dokumen itu tetap berlaku kecuali disebut di sini.

## Maksud

Putaran pertama lolos merge (PR #1), tetapi review Nabiel menyebut tampilannya "AI slop": teks penjelasan berlebihan, tanpa ikon, sidebar ikut tergulir, tanpa login dan akun, Backlog bercampur di aplikasi. POS v2 membuat demo ke pemilik terasa seperti produk sungguhan, tetap prototipe buangan.

## Tujuan

- Login per peran dengan akun demo, kartu akun di navbar.
- Kerangka baru: sidebar gelap independen (rail ikon atau penuh), navbar di kolom kanan dengan tab, pencarian global `Ctrl K`, menu akun.
- Menu mengikuti alur kerja, bukan divisi.
- Teks dan tampilan mengikuti aturan anti-slop di bawah.
- Prioritas tablet landscape dan desktop; mobile prioritas rendah.
- Backlog keluar dari aplikasi menjadi dokumen stakeholder per divisi.

## Bukan tujuan

- Keamanan sungguhan. Login hanya simulasi; sandi khusus demo.
- Deploy. Keputusan publik/privat dan panduannya menyusul.
- Logo final. Warna sementara dari BRD sampai file logo ada.
- Mengubah aturan uang dan stok (`js/rules.js`, `js/ops.js`).

## Anti-tujuan

- Tampilan khas AI: gradien ungu/neon, glow, glassmorphism, teks bergradien, emoji di label, kartu besar berisi satu angka, titik status hias.
- Kalimat penjelasan di setiap layar, subjudul yang mengulang judul.
- Regresi logika yang sudah dites (49 tes harus tetap lolos).

## Batasan

- Statis HTML/CSS/JS klasik, dibuka klik dua kali (`file://`), tanpa build dan tanpa dependensi.
- Kredensial tidak pernah di-commit. Nabiel menyiapkan kredensial demo di GitHub secrets untuk deploy nanti.
- Data karangan. AGENTS.md berlaku penuh.
- Branch `chore/pos-v2`, satu PR, merge squash.

## Pendekatan

| Pilihan | Isi | Untung | Rugi |
|---|---|---|---|
| A | Kembangkan kode lama, ganti kerangka dan teks | Logika teruji utuh | Gaya ditambal per layar |
| B | Tulis ulang semua layar, simpan `rules.js` | Struktur bersih | Logika retur/batal/persetujuan dibangun ulang, risiko regresi |
| **C (dipilih)** | Seperti A, plus lapisan komponen kecil di `js/ui.js` | Logika utuh; anti-slop seragam dari satu sumber | Sedikit lebih banyak kerja dari A |

Dipilih Nabiel karena logika uang dan stok tetap utuh dan keluhan "slop" diperbaiki di sumbernya.

## Yang sudah diputuskan

### Login dan akun

- Layar login muncul sebelum aplikasi. Akun dibaca dari `js/config.local.js` (masuk `.gitignore`); repo hanya membawa `js/config.example.js` berisi satu akun contoh per peran: Pemilik, Admin/Sales, Gudang.
- Tanpa `config.local.js`, aplikasi memakai `config.example.js` dan menampilkan pita kecil "Akun contoh".
- Sesi disimpan di `sessionStorage`; Logout menghapusnya.
- Navbar menampilkan avatar inisial, nama, dan peran. Menu akun: nama, peran, "Keluar".
- Peran menentukan menu, hasil pencarian, dan data yang tampil, sama seperti aturan peran v1. Pemilih peran v1 dihapus.
- Keputusan builder (Claude): config hanya memetakan login ke akun (`id`, `sandi`); nama dan peran tetap di `state.akun` (LocalStorage), jadi layar Akun & peran tetap bisa mengubah peran dan Reset mengembalikannya ke data contoh. Akun dengan lebih dari satu peran memilih peran aktif dari menu akun; bawaan peran pertama.
- Keputusan builder (Claude): riwayat harga, mutasi, dan pengajuan mencatat nama orang yang login, bukan hanya peran. Ops menerima pelaku `{ nama, peran }` sebagai ganti string peran; aturan hitungan tidak berubah dan tes disesuaikan.
- Peringatan di README: bila prototipe dipublikasikan, sandi dari secrets ikut terkirim ke browser; pakai sandi khusus demo.

### Konfigurasi

`config.*.js` mengisi `window.DTK.config`:

```js
DTK.config = {
  akun: [{ id, sandi }], // id sama dengan state.akun
  demoToolbar: true,
};
```

`demoToolbar: false` menyembunyikan toolbar demo (pengganti "env").

### Kerangka

- **Sidebar** (kolom kiri, setinggi layar, berdiri sendiri, tidak ikut tergulir): navy, logo sementara kotak "DTK" di atas, tombol perkecil di bawah.
  - Penuh 256 px: kelompok alur kerja dan label. Rail 72 px: ikon saja, tooltip di kanan ikon, kelompok jadi garis pemisah.
  - Status rail/penuh disimpan di LocalStorage.
  - Scrollbar tipis: `scrollbar-width: thin`, track transparan, tanpa panah, tanpa latar putih; `::-webkit-scrollbar` untuk Chrome/Edge.
  - Item aktif memakai `aria-current="page"`; ikon rail punya `aria-label`.
- **Kolom kanan**: navbar 56 px (tab sub-halaman, tombol cari yang terlihat, kartu akun), isi halaman di bawahnya.
- **Toolbar demo** melayang di bawah tengah: Mode tim, Reset data. Tersembunyi bila `demoToolbar: false`.

### Lebar layar

| Lebar | Sidebar | Catatan |
|---|---|---|
| ≥ 1280 px | Penuh (bawaan) | Desktop |
| 1024–1279 px | Rail (bawaan), bisa dibuka penuh | Tablet landscape besar |
| 768–1023 px | Rail; dibuka sebagai overlay dengan latar gelap, tutup dengan Esc, ketuk latar, atau setelah pindah halaman | Tablet |
| < 768 px | Overlay; tabel boleh digulir horizontal | Prioritas rendah, cukup tidak rusak |

Target utama desain: tablet landscape 840–1199 px.

### Menu (alur kerja)

| Kelompok | Item | Tab di navbar | Peran |
|---|---|---|---|
| — | Ringkasan | — | Pemilik, Admin |
| Jual | Penjualan | Permintaan · Penawaran · Transaksi · Kasir | Pemilik, Admin |
| Jual | Pelanggan | — | Pemilik, Admin |
| Kirim | Pengiriman | Surat jalan | semua |
| Tagih | Tagihan | Invoice · Pembayaran | Pemilik, Admin |
| Stok | Persediaan | Produk · Stok · Mutasi | semua (Gudang tanpa harga) |
| Kelola | Persetujuan | — | Pemilik, Admin |
| Kelola | Akun & peran | — | Pemilik |

Item yang tidak boleh dipakai peran itu disembunyikan, bukan dinonaktifkan; kelompok kosong ikut disembunyikan. Layar Backlog dihapus.

### Pencarian global

- `Ctrl K` / `Cmd K` membuka dan menutup; tombol cari di navbar untuk tablet sentuh.
- Kosong: menampilkan item yang baru dibuka.
- Mencari nomor dokumen (PNW, TRX, INV, SJ, PMB), nama pelanggan, nama atau SKU produk, dan nama halaman.
- Hasil dikelompokkan per jenis, hasil teratas di atas; navigasi panah, Enter, Esc.
- Hasil disaring dengan aturan peran yang sama dengan menu.

### Panel detail

- Satu panel geser dari kanan untuk setiap jenis catatan: penawaran, transaksi, invoice, surat jalan, pembayaran, pelanggan, produk (keputusan Nabiel).
- Isi: kepala dokumen, baris, dan riwayat terkait (pembayaran, retur, surat jalan, persetujuan, riwayat harga), plus semua aksi yang boleh untuk peran itu.
- Dibuka dari klik baris tabel atau hasil pencarian. Alamat memakai hash (`#transaksi/TRX-202612-0003`) agar tombol Kembali dan tautan langsung jalan.
- Desktop dan tablet landscape: panel di samping daftar, daftar tetap terlihat. Di bawah 1024 px: panel menutup layar, tombol Tutup di atas. Esc menutup.
- Tabel tetap maksimal 2 aksi per baris; aksi lain ada di panel.

### Komponen (`js/ui.js`)

Semua layar memakai komponen yang sama: ikon, tombol, tabel, pill status, form dalam `<dialog>`, toast, status kosong.

- Ikon: satu set SVG garis 24×24, stroke 2, didefinisikan sekali sebagai `<symbol>`. Ikon selalu berlabel kecuali di rail.
- Tabel: header tetap saat digulir; angka dan uang rata kanan dengan `font-variant-numeric: tabular-nums`; maksimal 2 aksi per baris; halaman per 50 baris.
- Tinggi baris: 48 px di tablet (`pointer: coarse`), 40 px di desktop.
- Target sentuh minimal 44 px.

### Warna

Sementara dari BRD v0.1 sampai logo ada: navy `#0f2a47`, teal `#2a7a8c` (perkiraan, sampel BRD buram), latar zebra `#eaf1f9`, latar halaman `#f4f7fb`. Warna disimpan sebagai variabel CSS agar mudah diganti.

### Teks

- Judul halaman satu kata benda. Tanpa subjudul penjelasan. Kalimat bantuan hanya di status kosong dan pesan galat.
- Tombol memakai kata kerja dasar 1–4 kata: Simpan, Batal, Kirim, Setujui, Tolak, Cetak, Tambah. Konfirmasi menyebut aksinya ("Batalkan transaksi"), bukan "Ya".
- Sapaan "Anda" atau kalimat perintah tanpa kata ganti. Huruf kapital hanya di awal label.
- Satu istilah untuk satu hal, mengikuti `docs/` (surat jalan, penawaran, sisa tagihan).
- Format: `Rp 10.000` dengan spasi (format bawaan `Intl` `id-ID`, keputusan Nabiel); desimal koma ("12,5 m"); jam "14.30 WITA".

### Gerak

Hanya umpan balik, 100–500 ms: sidebar 200 ms, dialog 200 ms, toast. Hormati `prefers-reduced-motion`.

### Mode tim

Tetap seperti v1 (chip R/Q), sakelarnya pindah ke toolbar demo.

### Dokumen stakeholder

- Backlog v1 dipindah ke `docs/stakeholder/aturan-terbuka.md`, dikelompokkan per divisi, lalu dirender ke PDF di folder yang sama.
- Divisi disimpulkan dari BRD v0.1 dan formulir pemilik (`docs/evidence/`), bukan dari prompt. Divisi masa depan diberi label "Simpulan" dengan disclaimer bahwa itu inferensi, beserta rujukan `E-xxx`.
- Setiap butir memakai ID Q/R yang sudah ada.

### Landasan

| Aturan | Sumber |
|---|---|
| Tanpa teks penjelasan, kalimat pendek | Kompendium markah X `01-agen-ai-workflow.md` (@tpozbl, ASD-STE100); laporan riset bagian copy (NN/g) |
| Tanpa gaya khas AI | Kompendium `04-ui-ux-desain-anti-slop.md` (@realAlita); laporan riset (Anthropic "distributional convergence") |
| Padat untuk pemakai harian | Kompendium `04` (@ttywisp, @colmtuite); laporan riset (NN/g rail untuk aplikasi harian) |
| Gerak seperlunya | Kompendium `04` (@cinnamo0ns_); laporan riset (NN/g 100–500 ms) |
| Bahasa UX Indonesia | Kompendium `01` (@orepras); laporan riset bagian Indonesia (sebagian Inferensi) |
| Lebar sidebar, lebar layar, tabel, target sentuh | Laporan riset `reports/UX POS tablet dan desktop.md` (Carbon, Fluent, Atlassian, WCAG 2.2, Android window size classes) |

Kompendium menyebut bahan UI di markah tipis (9 entri, kebanyakan opini); aturan tampilan berlevel Usulan.

### Perubahan dokumen

- `README.md`: cara login, `config.local.js`, peringatan sandi demo.
- `.gitignore`: `js/config.local.js`.
- `docs/prototype-plan.md`: catat putaran POS v2.
- `AGENTS.md`: tidak berubah.

## Diserahkan ke builder

- Tata letak tiap layar dalam kerangka baru, selama mengikuti komponen dan aturan teks.
- Pilihan ikon persis dalam set garis.
- Cara pencocokan pencarian (awalan atau fuzzy sederhana).
- Pembagian berkas komponen dan layar.
- Isi dokumen stakeholder, selama divisi disimpulkan dari BRD dan formulir dengan label "Simpulan".
