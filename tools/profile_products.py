"""Hitung profil data produk. Pakai: python tools/profile_products.py <xlsx>"""
import sys
from collections import Counter
from pathlib import Path

import openpyxl

SERVICE_CATEGORIES = {"jasa pemasangan", "pelaksanaan pekerjaan"}
COLUMNS = ["brand", "category", "unit", "size", "name", "margin_percentage",
           "sale_price", "sku", "initial_stock", "image"]
LABELS = {
    "rows": "Baris data",
    "unique_sku": "SKU unik (tidak kosong)",
    "parents": "Produk induk (brand+category+name)",
    "margin_zero": "Margin persen kosong atau 0",
    "sale_price_rp1": "Harga jual Rp1",
    "stock_1000": "Stok awal 1.000",
    "dup_variant_groups": "Kelompok varian kembar (brand+category+name+size+unit)",
    "dup_variant_extra_rows": "Baris lebih pada varian kembar",
    "service_items": "Item jasa (jasa pemasangan, pelaksanaan pekerjaan)",
    "with_image": "Baris berfoto",
}


def norm(v: object) -> str:
    return "" if v is None else " ".join(str(v).split()).lower()


def profile(path: Path) -> dict[str, int]:
    wb = openpyxl.load_workbook(path, read_only=True)
    try:
        values = wb.active.iter_rows(values_only=True)
        header = [norm(h) for h in next(values, ())]
        missing = [c for c in COLUMNS if c not in header]
        if missing:
            raise ValueError(f"kolom tidak ada: {', '.join(missing)}")
        rows = [dict(zip(header, r)) for r in values if any(c is not None for c in r)]
    finally:
        wb.close()

    def key(row, *columns):
        return tuple(norm(row.get(c)) for c in columns)

    variants = Counter(key(r, "brand", "category", "name", "size", "unit") for r in rows)
    dups = [n for n in variants.values() if n > 1]
    return {
        "rows": len(rows),
        "unique_sku": len({norm(r.get("sku")) for r in rows} - {""}),
        "parents": len({key(r, "brand", "category", "name") for r in rows}),
        "margin_zero": sum(r.get("margin_percentage") in (None, 0) for r in rows),
        "sale_price_rp1": sum(r.get("sale_price") == 1 for r in rows),
        "stock_1000": sum(r.get("initial_stock") == 1000 for r in rows),
        "dup_variant_groups": len(dups),
        "dup_variant_extra_rows": sum(n - 1 for n in dups),
        "service_items": sum(norm(r.get("category")) in SERVICE_CATEGORIES for r in rows),
        "with_image": sum(bool(norm(r.get("image"))) for r in rows),
    }


def to_markdown(p: dict[str, int]) -> str:
    lines = ["# Profil data produk", "",
             "Normalisasi: huruf kecil, spasi dirapatkan. Baris kosong total dilewati.", "",
             "| Kunci | Ukuran | Jumlah |", "|---|---|---|"]
    lines += [f"| `{k}` | {LABELS[k]} | {v} |" for k, v in p.items()]
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("pakai: python tools/profile_products.py <xlsx>")
        sys.exit(2)
    sys.stdout.reconfigure(encoding="utf-8", newline="\n")  # redirect di Windows
    print(to_markdown(profile(Path(sys.argv[1]))), end="")
