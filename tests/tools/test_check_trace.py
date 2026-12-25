import pytest
from check_trace import check, check_pr, main

FILES = {
    "evidence/sources.md": """# Sumber

| ID | Sumber | Jenis | Tanggal | Lokasi | SHA-256 |
|---|---|---|---|---|---|
| S-01 | Formulir | DTK | 2026-12-01 | lokal | - |
| S-02 | Demo | Acuan | 2026-12-02 | lokal | - |
""",
    "evidence/facts.md": """# Fakta

| ID | Fakta | Sumber | Tingkat |
|---|---|---|---|
| E-001 | Pesanan lewat WhatsApp | S-01 F14 | Langsung |
""",
    "prd.md": """# PRD

| ID | Kebutuhan | Bukti | Dasar | Rilis | Pertanyaan |
|---|---|---|---|---|---|
| R-001 | Pesan WhatsApp | E-001 | Langsung | Rilis 1 |  |
""",
    "acceptance-criteria.md": """# Kriteria penerimaan

### AC-001 — R-001: Pesan terkirim

Diketahui pelanggan punya keranjang
Ketika menekan tombol pesan
Maka WhatsApp terbuka
""",
    "open-questions.md": """# Pertanyaan terbuka

| ID | Pertanyaan | Ditanyakan ke | Penanggung jawab | Memblokir | Status |
|---|---|---|---|---|---|
| Q-01 | Nomor mana? | Pemilik | Nabila | R-001 | Terbuka |
""",
}


@pytest.fixture
def docs_dir(tmp_path):
    for name, text in FILES.items():
        path = tmp_path / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
    return tmp_path


def edit(docs, name, old, new):
    path = docs / name
    text = path.read_text(encoding="utf-8")
    assert old in text
    path.write_text(text.replace(old, new), encoding="utf-8")


def test_valid_docs_pass(docs_dir):
    assert check(docs_dir) == []


def test_requirement_without_ac_fails(docs_dir):
    edit(docs_dir, "acceptance-criteria.md", "### AC-001 — R-001: Pesan terkirim", "")
    assert "R-001 tidak punya kriteria penerimaan" in check(docs_dir)


def test_out_of_scope_needs_no_ac(docs_dir):
    edit(docs_dir, "prd.md", "Rilis 1", "Di luar")
    edit(docs_dir, "acceptance-criteria.md", "### AC-001 — R-001: Pesan terkirim", "")
    assert check(docs_dir) == []


def test_ac_unknown_requirement_fails(docs_dir):
    edit(docs_dir, "acceptance-criteria.md", "# Kriteria penerimaan",
         "# Kriteria penerimaan\n\n### AC-002 — R-009: Hantu")
    assert "AC-002 merujuk R-009 yang tidak ada" in check(docs_dir)


def test_unknown_evidence_fails(docs_dir):
    edit(docs_dir, "prd.md", "| E-001 |", "| E-999 |")
    assert "R-001 merujuk E-999 yang tidak ada" in check(docs_dir)


def test_requirement_without_evidence_fails(docs_dir):
    edit(docs_dir, "prd.md", "| E-001 |", "|  |")
    assert "R-001 tidak punya bukti" in check(docs_dir)


def test_dasar_must_match_strongest(docs_dir):
    edit(docs_dir, "prd.md", "| Langsung |", "| Usulan |")
    assert "R-001 Dasar seharusnya Langsung" in check(docs_dir)


def test_reference_source_caps_at_usulan(docs_dir):
    edit(docs_dir, "evidence/facts.md", "S-01 F14", "S-02 BR-04")
    assert "R-001 Dasar seharusnya Usulan" in check(docs_dir)


def weaken(docs_dir):
    edit(docs_dir, "evidence/facts.md", "| Langsung |", "| Usulan |")
    edit(docs_dir, "prd.md", "| Langsung |", "| Usulan |")


def test_weak_release1_needs_open_question(docs_dir):
    weaken(docs_dir)
    assert "R-001 berdasar Usulan tanpa pertanyaan terbuka" in check(docs_dir)
    edit(docs_dir, "prd.md", "| Rilis 1 |  |", "| Rilis 1 | Q-01 |")
    assert check(docs_dir) == []


