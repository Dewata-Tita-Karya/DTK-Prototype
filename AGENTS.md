# AGENTS.md

Repo dokumen prototipe website dan POS DTK. Metodologi: `docs/metodologi.md` (PVSAD Ringkas, status Usulan). Belum ada kode produksi; `index.html`, `css/`, `js/` di root adalah prototipe buangan (THROWAWAY).

## Tahap

PVSAD `01 PRD` (Shaping), menuju gerbang G1 "Scope terkunci". G1 dan G2 ditandatangani manusia, bukan agen.

## Perintah

```bash
uv run --no-project --with pytest --with openpyxl pytest tests -q
uv run --no-project python tools/check_trace.py docs
node --test "tests/pos/*.test.js"
```

Ketiganya wajib lolos sebelum commit (`tests/pos` setelah ada).

## Konvensi

- Branch: `<type>/r-NNN-<slug>` (`r-NNN` bila terkait kebutuhan), dokumen pakai `chore/`. Regex:
  `^(feat|fix|hotfix|release|chore)/[a-z0-9]+([.-][a-z0-9]+)*$`
- Commit dan judul PR: Conventional Commits `type(scope): deskripsi`, 11 tipe config-conventional (dicek CI). Deskripsi huruf kecil dan ≤100 karakter adalah konvensi, tidak dicek CI. Scope: `core`, `pos`, `web`, `db`, `prd`, `adr`, `docs`, `tools`, `ci`.
- Body PR: trailer `Refs: R-012` wajib untuk `feat`/`fix`; R harus ada di `docs/prd.md`. Breaking: `!` atau `BREAKING CHANGE:`.
- Merge: squash saja, branch dihapus. Satu tugas = satu worktree = satu PR.
- Ukuran PR: soft 200, hard 400 baris non-generated.
- Ship/Show/Ask: Ship ditiadakan. Ask untuk auth, uang, stok, struk, migrasi data, `tests/acceptance/`, `.github/workflows/`, `AGENTS.md`, dependensi baru.

## Kepemilikan modul

Semua modul milik bersama Nabiel, Nabila, dan Aditya. Setiap PR di-review silang oleh minimal satu orang yang bukan penulisnya, termasuk desain (`docs/superpowers/specs/`) dan skema data.

Tanpa biaya tambahan: GitHub Free, tanpa layanan berbayar, tanpa reviewer AI di CI (Q-25, Q-31).

## Dilarang untuk agen

Agen boleh mengubah `tests/acceptance/**` dan `.github/workflows/**` serta memasang label `acceptance` (keputusan Nabiel, 26 Des 2026). Perubahan itu tetap Ask dan di-review silang. Yang tetap dilarang:

- Mengubah `docs/01-requirements/**`.
- Push ke `main`. Jangan push sama sekali tanpa izin manusia.
- Memasukkan `.xlsx`, `lampiran/`, isi chat, angka upah, nilai penawaran vendor, alamat demo POS, atau kredensial. Rujuk lewat ID sumber.

Penjaga: deny rule di `.claude/settings.json` (Claude Code), hook `.githooks/pre-push`, dan job CI `.github/workflows/pr.yml`. Deny rule Bash bisa dilewati, misalnya `git -C . push` atau `sh -c "git push"`, jadi hook pre-push adalah penjaga yang sebenarnya. Hook juga dilewati `git push --no-verify`, jadi hook hanya menjaga bersama deny rule Claude Code dan disiplin tim. Di GitHub Free repo privat, CI hanya melapor dan tidak bisa memblokir merge.

## Aturan bukti

- Kebutuhan baru di `docs/prd.md` wajib merujuk fakta `E-xxx` di `docs/evidence/facts.md`, dan pertanyaan `Q-xx` bila R itu `Rilis 1` dan dasarnya `Simpulan` atau `Usulan`.
- Tingkat bukti yang sah: `Langsung` > `Keterangan` > `Sekunder` > `Simpulan` > `Usulan`. Fakta dari sumber `Acuan` paling tinggi `Usulan`.
- Rujukan ditulis sebagai daftar ID dipisah koma, tanpa rentang. Registri R append-only.
- Markdown berbahasa Indonesia, UTF-8 tanpa BOM.
