# Indeks dokumen

## Berkas

| Berkas | Fungsi |
|---|---|
| [prd.md](prd.md) | Registri kebutuhan (R) dengan bukti, dasar, rilis, dan pertanyaan |
| [acceptance-criteria.md](acceptance-criteria.md) | Kriteria penerimaan (AC) per kebutuhan |
| [open-questions.md](open-questions.md) | Pertanyaan terbuka (Q), penanggung jawab, dan non-tujuan |
| [owner-questions.md](owner-questions.md) | Ronde pertanyaan untuk pemilik |
| [prototype-plan.md](prototype-plan.md) | Asumsi berisiko dan rencana putaran prototipe |
| [metodologi.md](metodologi.md) | PVSAD Ringkas: tahap, gerbang, peran, konvensi (Usulan) |
| [decisions/0001-pvsad-ringkas.md](decisions/0001-pvsad-ringkas.md) | ADR pemilihan metodologi |
| [evidence/sources.md](evidence/sources.md) | Daftar sumber (S) |
| [evidence/facts.md](evidence/facts.md) | Fakta (E) dengan sumber dan tingkat |
| [evidence/data-produk.md](evidence/data-produk.md) | Profil data produk |
| [01-requirements/](01-requirements/) | Arsip BRD v0.1 dan PRD v0.9. Tidak diubah; kebutuhan yang berlaku ada di `prd.md` |

## Status gerbang (24 Desember 2026)

Angka di bawah dihitung dari berkas di folder ini. Perbarui bila berkas berubah.

### Daftar periksa LCO

LCO adalah gerbang tahap 01 PVSAD penuh. Di PVSAD Ringkas ia bukan gerbang tersendiri (ADR-0001); daftar ini hanya cek kelengkapan dokumen menuju G1.

`uv run --no-project python tools/check_trace.py docs` lolos: 81 kebutuhan, 75 kriteria, 156 bukti.

| Butir | Status | Dasar |
|---|---|---|
| Setiap kebutuhan punya kriteria uji | Lolos | 72 R `Rilis 1` dan `Lanjutan` punya AC, tanpa kecuali; 9 R `Di luar` tidak memerlukannya |
| Non-tujuan tertulis | Lolos | Bagian Non-tujuan di `open-questions.md` dan 9 R `Di luar` di `prd.md`. Pemeriksa tidak memeriksa butir ini; diperiksa langsung |
| Setiap pertanyaan terbuka punya penanggung jawab | Lolos | 38 Q terbuka: Nabila 25, Nabiel 13 |

Lolos di sini berarti dokumennya lengkap, bukan bahwa isinya sudah disetujui.

### G1 "Scope terkunci": belum lolos

| Syarat | Status |
|---|---|
| Tiap R punya kriteria penerimaan teruji | Kriteria sudah tertulis; `tests/acceptance/` belum ada |
| Model data dan batas modul tertulis | Belum ada (baru ada tabel kepemilikan modul di `AGENTS.md`) |
| ADR yang sulit dibalik tertulis | Belum lengkap: ADR-0001 masih `proposed`; keputusan stack belum diambil (Q-32) |
| Kontrak skema di `main` | Belum ada |
| Tanda tangan Nabiel dan Aditya | Belum |

Scope juga belum pasti: 48 dari 54 R `Rilis 1` masih merujuk pertanyaan `Terbuka` (21 pertanyaan berbeda). Belum ada satu pun dari 38 Q yang `Terjawab`.

### G2 "Go-live": belum dimulai

Belum ada aplikasi, `tests/acceptance/`, maupun `golive.md`.

## Kekuatan bukti Rilis 1

Disalin dari `prd.md`.

| Dasar | Jumlah R Rilis 1 |
|---|---|
| Langsung | 24 |
| Keterangan | 1 |
| Sekunder | 11 |
| Simpulan | 0 |
| Usulan | 18 |
| Total | 54 |

Dasar = bukti terkuat; klausa mekanisme dalam baris bisa bersandar pada bukti lebih lemah yang ikut dirujuk.
