DTK.panels.push({
  layar: 'penawaran',
  hiddenFor: ['gudang'],
  judul: (state, id) => (state.penawaran.some((p) => p.nomor === id) ? `Penawaran ${id}` : null),
  render(state, id) {
    const p = state.penawaran.find((x) => x.nomor === id);
    if (!p) return null;
    const { esc, money, tanggal, pelanggan, tombol, pill } = DTK.ui;
    const P = DTK.panel;
    const trx = state.transaksi.find((t) => t.penawaran === p.nomor && t.status !== 'batal');
    return P.rincian([
      ['Pelanggan', esc(pelanggan(state, p.pelangganId)?.nama)],
      ['Dibuat', tanggal(p.dibuat)],
      ['Berlaku sampai', tanggal(p.berlakuSampai)],
      ['Status', pill(p.status, p.status === 'Disetujui' ? 'ok' : p.status === 'Ditolak' ? 'bahaya' : 'tunggu')],
      ['Total', money(DTK.rules.docTotal(p).total)],
      trx && ['Transaksi', `<a href="#transaksi/${encodeURIComponent(trx.nomor)}">${esc(trx.nomor)}</a>`],
    ]) + P.bagian('Barang', P.baris(p.lines, true)) + P.aksi([
      tombol('Lihat / cetak', 'lihat', p.nomor),
      tombol('Salin', 'salin', p.nomor),
      p.status === 'Draf' && tombol('Tandai Terkirim', 'Terkirim', p.nomor),
      p.status === 'Terkirim' && tombol('Disetujui', 'Disetujui', p.nomor),
      p.status === 'Terkirim' && tombol('Ditolak', 'Ditolak', p.nomor),
      p.status === 'Disetujui' && !trx && tombol('Jadikan transaksi', 'transaksi', p.nomor),
    ]);
  },
});
