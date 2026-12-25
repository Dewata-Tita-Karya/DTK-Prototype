DTK.screens.push({
  id: 'persetujuan',
  bagian: 'Pemilik',
  judul: 'Persetujuan',
  refs: { R: ['R-025', 'R-026', 'R-044'], Q: ['Q-13'] },
  hiddenFor: ['gudang'],
  render(state, ctx) {
    const { esc, money, table, tombol, tanggal, pelanggan, usulan, jenisMutasi } = DTK.ui;
    const aksi = (action, jenis, id) => DTK.rules.canApprove(ctx.role, action)
      ? `${tombol('Setujui', 'setujui', `${jenis}:${id}`)} ${tombol('Tolak', 'tolak', `${jenis}:${id}`)}`
      : 'Menunggu Pemilik';
    const menunggu = (list) => list.filter((x) => x.status === 'menunggu');
    const rows = [
      ...state.transaksi.filter((t) => t.batalStatus === 'menunggu').map((t) => [
        'Batal transaksi', esc(t.nomor),
        `Transaksi ${tanggal(t.dibuat)} · ${esc(pelanggan(state, t.pelangganId)?.nama)} · ${money(DTK.rules.docTotal(t).total)}`,
        esc(t.alasanBatal), esc(t.batalOleh || '-'), aksi('batal', 'batal', t.nomor),
      ]),
      ...menunggu(state.retur).map((r) => [
        'Retur', `${esc(r.id)}<br>${esc(r.transaksi)}`,
        `${esc(r.nama)} × ${esc(r.qty)}, ${esc(r.kondisi)}, ke ${esc(r.lokasi)}, ${money(r.nilai)}`,
        esc(r.alasan), esc(r.oleh), aksi('retur', 'retur', r.id),
      ]),
      ...menunggu(state.mutasi).map((m) => [
        esc(jenisMutasi[m.jenis]), `${esc(m.id)}<br>${tanggal(m.waktu)}`,
        `${esc(m.sku)} × ${esc(m.qty)} di ${esc(m.lokasi)}`,
        esc(m.alasan), esc(m.oleh), aksi(m.jenis, 'mutasi', m.id),
      ]),
    ];
    return `<div class="toolbar">${usulan('Q-13')}</div>
      <div class="card">${table(['Jenis', 'Nomor', 'Rincian', 'Alasan', 'Diajukan oleh', 'Aksi'], rows)}</div>`;
  },
  bind(root, state, ctx) {
    const putus = (op, pesan) => (kunci) => {
      const [jenis, id] = kunci.split(':');
      DTK.ops[op](state, jenis, id, ctx.pelaku);
      ctx.save();
      ctx.toast(pesan);
    };
    DTK.ui.onAksi(root, ctx, { setujui: putus('setujui', 'Disetujui'), tolak: putus('tolak', 'Ditolak') });
  },
});
