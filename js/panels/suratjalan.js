// Kunci panel: nomor SJ. Gudang melihat panel ini, jadi tanpa harga dan tanpa nama pelanggan.
DTK.panels.push({
  layar: 'suratjalan',
  hiddenFor: [],
  judul: (state, id) => (state.suratJalan.some((s) => s.nomor === id) ? `Surat jalan ${id}` : null),
  render(state, id, ctx) {
    const s = state.suratJalan.find((x) => x.nomor === id);
    if (!s) return null;
    const { esc, tanggal, pelanggan, tombol, pill } = DTK.ui;
    const P = DTK.panel;
    const t = P.trx(state, s.transaksi);
    const lines = s.lines.map((l) => ({ ...t.lines.find((x) => x.sku === l.sku), ...l }));
    return P.rincian([
      ['Tanggal', tanggal(s.dibuat)],
      ['Transaksi', esc(s.transaksi)],
      DTK.rules.canSee(ctx.role, 'pelanggan') && ['Penerima', esc(pelanggan(state, t.pelangganId)?.nama)],
      t.status === 'batal' && ['Status', pill('Batal', 'bahaya')],
    ]) + P.bagian('Barang', P.baris(lines, false)) + P.aksi([t.status !== 'batal' && tombol('Cetak', 'lihat', s.nomor)]);
  },
});
