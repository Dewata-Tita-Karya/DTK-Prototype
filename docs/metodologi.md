# Metodologi: PVSAD Ringkas

Status: **Usulan** (`proposed`, lihat `decisions/0001-pvsad-ringkas.md`). Persetujuan Nabila atas PVSAD belum ada (Q-24). Sumber: laporan riset "PVSAD ringkas tim tiga orang" (24 Des 2026).

Label: [Terukur] = studi atau survei; [Dokumen resmi] = spesifikasi atau dokumentasi vendor; [Opini/inferensi] = pendapat praktisi atau kesimpulan penulis. (Q-xx) = bergantung pada keputusan tim yang belum diambil, lihat `open-questions.md`.

**Mengapa ada hook lokal dan cek CI.** Di GitHub Free, repo privat organisasi tidak menegakkan branch protection, rulesets, CODEOWNERS, atau required reviewers [Dokumen resmi]. Selama tim tidak memakai GitHub Team (Q-25; harganya belum diverifikasi), penjaganya hanya hook `pre-push`, deny rule Claude Code, job CI yang gagal bila `tests/acceptance/` diubah, dan disiplin [Opini/inferensi]. CI hanya menampilkan status dan tidak bisa mencegah merge. Sintaks deny rule belum diverifikasi.

## Tahap dan gerbang

1. **Shaping**, 1–2 hari: PRD bernomor, satu kali betting table untuk memilih modul dalam appetite (Q-27), 1–2 putaran prototipe berdurasi 1–2 hari untuk risiko terbesar. Lihat `prototype-plan.md`. [Dokumen resmi: appetite Shape Up; Opini/inferensi: jumlah putaran]
2. **G1 "Scope terkunci"** (gabungan LCO dan LCA): setiap R punya kriteria penerimaan yang bisa dites; model data, batas modul, dan ADR yang sulit dibalik sudah ditulis; kontrak skema sudah di-merge ke `main`. Ditandatangani Nabiel dan Aditya; agen tidak boleh menyetujui. [Opini/inferensi]
3. **Build-test mengalir**: papan Kanban, ≤1 kartu "in progress" per orang dan ≤2 "in review" untuk tim. Satu kartu = satu irisan vertikal ≤1 hari = satu branch = satu worktree = satu PR. Tes penerimaan ditulis lebih dulu. Fix loop agen paling banyak 3–4 iterasi, lalu ke manusia. Sync mingguan 15 menit (retro 5 menit di akhirnya), catatan harian async, dua jendela review per hari (Q-28). Appetite tetap: scope dipotong, tenggat tidak diperpanjang. [Dokumen resmi: WIP dan appetite; Terukur: batas iterasi (benchmark); Opini/inferensi: angka lainnya]
4. **G2 "Go-live"** (pengganti IOC): tes penerimaan hijau, tidak ada bug critical/high terbuka, backup/restore sudah diuji sekali, rollback ke tag sebelumnya sudah dicoba, pemilik DTK atau staf toko sudah walkthrough di kasir bersama Aditya, lalu tag `v1.0.0`. Checklist di `golive.md`. [Opini/inferensi]

## Peran

Satu topi per orang; tidak ada yang memeriksa karyanya sendiri. **Tes penerimaan ditulis orang yang bukan pemilik modul.** [Opini/inferensi] Peran pasti Aditya belum dikonfirmasi (Q-23).

| Orang | Topi utama | Modul | Menulis tes penerimaan untuk | Reviewer akhir untuk |
|---|---|---|---|---|
| Nabiel (lead) | Arsitek, penanggung jawab G1, ADR, skema | Core: skema, auth, role, ledger stok | Website | PR core, PR uang/stok POS, PR Ask Nabila |
| Aditya (PM/dev) | Papan, potong scope, kontak klien, koordinator G2 | POS | Core | PR website, PR Ask Nabiel |
| Nabila (junior) | Developer website; QA eksploratori POS di staging; narasumber domain | Website dan katalog | POS (disetujui Nabiel) | PR copy/layout (review belajar); tidak pernah satu-satunya reviewer kode uang/stok |