def test_answered_question_does_not_cover_weak_requirement(docs_dir):
    weaken(docs_dir)
    edit(docs_dir, "prd.md", "| Rilis 1 |  |", "| Rilis 1 | Q-01 |")
    edit(docs_dir, "open-questions.md", "Terbuka |", "Terjawab |")
    assert "R-001 berdasar Usulan tanpa pertanyaan terbuka" in check(docs_dir)


def test_invalid_level_fails(docs_dir):
    edit(docs_dir, "evidence/facts.md", "| Langsung |", "| Pasti |")
    assert "E-001 tingkat tidak sah: Pasti" in check(docs_dir)


def test_unknown_source_fails(docs_dir):
    edit(docs_dir, "evidence/facts.md", "S-01 F14", "S-09")
    assert "E-001 merujuk S-09 yang tidak ada" in check(docs_dir)


def test_question_needs_owner(docs_dir):
    edit(docs_dir, "open-questions.md", "Nabila", "Budi")
    assert "Q-01 penanggung jawab tidak dikenal: Budi" in check(docs_dir)


def test_question_blocks_unknown_requirement(docs_dir):
    edit(docs_dir, "open-questions.md", "| R-001 |", "| R-007 |")
    assert "Q-01 merujuk R-007 yang tidak ada" in check(docs_dir)


def test_duplicate_id_fails(docs_dir):
    row = "| E-001 | Pesanan lewat WhatsApp | S-01 F14 | Langsung |\n"
    edit(docs_dir, "evidence/facts.md", row, row * 2)
    assert "E-001 ganda di facts.md" in check(docs_dir)


def test_superseded_fact_cannot_be_cited(docs_dir):
    edit(docs_dir, "evidence/facts.md", "Pesanan lewat", "Digantikan oleh E-002. Pesanan lewat")
    assert "R-001 merujuk E-001 yang sudah digantikan" in check(docs_dir)


def test_malformed_reference_fails(docs_dir):
    edit(docs_dir, "prd.md", "| E-001 |", "| E-001 s.d. E-003 |")
    assert "R-001 rujukan tidak sah: E-001 s.d. E-003" in check(docs_dir)


def test_escaped_pipe_in_cell(docs_dir):
    edit(docs_dir, "prd.md", "Pesan WhatsApp", r"A \| B — C")
    assert check(docs_dir) == []


def test_bom_and_crlf_are_read(docs_dir):
    path = docs_dir / "prd.md"
    text = "\ufeff" + FILES["prd.md"].replace("\n", "\r\n")
    path.write_bytes(text.encode("utf-8"))
    assert check(docs_dir) == []


def test_secret_pattern_fails(docs_dir):
    edit(docs_dir, "prd.md", "# PRD", "# PRD\n\npassword: rahasia")
    assert "kemungkinan kredensial di prd.md" in check(docs_dir)


def test_main_exit_codes(docs_dir, capsys):
    assert main([str(docs_dir)]) == 0
    assert "OK: 1 kebutuhan, 1 kriteria, 1 bukti" in capsys.readouterr().out
    edit(docs_dir, "prd.md", "| E-001 |", "| E-999 |")
    assert main([str(docs_dir)]) == 1
    assert "R-001 merujuk E-999 yang tidak ada" in capsys.readouterr().out


def test_weak_simpulan_needs_open_question(docs_dir):
    edit(docs_dir, "evidence/facts.md", "| Langsung |", "| Simpulan |")
    edit(docs_dir, "prd.md", "| Langsung |", "| Simpulan |")
    assert "R-001 berdasar Simpulan tanpa pertanyaan terbuka" in check(docs_dir)
    edit(docs_dir, "prd.md", "| Rilis 1 |  |", "| Rilis 1 | Q-01 |")
    assert check(docs_dir) == []


