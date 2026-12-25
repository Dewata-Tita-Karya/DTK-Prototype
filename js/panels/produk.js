DTK.panels.push({
  layar: 'produk',
  hiddenFor: [],
  judul: (state, id) => {
    const p = state.products.find((x) => x.sku === id);
    return p ? DTK.namaProduk(p) : null;
  },
  render(state, id, ctx) {
    const p = state.products.find((x) => x.sku === id);
    if (!p) return null;
    const { esc, money, tanggal, tombol, table } = DTK.ui;
    const P = DTK.panel;
    const harga = DTK.rules.canSee(ctx.role, 'harga');
    const beli = DTK.rules.canSee(ctx.role, 'hargaBeli');
    const log = [...state.hargaLog].reverse().filter((h) => h.sku === id && (beli || h.field !== 'hargaBeli'));
    return P.rincian([
      ['SKU', esc(p.sku)],
      ['Kategori', esc(`${p.kategori} · ${p.jenis} · ${p.bahan}`)],
      ['Ukuran', esc(`${p.diameter} ${p.panjang} ${p.kelas}`)],
      ['Satuan', esc(p.satuan)],
      harga && ['Harga jual', money(p.hargaJual)],
      beli && ['Harga beli', money(p.hargaBeli)],
    ]) + (p.berStok ? P.bagian('Stok', table(state.lokasi, [state.lokasi.map((l) => esc(state.stock[`${l}|${p.sku}`] ?? 0))], { angka: state.lokasi.map((_, i) => i) })) : '')
      + (harga ? P.bagian('Riwayat harga', table(['Tanggal', 'Harga', 'Lama', 'Baru', 'Oleh'],
        log.map((h) => [tanggal(h.waktu), h.field === 'hargaBeli' ? 'Beli' : 'Jual', money(h.lama), money(h.baru), esc(h.oleh)]), { angka: [2, 3] })) : '')
      + P.aksi([harga && tombol('Ubah harga', 'harga', p.sku)]);
  },
});
