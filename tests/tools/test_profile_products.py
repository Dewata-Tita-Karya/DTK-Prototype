import os
from pathlib import Path

import openpyxl
import pytest

from profile_products import norm, profile, to_markdown

HEADERS = [
    "brand", "category", "unit", "size", "name", "pricelist", "discount_percentage",
    "discount_amount", "supplier_charge_percentage", "supplier_charge_amount",
    "ongkir_price", "purchase_price", "margin_percentage", "margin_amount",
    "sale_price", "sku", "description", "initial_stock", "image",
]


def row(**kw):
    return [kw.get(h) for h in HEADERS]


def pipa(**kw):
    base = dict(brand="Wavin", category="pipa", unit="pcs", size="1", name="Straight Coupler",
                margin_percentage=0, sale_price=500, initial_stock=1000)
    return row(**{**base, **kw})


ROWS = [
    pipa(sku="A"),
    pipa(sku="B", brand="WAVIN ", name="straight  coupler"),
    pipa(sku="C", category="Jasa  Pemasangan", name="Pasang Pompa"),
    pipa(sku="D", name="Elbow", sale_price=1),
    row(brand="Wavin", category="pipa", name="Tee", sku="E"),  # optional cells all None
]

EXPECTED = {
    "rows": 5, "unique_sku": 5, "parents": 4, "margin_zero": 5, "sale_price_rp1": 1,
    "stock_1000": 4, "dup_variant_groups": 1, "dup_variant_extra_rows": 1,
    "service_items": 1, "with_image": 0,
}


def make(tmp_path, rows):
    wb = openpyxl.Workbook()
    for r in [HEADERS, *rows]:
        wb.active.append(r)
    path = tmp_path / "p.xlsx"
    wb.save(path)
    return path


@pytest.fixture
def xlsx(tmp_path):
    return make(tmp_path, ROWS)


def test_counts_small_fixture(xlsx):
    assert profile(xlsx) == EXPECTED


def test_norm():
    assert norm("  Straight  Coupler ") == "straight coupler" and norm(None) == ""


def test_blank_cells_and_rows(tmp_path):
    path = make(tmp_path, [*ROWS[:2], [None] * len(HEADERS), *ROWS[2:]])
    assert profile(path) == EXPECTED


def test_markdown_lists_every_count():
    md = to_markdown(EXPECTED)
    for key, value in EXPECTED.items():
        assert f"| `{key}` |" in md
        assert f"| {value} |" in md


def test_missing_column_is_an_error(tmp_path):
    wb = openpyxl.Workbook()
    wb.active.append(["brand", "name"])
    path = tmp_path / "bad.xlsx"
    wb.save(path)
    with pytest.raises(ValueError, match="sku"):
        profile(path)


@pytest.mark.skipif(not os.environ.get("DTK_PRODUCTS"), reason="berkas asli tidak di repo")
def test_real_file_matches_audit():
    assert profile(Path(os.environ["DTK_PRODUCTS"])) == {
        "rows": 3535, "unique_sku": 3535, "parents": 618, "margin_zero": 3535,
        "sale_price_rp1": 39, "stock_1000": 3514, "dup_variant_groups": 45,
        "dup_variant_extra_rows": 134, "service_items": 17, "with_image": 0,
    }
