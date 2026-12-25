DTK.screens.push({
  id: 'stok',
  bagian: 'Gudang',
  judul: 'Stok per lokasi',
  refs: { R: ['R-037', 'R-041'], Q: ['Q-33'] },
  render(state) {
    const { esc, table } = DTK.ui;
    const rows = state.products.filter((p) => p.berStok).map((p) => [
      esc(p.sku), esc(DTK.namaProduk(p)), esc(p.satuan),
      ...state.lokasi.map((l) => {
        const n = state.stock[DTK.rules.stockKey(l, p.sku)] || 0;
        return p.satuan === 'meter' ? n.toLocaleString('id-ID', { minimumFractionDigits: 2 }) : esc(n);
      }),
    ]);
    return `<div class="card">${table(['SKU', 'Barang', 'Satuan', ...state.lokasi], rows)}</div>`;
  },
});
