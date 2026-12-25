# Metodologi: PVSAD Ringkas

**Usulan** (`decisions/0001-pvsad-ringkas.md`); persetujuan Nabila: Q-24. Sumber: riset 24 Des. Label: [T] Terukur, [D] Dokumen resmi, [O] Opini/inferensi. Q-xx = keputusan terbuka (`open-questions.md`).

GitHub Free tidak menegakkan branch protection, rulesets, CODEOWNERS, atau required reviewers di repo privat [D]. Tim tidak membayar layanan apa pun (Q-25, Q-31 terjawab 24 Des 2026), jadi penjaganya review silang, disiplin, hook `pre-push`, deny rule (diverifikasi di dokumentasi Claude Code 24 Des 2026), dan job CI; job gagal bila `tests/acceptance/` diubah tanpa label `acceptance`, tanpa bisa mencegah merge [O].

## Tahap dan gerbang

1. **Shaping**, 1–2 hari: PRD bernomor, satu betting table memilih modul sesuai appetite (Q-27) [D], 1–2 putaran prototipe 1–2 hari untuk risiko terbesar (`prototype-plan.md`) [O].
2. **G1 "Scope terkunci"**: tiap R punya kriteria penerimaan teruji; model data, batas modul, ADR sulit dibalik tertulis; kontrak skema di `main`. Tanda tangan Nabiel, Aditya; bukan agen [O].
3. **Build-test mengalir**: Kanban, per orang ≤1 kartu "in progress", tim ≤2 "in review" [D]. Kartu (irisan vertikal ≤1 hari) = branch = worktree = PR. Tes penerimaan ditulis dulu; fix loop agen ≤3–4 iterasi lalu manusia; sync mingguan 15 menit (retro 5 menit), catatan harian async, dua jendela review harian (Q-28) [O]. Scope dipotong, tenggat tidak diperpanjang [D].
4. **G2 "Go-live"**: tes penerimaan hijau, nol bug critical/high terbuka, backup/restore diuji, rollback ke tag sebelumnya dicoba, pemilik atau staf toko walkthrough di kasir bersama Aditya, lalu `v1.0.0` (`golive.md`) [O].

## Peran

Semua modul milik bersama Nabiel, Nabila, dan Aditya. **Review silang:** setiap PR, termasuk desain di `docs/superpowers/specs/` dan skema data, di-review minimal satu orang yang bukan penulisnya. Peran Aditya: Q-23.

| Orang | Fokus | Catatan review |
|---|---|---|
| Nabiel (lead) | Arsitek, G1, ADR; skema, auth, role, ledger stok | Wajib ikut review skema, uang, stok |
| Aditya (PM/dev) | Papan, scope, klien, koordinator G2; POS | Review silang alur POS |
| Nabila (junior) | Website, katalog; QA POS di staging; domain | Tak pernah reviewer tunggal uang/stok |

**G2 ditandatangani pihak DTK (pemilik atau staf kasir), bukan Nabila** (Q-30): dekat klien, tidak independen [O]. Nabiel dan Nabila berpasangan hanya untuk stok, uang, model data [T: meta-analisis, mayoritas mahasiswa; O: area].

## Artefak

- `AGENTS.md`: tulisan tangan, ≤60 baris; `CLAUDE.md` = `@AGENTS.md`
- `docs/prd.md` (registri R, append-only), `acceptance-criteria.md`, `open-questions.md`, `evidence/`
- `docs/specs/<modul>.md`: input agen, patokan reviewer; tugas hidup di papan
- `docs/decisions/`: MADR minimal, hanya keputusan sulit dibalik
- `tests/acceptance/`: boleh diubah agen sejak 26 Des 2026, lewat PR berlabel `acceptance` (job CI) dan review silang (tanpa CODEOWNERS, Q-25)
- `docs/golive.md`: G2, backup, rollback

[D: MADR, `@AGENTS.md`; T: file konteks tulisan manusia; O: susunan] Ganti nama repo ke `dtk-app`: Q-26.

## Definition of Done per PR

