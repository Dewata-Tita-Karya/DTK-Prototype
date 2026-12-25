"""Periksa keterlacakan dan kredensial di docs/. Pakai: python tools/check_trace.py docs

Di CI: python tools/check_trace.py --pr (membaca PR_TITLE, PR_BODY, PR_BRANCH).
"""
import os
import re
import sys
from pathlib import Path

LEVELS = ["Langsung", "Keterangan", "Sekunder", "Simpulan", "Usulan"]  # terkuat dulu
KINDS = {"DTK", "Tim", "Acuan", "Metode"}
OWNERS = {"Nabiel", "Nabila", "Aditya"}
ASKED = OWNERS | {"Pemilik"}
RELEASES = {"Rilis 1", "Lanjutan", "Di luar"}
STATUSES = {"Terbuka", "Terjawab"}
# berkas: (awalan ID, jumlah kolom)
TABLES = {
    "evidence/sources.md": ("S", 6),
    "evidence/facts.md": ("E", 4),
    "prd.md": ("R", 6),
    "open-questions.md": ("Q", 6),
}
AC_FILE = "acceptance-criteria.md"
AC_HEADING = re.compile(r"### (AC-\d+) — (R-\d+): \S.*")
BRANCH = re.compile(r"^(feat|fix|hotfix|release|chore)/[a-z0-9]+([.-][a-z0-9]+)*$")
REFS = re.compile(r"^(?i:refs):\s*(R-\d{3}(\s*,\s*R-\d{3})*)\s*$")
NEEDS_REFS = re.compile(r"^(feat|fix)(\([^)]*\))?!?:")
SECRET = re.compile(r"(?i)(password|kata sandi|sandi)\s*[:=]")


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8-sig").replace("\r\n", "\n")


def table_cells(text: str):
    for line in text.split("\n"):
        line = line.strip()
        if line.startswith("|"):
            cells = [c.strip() for c in re.split(r"(?<!\\)\|", line)[1:]]
            if cells and not cells[-1]:
                cells.pop()
            yield cells


def parse_rows(text: str, prefix: str) -> list[list[str]]:
    return [c for c in table_cells(text) if c and re.fullmatch(rf"{prefix}-\d+", c[0])]


