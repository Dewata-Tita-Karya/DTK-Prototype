# DTK-Prototype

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