@pytest.mark.parametrize("name, old, new, error", [
    ("prd.md", "| R-001 |", "| r-001 |", "ID tidak sah di prd.md: r-001"),
    ("acceptance-criteria.md", "AC-001 — R-001", "AC-001 - r-001",
     "judul kriteria tidak sah: ### AC-001 - r-001: Pesan terkirim"),
    ("evidence/facts.md", " Langsung |", "", "E-001 jumlah kolom 3, seharusnya 4"),
    ("evidence/sources.md", "| DTK |", "| Vendor |", "S-01 jenis tidak sah: Vendor"),
    ("prd.md", "Rilis 1", "Rilis 2", "R-001 rilis tidak sah: Rilis 2"),
    ("open-questions.md", "| Terbuka |", "| Tunda |", "Q-01 status tidak sah: Tunda"),
    ("open-questions.md", "| Pemilik |", "| Vendor |", "Q-01 pihak yang ditanya tidak dikenal: Vendor"),
    ("evidence/facts.md", "S-01 F14", "F14", "E-001 sumber tidak diawali ID sumber: F14"),
    ("acceptance-criteria.md", "Diketahui", "", "AC-001 tidak punya baris Diketahui"),
    ("acceptance-criteria.md", "Ketika", "", "AC-001 tidak punya baris Ketika"),
    ("acceptance-criteria.md", "Maka", "", "AC-001 tidak punya baris Maka"),
])
def test_guard_errors(docs_dir, name, old, new, error):
    edit(docs_dir, name, old, new)
    assert error in check(docs_dir)


def test_missing_file_fails(docs_dir):
    (docs_dir / "prd.md").unlink()
    assert "berkas tidak ada: prd.md" in check(docs_dir)


def test_duplicate_ac_fails(docs_dir):
    path = docs_dir / "acceptance-criteria.md"
    block = FILES["acceptance-criteria.md"].split("\n", 2)[2]
    path.write_text(FILES["acceptance-criteria.md"] + "\n" + block, encoding="utf-8")
    assert "AC-001 ganda di acceptance-criteria.md" in check(docs_dir)


def test_usage_exit_code():
    assert main([]) == 2


PRD = """| ID | Kebutuhan | Bukti | Dasar | Rilis | Pertanyaan |
|---|---|---|---|---|---|
| R-003 | Struk | E-001 | Langsung | Rilis 1 |  |
| R-012 | Keranjang ke WhatsApp | E-001 | Langsung | Rilis 1 |  |
"""
T, B, BR = "feat(web): keranjang ke whatsapp", "Refs: R-012", "feat/r-012-keranjang-wa"


def test_pr_ok(): assert check_pr("feat(web): keranjang ke whatsapp", "...\n\nRefs: R-012", "feat/r-012-keranjang-wa", PRD) == []
def test_branch_pattern(): assert "nama branch tidak sah: Feat/R-012" in check_pr(T, B, "Feat/R-012", PRD)
def test_feat_needs_refs(): assert "feat/fix wajib Refs: R-NNN" in check_pr("fix(pos): struk", "tanpa trailer", "fix/r-003-struk", PRD)
def test_refs_must_exist(): assert "Refs merujuk R-999 yang tidak ada" in check_pr(T, "Refs: R-999", BR, PRD)
def test_docs_needs_no_refs(): assert check_pr("docs(prd): rapikan", "", "chore/rapikan-prd", PRD) == []


@pytest.mark.parametrize("title", ["feat!: hapus kolom", "fix(pos)!: struk", "feat: x"])
def test_breaking_feat_needs_refs(title):
    assert "feat/fix wajib Refs: R-NNN" in check_pr(title, "", BR, PRD)


def test_multiple_refs_and_crlf():
    assert check_pr(T, "isi\r\nRefs: R-003, R-012\r\n", BR, PRD) == []


def test_lowercase_refs_is_checked():
    assert "Refs merujuk R-999 yang tidak ada" in check_pr(T, "refs: R-999", BR, PRD)


def test_malformed_refs_fails():
    assert "trailer Refs tidak sah: Refs: R-12" in check_pr("docs: x", "Refs: R-12", "chore/x", PRD)


def test_main_pr_reads_env(monkeypatch, capsys):
    monkeypatch.setenv("PR_TITLE", "fix(pos): struk")
    monkeypatch.setenv("PR_BODY", "")
    monkeypatch.setenv("PR_BRANCH", "fix/struk")
    assert main(["--pr"]) == 1
    assert "feat/fix wajib Refs: R-NNN" in capsys.readouterr().out
    monkeypatch.setenv("PR_BODY", "Refs: R-003")
    assert main(["--pr"]) == 0
