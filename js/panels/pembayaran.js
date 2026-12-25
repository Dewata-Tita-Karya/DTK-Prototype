DTK.panels.push({
  layar: 'pembayaran',
  hiddenFor: ['gudang'],
  judul: (state, id) => (state.pembayaran.some((p) => p.nomor === id) ? `Pembayaran ${id}` : null),
  render(state, id) {
    const p = state.pembayaran.find((x) => x.nomor === id);
    if (!p) return null;
    const { esc, money, tanggal, tombol } = DTK.ui;
    const P = DTK.panel;
    const t = P.trx(state, p.transaksi);
    const b = DTK.ops.tagihan(state, t);
    return P.rincian([
      ['Tanggal', tanggal(p.dibuat)],
      ['Transaksi', `<a href="#transaksi/${encodeURIComponent(t.nomor)}">${esc(t.nomor)}</a>`],
      ['Metode', esc(p.metode)],
      ['Jumlah', money(p.jumlah)],
      ['Catatan', esc(p.catatan)],
      ['Sisa tagihan', t.status === 'batal' ? '-' : money(b.sisa)],
    ]) + P.aksi([t.status !== 'batal' && t.batalStatus !== 'menunggu' && b.sisa > 0 && tombol('Catat pembayaran', 'bayar', t.nomor)]);
  },
});
