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

Semua data contoh (merek, nama, telepon, harga) karangan. **Jangan isi data asli** pelanggan atau produk. Perubahan tersimpan di browser ini saja; tombol Reset mengembalikan data contoh.

Data yang disimpan versi lama diganti data contoh hanya bila bentuk utamanya berubah; perubahan lain tidak terdeteksi. Bila ada yang terlihat salah atau data contoh baru tidak muncul, tekan Reset.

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
