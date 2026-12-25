(() => {
  let cetak = null; // nomor penawaran yang sedang ditampilkan untuk cetak

  function dokumen(state, p) {
    const { esc, money, table, tombol, tanggal, pelanggan } = DTK.ui;
    const c = pelanggan(state, p.pelangganId) || {};
    const t = DTK.rules.docTotal(p);
    const rows = p.lines.map((l) => [esc(l.nama), esc(`${l.qty} ${l.satuan}`), money(l.harga), money(l.diskonBaris), money(DTK.rules.lineNet(l))]);
    const jumlah = [['Subtotal', t.subtotal], ['Diskon', t.diskon], [`PPN ${p.ppnRate}%`, t.ppn], ['Biaya tambahan', t.biaya]]
      .map(([k, v]) => `<div class="total-line"><span>${k}</span><span>${money(v)}</span></div>`).join('');
    return `<div class="toolbar no-print">${tombol('Kembali', 'tutup', '')} ${tombol('Cetak / simpan PDF', 'cetak', '')}</div>
      <div class="card"><h2>Dewata Tirta Karya — Penawaran ${esc(p.nomor)}</h2>
      <p>Tanggal ${tanggal(p.dibuat)} · berlaku sampai ${tanggal(p.berlakuSampai)}</p>
      <p>Kepada: ${esc(c.nama)} ${esc(c.perusahaan)}<br>${esc(c.telepon)}<br>Lokasi pengiriman: ${esc(p.lokasiKirim || c.alamat)}</p>
      ${table(['Barang', 'Jumlah', 'Harga', 'Diskon', 'Total'], rows)}${jumlah}
      <div class="total-line grand"><span>Total</span><span>${money(t.total)}</span></div></div>`;
  }

  DTK.screens.push({
    id: 'penawaran',
    judul: 'Penawaran',
    refs: { R: ['R-015', 'R-076', 'R-023', 'R-020'], Q: ['Q-07', 'Q-08'] },
    hiddenFor: ['gudang'],
    render(state) {
      const { esc, money, table, tombol, tanggal, pelanggan, usulan } = DTK.ui;
      const dipilih = state.penawaran.find((p) => p.nomor === cetak);
      if (dipilih) return dokumen(state, dipilih);
      const rows = [...state.penawaran].reverse().map((p) => {
        const trx = state.transaksi.find((t) => t.penawaran === p.nomor && t.status !== 'batal');
        const aksi = [tombol('Lihat / cetak', 'lihat', p.nomor), tombol('Salin', 'salin', p.nomor)];
        if (p.status === 'Draf') aksi.push(tombol('Tandai Terkirim', 'Terkirim', p.nomor));
        if (p.status === 'Terkirim') aksi.push(tombol('Disetujui', 'Disetujui', p.nomor), tombol('Ditolak', 'Ditolak', p.nomor));
        if (p.status === 'Disetujui' && !trx) aksi.push(tombol('Jadikan transaksi', 'transaksi', p.nomor));
        const lewat = ['Draf', 'Terkirim'].includes(p.status) && new Date(p.berlakuSampai) < new Date();
        return [
          esc(p.nomor), esc(pelanggan(state, p.pelangganId)?.nama),
          p.lines.map((l) => `${esc(l.nama)} × ${esc(l.qty)}`).join('<br>'),
          money(DTK.rules.docTotal(p).total),
          `${tanggal(p.berlakuSampai)}${lewat ? ' <span class="pill pending">Kedaluwarsa</span>' : ''}`,
          `<span class="pill">${esc(p.status)}</span>${trx ? `<br>${esc(trx.nomor)}` : ''}`,
          aksi.slice(0, 2).join(' '),
        ];
      });
      return `<div class="toolbar">${tombol('+ Penawaran', 'baru', '')} ${usulan('Q-08')}</div>
        <div class="card">${table(['Nomor', 'Pelanggan', 'Barang', 'Total', 'Berlaku sampai', 'Status', 'Aksi'], rows, { angka: [3], klik: [...state.penawaran].reverse().map((p) => DTK.rute.tulis('penawaran', p.nomor)) })}</div>`;
    },
    bind(root, state, ctx) {
      const tampil = (no) => { cetak = no; ctx.go('penawaran'); };
      const ubah = (status) => (no) => { DTK.ops.ubahStatusPenawaran(state, no, status); ctx.save(); };
      DTK.ui.onAksi(root, ctx, {
        lihat: tampil,
        tutup: () => tampil(null),
        cetak: () => window.print(),
        Terkirim: ubah('Terkirim'),
        Disetujui: ubah('Disetujui'),
        Ditolak: ubah('Ditolak'),
        salin(no) { const p = DTK.ops.salinPenawaran(state, no); ctx.save(); ctx.toast(`${p.nomor} dibuat`); },
        transaksi(no) { const t = DTK.ops.penawaranKeTransaksi(state, no); ctx.save(); ctx.toast(`${t.nomor} dibuat`); },
        baru() {
          DTK.ui.formDokumen(state, 'Penawaran baru', '<label>Lokasi pengiriman<input class="field" name="lokasiKirim"></label>', 7, 'Masa berlaku (hari)', (data, fd) => {
            DTK.ops.buatPenawaran(state, { ...data, lokasiKirim: fd.get('lokasiKirim').trim() }, new Date());
            ctx.save();
          });
        },
      });
    },
  });
})();
