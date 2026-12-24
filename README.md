# DTK-Prototype

Repo tim untuk dokumen prototipe website dan POS DTK. Setiap kebutuhan harus terlacak ke bukti yang tingkatnya tertulis, punya kriteria penerimaan, dan menyebut pertanyaan terbukanya.

Tahap PVSAD saat ini: `01 PRD`.

Menjalankan tes:

```bash
uv run --no-project --with pytest pytest tests -q
```

Menjalankan pemeriksa keterlacakan:

```bash
uv run --no-project python tools/check_trace.py docs
```