def check(docs: Path) -> list[str]:
    errors: list[str] = []
    texts, tables = {}, {}

    for name in [*TABLES, AC_FILE]:
        if (docs / name).is_file():
            texts[name] = read(docs / name)
        else:
            errors.append(f"berkas tidak ada: {name}")
            texts[name] = ""

    for name, (prefix, width) in TABLES.items():
        rows = tables[prefix] = {}
        # baris yang mirip ID tetapi salah tulis tidak boleh hilang diam-diam
        for cells in table_cells(texts[name]):
            first = cells[0] if cells else ""
            if re.match(rf"(?i)\W*{prefix}\W*\d", first) and not re.fullmatch(rf"{prefix}-\d+", first):
                errors.append(f"ID tidak sah di {Path(name).name}: {first}")
        for cells in parse_rows(texts[name], prefix):
            key = cells[0]
            if key in rows:
                errors.append(f"{key} ganda di {Path(name).name}")
            elif len(cells) != width:
                errors.append(f"{key} jumlah kolom {len(cells)}, seharusnya {width}")
            rows[key] = (cells + [""] * width)[:width]
    sources, facts, reqs, questions = (tables[p] for p in "SERQ")

    def refs(owner: str, cell: str, known) -> list[str]:
        if not cell:
            return []
        if not re.fullmatch(r"[A-Z]+-\d+(\s*,\s*[A-Z]+-\d+)*", cell):
            errors.append(f"{owner} rujukan tidak sah: {cell}")
            return []
        ids = re.findall(r"[A-Z]+-\d+", cell)
        errors.extend(f"{owner} merujuk {i} yang tidak ada" for i in ids if i not in known)
        return [i for i in ids if i in known]

    def one_of(owner: str, label: str, value: str, allowed) -> None:
        if value not in allowed:
            errors.append(f"{owner} {label}: {value}")

    for key, row in sources.items():
        one_of(key, "jenis tidak sah", row[2], KINDS)

    strength = {}  # E-xxx -> indeks di LEVELS setelah batas Acuan
    for key, (_, fact, source, level) in facts.items():
        one_of(key, "tingkat tidak sah", level, LEVELS)
        match = re.match(r"S-\d+\b", source)
        if not match:
            errors.append(f"{key} sumber tidak diawali ID sumber: {source}")
        elif match[0] not in sources:
            errors.append(f"{key} merujuk {match[0]} yang tidak ada")
        if level in LEVELS:
            capped = match and match[0] in sources and sources[match[0]][2] == "Acuan"
            strength[key] = LEVELS.index("Usulan" if capped else level)

    ac_covered, ac_seen = set(), set()
    blocks = re.split(r"(?m)^(?=#{1,6} )", texts[AC_FILE])
    for block in blocks:
        heading = block.split("\n", 1)[0].rstrip()
        if not re.match(r"(?i)#+\s*AC\W*\d", heading):
            continue
        match = AC_HEADING.fullmatch(heading)
        if not match:
            errors.append(f"judul kriteria tidak sah: {heading}")
            continue
        ac, req = match[1], match[2]
        if ac in ac_seen:
            errors.append(f"{ac} ganda di {AC_FILE}")
        ac_seen.add(ac)
        if req in reqs:
            ac_covered.add(req)
        else:
            errors.append(f"{ac} merujuk {req} yang tidak ada")
        for word in ("Diketahui", "Ketika", "Maka"):
            if not re.search(rf"(?m)^\W*{word}\b", block):
                errors.append(f"{ac} tidak punya baris {word}")

    for key, (_, _, evidence, basis, release, asked) in reqs.items():
        one_of(key, "rilis tidak sah", release, RELEASES)
        cited = refs(key, evidence, facts)
        open_questions = [q for q in refs(key, asked, questions) if questions[q][5] == "Terbuka"]
        if not evidence:
            errors.append(f"{key} tidak punya bukti")
        errors.extend(f"{key} merujuk {e} yang sudah digantikan"
                      for e in cited if facts[e][1].startswith("Digantikan oleh "))
        levels = [strength[e] for e in cited if e in strength]
        if levels:
            expected = LEVELS[min(levels)]
            if basis != expected:
                errors.append(f"{key} Dasar seharusnya {expected}")
            if expected in ("Simpulan", "Usulan") and release == "Rilis 1" and not open_questions:
                errors.append(f"{key} berdasar {expected} tanpa pertanyaan terbuka")
        if release != "Di luar" and key not in ac_covered:
            errors.append(f"{key} tidak punya kriteria penerimaan")

    for key, (_, _, asked, owner, blocked, status) in questions.items():
        one_of(key, "pihak yang ditanya tidak dikenal", asked, ASKED)
        one_of(key, "penanggung jawab tidak dikenal", owner, OWNERS)
        one_of(key, "status tidak sah", status, STATUSES)
        refs(key, blocked, reqs)

    for path in sorted(docs.rglob("*.md")):
        relative = path.relative_to(docs)
        if relative.parts[0] != "01-requirements" and SECRET.search(read(path)):
            errors.append(f"kemungkinan kredensial di {relative.as_posix()}")

    return errors


def check_pr(title: str, body: str, branch: str, prd_text: str) -> list[str]:
    """Judul PR diperiksa action-semantic-pull-request; di sini branch dan trailer Refs."""
    errors = [] if BRANCH.fullmatch(branch) else [f"nama branch tidak sah: {branch}"]
    known = {row[0] for row in parse_rows(prd_text, "R")}
    refs = []
    for line in body.replace("\r\n", "\n").split("\n"):
        line = line.strip()
        if not line.lower().startswith("refs:"):
            continue
        match = REFS.fullmatch(line)
        if match:
            refs += re.findall(r"R-\d{3}", match[1])
        else:
            errors.append(f"trailer Refs tidak sah: {line}")
    if NEEDS_REFS.match(title) and not refs:
        errors.append("feat/fix wajib Refs: R-NNN")
    errors.extend(f"Refs merujuk {r} yang tidak ada" for r in refs if r not in known)
    return errors


def main(argv: list[str]) -> int:
    if argv == ["--pr"]:
        prd = read(Path(__file__).resolve().parents[1] / "docs" / "prd.md")
        env = lambda name: os.environ.get(name, "")
        errors = check_pr(env("PR_TITLE"), env("PR_BODY"), env("PR_BRANCH"), prd)
        print("\n".join(errors) or "OK: PR sesuai konvensi")
        return 1 if errors else 0
    if len(argv) != 1 or not Path(argv[0]).is_dir():
        print("pakai: python tools/check_trace.py <folder docs> | --pr")
        return 2
    docs = Path(argv[0])
    errors = check(docs)
    if errors:
        print("\n".join(errors))
        return 1
    count = lambda name, prefix: len(parse_rows(read(docs / name), prefix))
    criteria = sum(bool(AC_HEADING.fullmatch(l.rstrip())) for l in read(docs / AC_FILE).split("\n"))
    print(f"OK: {count('prd.md', 'R')} kebutuhan, {criteria} kriteria, {count('evidence/facts.md', 'E')} bukti")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(errors="replace")  # konsol Windows cp1252
    sys.exit(main(sys.argv[1:]))
