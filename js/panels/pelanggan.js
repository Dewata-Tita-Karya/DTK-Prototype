DTK.panels.push({
  layar: 'pelanggan',
  hiddenFor: ['gudang'],
  judul: (state, id) => DTK.ui.pelanggan(state, id)?.nama ?? null,
  render(state, id) {
    const p = DTK.ui.pelanggan(state, id);
    if (!p) return null;
    const { esc, money, tanggal, table } = DTK.ui;
    const P = DTK.panel;
    const trx = [...state.transaksi].reverse().filter((t) => t.pelangganId === id);
    return P.rincian([
      ['Perusahaan', esc(p.perusahaan || '-')],
      ['Telepon', esc(p.telepon)],
      ['Alamat', esc(p.alamat)],
    ]) + P.bagian('Transaksi', table(['Nomor', 'Tanggal', 'Total'],
      trx.map((t) => [esc(t.nomor), tanggal(t.dibuat), money(DTK.rules.docTotal(t).total)]),
      { angka: [2], klik: trx.map((t) => DTK.rute.tulis('transaksi', t.nomor)) }));
  },
});
