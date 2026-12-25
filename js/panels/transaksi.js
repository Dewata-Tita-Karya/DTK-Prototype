DTK.panels.push({
  layar: 'transaksi',
  hiddenFor: ['gudang'],
  judul: (state, id) => (DTK.panel.trx(state, id) ? `Transaksi ${id}` : null),
  render(state, id) {
    const t = DTK.panel.trx(state, id);
    if (!t) return null;
    const { esc, money, tanggal, pelanggan, tombol, pill, table } = DTK.ui;
    const P = DTK.panel;
    const b = DTK.ops.tagihan(state, t);
    const retur = state.retur.filter((r) => r.transaksi === t.nomor);
    const bayar = state.pembayaran.filter((p) => p.transaksi === t.nomor);
    const sj = state.suratJalan.filter((s) => s.transaksi === t.nomor);
    const batal = t.status === 'batal';
    const menunggu = t.batalStatus === 'menunggu';
    const bisa = !batal && !menunggu;
    return P.rincian([
      ['Pelanggan', esc(pelanggan(state, t.pelangganId)?.nama)],
      ['Dibuat', tanggal(t.dibuat)],
      ['Sumber', esc(`${t.sumber || ''} ${t.penawaran || ''}`)],
      ['Jatuh tempo', t.jatuhTempo ? tanggal(t.jatuhTempo) : '-'],
      ['Status', batal ? pill(`Batal: ${t.alasanBatal}`, 'bahaya') : menunggu ? pill('Menunggu batal', 'tunggu') : pill(b.status, b.sisa > 0 ? 'tunggu' : 'ok')],
      ['Total', money(b.total)],
      ['Dibayar', money(b.dibayar)],
      ['Sisa tagihan', batal ? '-' : money(b.sisa)],
      b.refund && ['Pengembalian', money(b.refund)],
    ]) + P.bagian('Barang', table(['Barang', 'Jumlah', 'Keluar', 'Retur', 'Total'],
      t.lines.map((l) => [esc(l.nama), esc(`${l.qty} ${l.satuan}`), esc(l.terkirim), esc(l.diretur || 0), money(DTK.rules.lineNet(l))]), { angka: [1, 2, 3, 4] }))
      + P.bagian('Pembayaran', table(['Nomor', 'Tanggal', 'Metode', 'Jumlah'], bayar.map((p) => [esc(p.nomor), tanggal(p.dibuat), esc(p.metode), money(p.jumlah)]), { angka: [3], klik: bayar.map((p) => DTK.rute.tulis('pembayaran', p.nomor)) }))
      + (sj.length ? P.bagian('Surat jalan', table(['Nomor', 'Tanggal'], sj.map((s) => [esc(s.nomor), tanggal(s.dibuat)]), { klik: sj.map((s) => DTK.rute.tulis('suratjalan', s.nomor)) })) : '')
      + (retur.length ? P.bagian('Retur', table(['Nomor', 'Barang', 'Nilai', 'Status'], retur.map((r) => [esc(r.id), esc(`${r.nama} × ${r.qty}`), money(r.nilai), esc(r.status)]), { angka: [2] })) : '')
      + P.aksi([
        bisa && t.lines.some((l) => DTK.rules.remainingToDeliver(l) > 0) && tombol('Serah terima di toko', 'serah', t.nomor),
        bisa && t.lines.some((l, i) => DTK.ops.bisaRetur(state, t, i) > 0) && tombol('Ajukan retur', 'retur', t.nomor),
        bisa && DTK.rules.canCancel(t) && !retur.some((r) => r.status === 'menunggu') && tombol('Ajukan batal', 'batal', t.nomor),
      ]);
  },
});
