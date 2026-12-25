DTK.panels.push({
  layar: 'invoice',
  hiddenFor: ['gudang'],
  judul: (state, id) => (DTK.panel.trx(state, id) ? `Invoice ${state.invoice.find((i) => i.transaksi === id)?.nomor || id}` : null),
  render(state, id) {
    const t = DTK.panel.trx(state, id);
    if (!t) return null;
    const { esc, money, tanggal, pelanggan, tombol } = DTK.ui;
    const P = DTK.panel;
    const inv = state.invoice.find((i) => i.transaksi === id);
    const batal = t.status === 'batal';
    return P.rincian([
      ['Transaksi', `<a href="#transaksi/${encodeURIComponent(t.nomor)}">${esc(t.nomor)}</a>`],
      ['Pelanggan', esc(pelanggan(state, t.pelangganId)?.nama)],
      ['Invoice', inv ? `${esc(inv.nomor)}, ${tanggal(inv.dibuat)}` : 'Belum terbit'],
      ['Total', money(DTK.rules.docTotal(t).total)],
    ]) + P.bagian('Barang', P.baris(t.lines, true)) + P.aksi(batal ? [] : inv
      ? [tombol('Lihat invoice', 'lihat', t.nomor), tombol('Cetak nota', 'nota', t.nomor)]
      : [t.batalStatus !== 'menunggu' && tombol('Terbitkan invoice', 'terbit', t.nomor)]);
  },
});
