---
status: proposed
date: 2026-12-24
decision-makers: Nabiel, Aditya
---

# Memakai PVSAD Ringkas sebagai metodologi tim

Status tetap `proposed` sampai ditandatangani Nabiel dan Aditya. Persetujuan Nabila juga masih terbuka (Q-24).

## Context and Problem Statement

Tim tiga orang paruh waktu, memakai agen AI, membangun website dan POS DTK. PVSAD versi penuh memakai enam tahap dengan gerbang keluar per tahap dan sampai 3 putaran prototipe. Proses apa yang cukup ringan, tetapi masih punya pemeriksaan independen oleh manusia?

## Considered Options

* PVSAD penuh
* PVSAD Ringkas
* Scrum

## Decision Outcome

Chosen option: "PVSAD Ringkas" (usulan), because opsi ini mempertahankan gerbang keras sebelum agen membangun dan tes penerimaan milik manusia, dengan beban gerbang yang lebih kecil. Aturannya ada di `../metodologi.md`.

PVSAD penuh tidak dipilih karena tiga gerbang LCO, LCA, dan IOC sebagai upacara terpisah tidak punya dasar bukti untuk tiga orang [Opini/inferensi]. Scrum tidak dipilih karena upacara sprint menambah koordinasi, dan tidak ditemukan studi yang membandingkannya untuk tim sekecil ini [Opini/inferensi].

### Consequences

* Good, because hanya akan ada dua gerbang manusia (G1 "Scope terkunci", G2 "Go-live") dan satu sync mingguan.
* Good, because kepemilikan modul dan kontrak skema akan mengurangi konflik antar-agen [Terukur untuk konfliknya; Opini/inferensi untuk obatnya].
* Bad, because PVSAD Ringkas belum divalidasi sebagai metode utuh; hanya sebagian praktiknya yang punya bukti.
* Bad, because tanpa GitHub Team (Q-25), branch protection, rulesets, CODEOWNERS, dan required reviewers tidak akan ditegakkan di repo privat [Dokumen resmi]; aturan akan bergantung pada hook lokal, deny rule, job CI, dan disiplin.
* Bad, because register bukti dan berkas kriteria serta pertanyaan yang terpisah akan menambah pekerjaan dokumen dibanding laporan riset.
* Neutral, because Q-25 dan Q-31 terjawab 24 Des 2026 (tetap GitHub Free, tanpa biaya tambahan); keputusan turunan lain masih terbuka: Q-26, Q-27, Q-28, Q-29, Q-30, Q-31, Q-32.