**Tanda tangan G2 datang dari pihak DTK (pemilik atau staf yang memakai kasir), bukan Nabila sendiri** (Q-30), karena Nabila dekat dengan pihak klien sehingga persetujuannya tidak independen. [Opini/inferensi]

Nabiel dan Nabila berpasangan hanya untuk logika stok, uang, dan model data. [Terukur: meta-analisis pair programming, mayoritas mahasiswa; Opini/inferensi: pilihan area]

## Artefak

| Artefak | Isi |
|---|---|
| `AGENTS.md` | Ditulis tangan, ≤60 baris: perintah, konvensi, peta kepemilikan, path terlarang, aturan domain. `CLAUDE.md` = `@AGENTS.md` |
| `docs/prd.md` | Registri R, append-only |
| `docs/acceptance-criteria.md`, `docs/open-questions.md`, `docs/evidence/` | Lihat "Selisih dari laporan" |
| `docs/specs/<modul>.md` | Spec gaya wawancara: input tugas agen dan patokan reviewer; tugas hidup di papan |
| `docs/decisions/NNNN-*.md` | ADR MADR minimal, hanya keputusan yang sulit dibalik |
| `tests/acceptance/` | Milik manusia; dijaga deny rule, job CI, dan CODEOWNERS bila Team (Q-25) |
| `docs/golive.md` | Checklist G2, backup, rollback |

[Dokumen resmi: MADR, `@AGENTS.md`; Terukur: file konteks tulisan manusia; Opini/inferensi: susunan dan batas baris] Nama repo menjadi `dtk-app` masih diputuskan (Q-26).

## Definition of Done per PR

1. Kriteria penerimaan R tercakup tes di `tests/acceptance/` yang tidak diubah agen. [Terukur: tes dalam loop; Opini/inferensi: larangan ubah]
2. CI hijau: `vendor/bin/pint --test`, `vendor/bin/phpstan analyse` (Larastan 3.x, mulai level 6; kompatibilitas Laravel 13 belum diverifikasi), `vendor/bin/pest --parallel`, `composer audit`. Berlaku bila Laravel dipakai (Q-32). [Dokumen resmi]
3. ≤400 baris non-generated (soft 200). [Terukur: studi vendor; angkanya heuristik]
4. Reviewer AI read-only sudah jalan (di CI atau lokal, Q-31); temuan High diperbaiki atau dijawab. Ini bukan review manusia. [Dokumen resmi]
5. Manusia non-penulis sudah review: blocking untuk Ask, ≤1 hari kerja untuk Show. Pairing dihitung review. [Opini/inferensi]
6. Bukti di deskripsi PR: output tes, screenshot untuk UI, rollback migrasi yang sudah diuji. [Opini/inferensi]
7. Spec atau PRD diperbarui di PR yang sama. [Opini/inferensi]
8. Sudah di-merge ke `main` dan branch dihapus. [Terukur: branch pendek, korelasional]

## Konvensi

Regex nama branch [Dokumen resmi: huruf kecil, Conventional Branch]:

```
^(feat|fix|hotfix|release|chore)/[a-z0-9]+([.-][a-z0-9]+)*$
```

