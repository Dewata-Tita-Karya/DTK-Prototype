# Profil data produk

Normalisasi: huruf kecil, spasi dirapatkan. Baris kosong total dilewati.

Sumber: S-05 (products.xlsx, di luar repo), 2026-12-24, SHA-256 `5566957e313415e5b91c92006214457b1935a174407ef1d79a44fa2c3cee0104`. Ulangi: `uv run --no-project --with openpyxl python tools/profile_products.py ../products.xlsx`.

| Kunci | Ukuran | Jumlah |
|---|---|---|
| `rows` | Baris data | 3535 |
| `unique_sku` | SKU unik (tidak kosong) | 3535 |
| `parents` | Produk induk (brand+category+name) | 618 |
| `margin_zero` | Margin persen kosong atau 0 | 3535 |
| `sale_price_rp1` | Harga jual Rp1 | 39 |
| `stock_1000` | Stok awal 1.000 | 3514 |
| `dup_variant_groups` | Kelompok varian kembar (brand+category+name+size+unit) | 45 |
| `dup_variant_extra_rows` | Baris lebih pada varian kembar | 134 |
| `service_items` | Item jasa (jasa pemasangan, pelaksanaan pekerjaan) | 17 |
| `with_image` | Baris berfoto | 0 |
