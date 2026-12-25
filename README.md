# DTK-Prototype

> **THROWAWAY.** `index.html`, `css/`, dan `js/` adalah prototipe buangan. Kodenya tidak disalin ke produksi.

## Membuka prototipe

Klik dua kali `index.html` (Chrome atau Edge). Tidak perlu server atau instalasi.

Untuk HP di Wi-Fi yang sama, jalankan perintah ini lalu buka `http://<IP-laptop>:8000`. Selama berjalan, seluruh isi folder repo bisa dibaca siapa pun di jaringan itu.

```bash
uv run --no-project python -m http.server 8000
```

Tes aturan hitungan dan shell:

```bash
node --test "tests/pos/*.test.js"
```

### Login

Prototipe meminta login. Tanpa `js/config.local.js`, halaman login menampilkan akun contoh (AKN-1 Pemilik, AKN-2 Admin/Sales, AKN-3 Gudang, AKN-4 Admin dan Gudang). Sesi tersimpan di tab ini sampai Keluar atau tab ditutup.

Akun sendiri dibuat dari variabel lingkungan, lokal maupun CI:

- **Lokal:** salin `.env.example` ke `.env`, isi `DTK_AKUN` (`ID:sandi` dipisah koma) dan `DTK_DEMO_TOOLBAR`, lalu jalankan `uv run --no-project python tools/buat_config.py`.
- **CI / deploy:** isi variabel yang sama dari GitHub secrets, lalu jalankan skrip yang sama sebelum mengunggah situs. Variabel lingkungan menang atas `.env`.

Skrip menulis `js/config.local.js`, yang menggantikan akun contoh. `.env` dan `config.local.js` diabaikan git dan tidak boleh di-commit. `DTK_DEMO_TOOLBAR=false` menyembunyikan tombol Mode tim dan Reset data. Workflow deploy belum ada; menambahkannya ke `.github/workflows/` adalah tugas manusia.

Contoh langkah workflow:

```yaml
- run: python tools/buat_config.py
  env:
    DTK_AKUN: ${{ secrets.DTK_AKUN }}
    DTK_DEMO_TOOLBAR: "false"
```

**Peringatan.** Sandi di config ikut terkirim ke browser dan bisa dibaca siapa pun yang membuka prototipe. Bila prototipe dipublikasikan, pakai sandi khusus demo, bukan sandi asli.

Semua data contoh (merek, nama, telepon, harga) karangan. **Jangan isi data asli** pelanggan atau produk. Perubahan tersimpan di browser ini saja; tombol Reset data mengembalikan data contoh.

Data yang disimpan versi lama diganti data contoh hanya bila bentuk utamanya berubah; perubahan lain tidak terdeteksi. Bila ada yang terlihat salah atau data contoh baru tidak muncul, tekan Reset data.

## Dokumen

Repo tim untuk dokumen prototipe website dan POS DTK. Setiap kebutuhan harus terlacak ke bukti yang tingkatnya tertulis, punya kriteria penerimaan, dan menyebut pertanyaan terbukanya.

Tahap PVSAD saat ini: `01 PRD`.

Menjalankan tes:

```bash
uv run --no-project --with pytest --with openpyxl pytest tests -q
```

Menjalankan pemeriksa keterlacakan:

```bash
uv run --no-project python tools/check_trace.py docs
```

Memasang hook git (sekali per clone). Hook `pre-push` menolak push ke `main`:

```bash
git config core.hooksPath .githooks
```

Aturan untuk agen ada di `AGENTS.md`. Di GitHub Free repo privat, job CI `.github/workflows/pr.yml` hanya melapor; ia tidak bisa memblokir merge.