1. Kriteria R tercakup tes di `tests/acceptance/` yang sudah di-review silang [O].
2. CI hijau, bila Laravel (Q-32): `vendor/bin/pint --test`, `vendor/bin/phpstan analyse` (Larastan 3.x level 6; Laravel 13 belum diverifikasi), `vendor/bin/pest --parallel`, `composer audit` [D].
3. ≤400 baris non-generated, soft 200 [T: studi vendor; angka heuristik].
4. Reviewer AI read-only dijalankan lokal, tidak di CI (Q-31); temuan High diperbaiki atau dijawab; bukan review manusia [D].
5. Review silang manusia non-penulis, termasuk desain dan skema: blocking untuk Ask, ≤1 hari kerja untuk Show; pairing dihitung [O].
6. Deskripsi PR berisi output tes, screenshot UI, rollback migrasi teruji [O].
7. Spec atau PRD diperbarui di PR yang sama [O].
8. Di-merge ke `main`, branch dihapus [T, korelasional].

## Konvensi

Regex branch [D]:

```
^(feat|fix|hotfix|release|chore)/[a-z0-9]+([.-][a-z0-9]+)*$
```

| Aspek | Konvensi |
|---|---|
| Branch hidup lama | Hanya `main`, selalu deployable [T, korelasional] |
| Nama branch | `<type>/r-NNN-<slug>` (`r-NNN` bila terkait kebutuhan); ≤2 hari, target <1 [O]; docs `chore/` |
| Commit, judul PR | `type(scope): deskripsi huruf kecil`, ≤100 karakter, 11 tipe config-conventional [D]; scope: `core`, `pos`, `web`, `db`, `prd`, `adr`, `docs`, `tools`, `ci`; tipe, scope, trailer berbahasa Inggris, deskripsi boleh Indonesia [O] |
| Trailer | Body PR: `Refs: R-012` (wajib `feat`/`fix`, akan dicek CI), opsional `Decision: ADR-0003` [O]; breaking (data, URL, alur kasir): `!` atau `BREAKING CHANGE:` [D] |
| Merge | Squash saja, "default to PR title and description" (nama belum diverifikasi), auto-delete branch [D]; rebase harian [O] |
| Versi | SemVer `v0.y.z`, `v1.0.0` saat G2 [D]; dokumen tanpa versi [O] |
| Rilis | release-please, `release-type: php` (Q-32; kecocokan non-paket belum diverifikasi), atau tag manual (Q-29) [D]; produksi dari tag, staging dari `main` [O] |
| Hotfix | `fix/` dari `main`, PR Ask, tag patch; bila `main` rusak, `hotfix/vX.Y.Z` dari tag terakhir, cherry-pick ke `main` hari itu [O] |
| Belum selesai | `config('features.x')` default `false`; Pennant bila >1 flag (Q-32; Laravel 13 belum diverifikasi); hapus ≤2 minggu setelah rilis penuh [O] |
| Paralel | Satu penulis per direktori per waktu [O]; minggu pertama merge migrasi, model Eloquent, factory, nama route; satu PR skema sekaligus; `routes/web.php` dan lockfile serial (Q-32) [T: konflik antar-agen; O: aturannya] |
| Agen | 1 tugas = 1 worktree = 1 PR; ≤2 worktree per orang, satu agen per worktree [O, heuristik] |
| Prototipe | `prototype/` di repo ini, berlabel THROWAWAY; tidak disalin, ditulis ulang test-first [O] |

## Ship/Show/Ask

[O]

- **Ship ditiadakan**, termasuk docs: di Free, CI menangkap kesalahan sesudah masuk.
- **Show** (merge setelah CI hijau): CRUD berpola, penambahan tes di luar `tests/acceptance/`.
- **Ask** (tunggu approval): auth/permission; uang, stok, struk; migrasi pengubah/penghapus data; `tests/acceptance/`; `.github/workflows/`; `AGENTS.md`; dependensi baru; keraguan Nabila.

## Selisih dari laporan

[O]:

1. **Register `docs/evidence/`**: membedakan fakta dari usulan.
2. **`acceptance-criteria.md` dan `open-questions.md` terpisah** (laporan: inline, `prd.md` ≤3 halaman): agar `tools/check_trace.py` menolak kebutuhan tanpa bukti atau kriteria. Batas 3 halaman tidak dipakai.

Penyesuaian: scope `docs`, `tools`, `ci`; `r-NNN` opsional.