| Aspek | Konvensi | Label |
|---|---|---|
| Branch hidup lama | `main` saja, selalu deployable; tanpa `develop`, `staging`, `production` | [Terukur], korelasional |
| Nama branch | `<type>/r-NNN-<slug>` (tanpa `r-NNN` bila tidak terkait kebutuhan), sesuai regex; contoh `feat/r-012-scan-sku`; target <1 hari, maksimal 2 hari; dokumentasi `chore/...` | [Terukur] umur pendek; [Opini/inferensi] angka |
| Commit dan judul PR | `type(scope): deskripsi huruf kecil`, ≤100 karakter; 11 tipe config-conventional; scope = modul atau area (`core`, `pos`, `web`, `db`, `prd`, `adr`, `docs`, `tools`, `ci`); tipe, scope, kunci trailer berbahasa Inggris, deskripsi boleh Indonesia | [Dokumen resmi] |
| Trailer | Body PR diakhiri `Refs: R-012` (wajib untuk `feat`/`fix`, dicek CI); opsional `Decision: ADR-0003`; breaking (ubah data, URL, atau alur kasir) ditandai `!` atau `BREAKING CHANGE:` | [Dokumen resmi]; kunci `Refs:` [Opini/inferensi] |
| Merge | Squash saja, "default to PR title" (nama pengaturan belum diverifikasi), auto-delete head branch, rebase ke `main` tiap hari | [Dokumen resmi] |
| Versi | `v0.y.z` selama build, `v1.0.0` saat G2; dokumen tidak diberi versi | [Dokumen resmi] SemVer |
| Tag dan rilis | release-please (`release-type: php`, kecocokan untuk aplikasi non-paket belum diverifikasi) atau tag manual (Q-29); produksi dari tag, staging dari `main` | [Dokumen resmi] |
| Hotfix | `fix/r-NNN-slug` dari `main`, PR Ask, tag patch; bila `main` rusak, `hotfix/vX.Y.Z` dari tag terakhir lalu cherry-pick ke `main` hari itu | [Opini/inferensi] |
| Kerja belum selesai | `config('features.x')` default `false`; Pennant hanya bila >1 flag (kompatibilitas Laravel 13 belum diverifikasi); flag dihapus ≤2 minggu setelah rilis penuh | [Opini/inferensi] |
| Paralel | Kepemilikan per direktori; migrasi, model, factory, nama route di-merge di minggu pertama; lalu satu PR skema pada satu waktu; `routes/web.php` dan lockfile diserialkan | [Terukur] konflik antar-agen; [Opini/inferensi] aturannya |
| Agen | 1 tugas = 1 worktree = 1 PR; ≤2 worktree per orang; tidak pernah dua agen di satu worktree | [Opini/inferensi], heuristik |
| Prototipe | Repo terpisah `dtk-sandbox` (Q-26); kode tidak disalin, ditulis ulang test-first | [Opini/inferensi] |

## Ship/Show/Ask

Model [Opini/inferensi]; pembagian di bawah juga [Opini/inferensi].

- **Ship ditiadakan.** Tidak ada push langsung ke `main`, termasuk untuk docs: di Free, CI baru menangkap kesalahan sesudah masuk.
- **Show** (merge setelah CI hijau, review ≤1 hari kerja): CRUD berpola dan penambahan tes. Penambahan di `tests/acceptance/` termasuk Ask.
- **Ask** (tunggu approval): auth/permission; uang, stok, struk; migrasi yang mengubah atau menghapus data; `tests/acceptance/`; `.github/workflows/`; `AGENTS.md`; dependensi baru; apa pun yang Nabila ragukan.

## Selisih dari laporan

Proyek ini menambah dua hal, karena aturannya empirifikasi mutlak: setiap kebutuhan harus terlacak ke bukti yang tingkatnya tertulis. [Opini/inferensi]

1. **Register bukti `docs/evidence/`** (`sources.md`, `facts.md`). Laporan tidak punya register. Tanpa register, fakta, keterangan, dan usulan tidak bisa dibedakan atau dicek ulang.
2. **`acceptance-criteria.md` dan `open-questions.md` sebagai berkas terpisah**, diperiksa `tools/check_trace.py`. Laporan menaruh kriteria inline di `prd.md` (≤3 halaman). Berkas terpisah membuat skrip bisa menolak kebutuhan tanpa kriteria atau bukti, dan memaksa kebutuhan `Rilis 1` berdasar `Simpulan` atau `Usulan` menunjuk pertanyaan terbuka. Akibatnya batas ≤3 halaman untuk `prd.md` tidak dipakai.

Penyesuaian kecil: scope commit ditambah `docs`, `tools`, `ci` untuk repo dokumen ini, dan `r-NNN` boleh dihilangkan pada branch yang tidak terkait kebutuhan.
