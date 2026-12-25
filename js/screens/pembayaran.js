DTK.screens.push({
  id: 'pembayaran',
  judul: 'Pembayaran',
  refs: { R: ['R-022', 'R-028'], Q: ['Q-09'] },
  hiddenFor: ['gudang'],
  render(state) {
    const { esc, money, table, tombol, tanggal, pelanggan, usulan } = DTK.ui;
    const tagihan = [...state.transaksi].reverse().map((t) => {
      const b = DTK.ops.tagihan(state, t);
      const batal = t.status === 'batal';
      const menunggu = t.batalStatus === 'menunggu';
      return [
        esc(t.nomor), esc(pelanggan(state, t.pelangganId)?.nama), money(b.total),
        money(b.dibayar), batal ? '-' : money(b.sisa), b.refund ? money(b.refund) : '-',
        `<span class="pill${batal ? ' pending' : ''}">${esc(b.status)}</span>`,
        menunggu ? 'Menunggu batal' : b.sisa > 0 ? tombol('Catat pembayaran', 'bayar', t.nomor) : '',
      ];
    });
    const riwayat = [...state.pembayaran].reverse().map((p) => [
      esc(p.nomor), tanggal(p.dibuat), esc(p.transaksi), esc(p.metode), money(p.jumlah), esc(p.catatan),
    ]);
    return `<div class="toolbar">${usulan('Q-09')}</div>
      <div class="card"><h3 class="section-title">Tagihan</h3>${table(['Transaksi', 'Pelanggan', 'Total', 'Dibayar', 'Sisa', 'Pengembalian', 'Status', 'Aksi'], tagihan, { angka: [2, 3, 4, 5], klik: [...state.transaksi].reverse().map((t) => DTK.rute.tulis('transaksi', t.nomor)) })}</div>
      <div class="card"><h3 class="section-title">Riwayat pembayaran</h3>${table(['Nomor', 'Tanggal', 'Transaksi', 'Metode', 'Jumlah', 'Catatan'], riwayat, { angka: [4], klik: [...state.pembayaran].reverse().map((p) => DTK.rute.tulis('pembayaran', p.nomor)) })}</div>`;
  },
  bind(root, state, ctx) {
    const { onAksi, openForm, opsi, money } = DTK.ui;
    onAksi(root, ctx, {
      bayar(no) {
        const { sisa } = DTK.ops.tagihan(state, state.transaksi.find((t) => t.nomor === no));
        openForm(`Pembayaran ${no} — sisa ${money(sisa)}`, `<label>Metode<select class="field" name="metode">${opsi(['Tunai', 'Transfer', 'DP', 'Termin', 'Tempo'].map((m) => [m, m]))}</select></label>
          <label>Jumlah (Rp)<input class="field" type="number" min="1" step="1" name="jumlah" required></label>
          <label>Catatan<input class="field" name="catatan"></label>`, (fd) => {
          DTK.ops.bayar(state, no, { metode: fd.get('metode'), jumlah: Number(fd.get('jumlah')), catatan: fd.get('catatan') });
          ctx.save();
        });
      },
    });
  },
});
