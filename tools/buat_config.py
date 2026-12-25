"""Tulis js/config.local.js dari .env lokal atau variabel lingkungan (GitHub secrets di CI).

Pakai: python tools/buat_config.py
Variabel lingkungan menang atas .env, jadi CI cukup mengisi env dari secrets.
Sandi tetap terkirim ke browser: pakai sandi khusus demo.
"""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KUNCI = ("DTK_AKUN", "DTK_DEMO_TOOLBAR")


def baca_env(path: Path) -> dict:
    hasil = {}
    if not path.exists():
        return hasil
    for baris in path.read_text(encoding="utf-8").splitlines():
        baris = baris.strip()
        if not baris or baris.startswith("#") or "=" not in baris:
            continue
        k, v = baris.split("=", 1)
        hasil[k.strip()] = v.strip().strip('"').strip("'")
    return hasil


def buat(env: dict) -> str:
    akun = []
    for pasangan in filter(None, (p.strip() for p in env.get("DTK_AKUN", "").split(","))):
        id_, _, sandi = pasangan.partition(":")
        if not id_.strip() or not sandi:
            raise ValueError(f"DTK_AKUN harus ID:sandi, dapat: {id_.strip() or '(kosong)'}")
        akun.append({"id": id_.strip(), "sandi": sandi})
    if not akun:
        raise ValueError("DTK_AKUN kosong")
    if len({a["id"] for a in akun}) != len(akun):
        raise ValueError("DTK_AKUN berisi ID ganda")
    toolbar = env.get("DTK_DEMO_TOOLBAR", "true").strip().lower() not in ("false", "0", "no")
    data = json.dumps({"contoh": False, "demoToolbar": toolbar, "akun": akun}, ensure_ascii=False)
    # "</" di-escape supaya sandi tidak bisa menutup tag script.
    return "var DTK = window.DTK = window.DTK || {};\n// Dibuat tools/buat_config.py. Jangan di-commit.\nDTK.config = " + data.replace("</", "<\\/") + ";\n"


def main() -> int:
    env = baca_env(ROOT / ".env")
    env.update({k: os.environ[k] for k in KUNCI if os.environ.get(k)})
    try:
        js = buat(env)
    except ValueError as e:
        print(f"gagal: {e}", file=sys.stderr)
        return 1
    (ROOT / "js" / "config.local.js").write_text(js, encoding="utf-8")
    print(f"js/config.local.js ditulis: {js.count('\"id\"')} akun")
    return 0


if __name__ == "__main__":
    sys.exit(main())
