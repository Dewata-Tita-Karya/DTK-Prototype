(() => {
  let cetak = null; // { nomor transaksi, judul } yang sedang ditampilkan untuk cetak
  // Pindah layar menutup pratinjau. ?. karena tes Node tidak punya addEventListener.
  window.addEventListener?.('hashchange', () => { if (location.hash !== '#invoice') cetak = null; });

  function dokumen(state, t, inv, judul) {
    const { esc, money, table, tombol, tanggal, pelanggan, usulan } = DTK.ui;
    const c = pelanggan(state, t.pelangganId) || {};
    const d = DTK.rules.docTotal(t);
    const rows = t.lines.map((l) => [esc(l.nama), esc(`${l.qty} ${l.satuan}`), money(l.harga), money(l.diskonBaris), money(DTK.rules.lineNet(l))]);
    const jumlah = [['Subtotal', d.subtotal], ['Diskon', d.diskon], [`PPN ${t.ppnRate}%`, d.ppn], ['Biaya tambahan', d.biaya]]
      .map(([k, v]) => `<div class="total-line"><span>${esc(k)}</span><span>${money(v)}</span></div>`).join('');
    return `<div class="toolbar no-print">${tombol('Kembali', 'tutup', '')} ${tombol('Cetak / simpan PDF', 'cetak', '')}</div>
      <div class="card"><h2>Dewata Tirta Karya</h2>
      <p>Jalan Karangan 0, Bali · Telp 0800-0000-0000<br>Rekening: Bank Contoh 000-000-0000 a.n. Dewata Tirta Karya (placeholder) ${usulan('Q-12')}</p>
      <h3>${esc(judul)} ${esc(inv.nomor)}</h3>
      <p>Tanggal ${tanggal(inv.dibuat)} · transaksi ${esc(t.nomor)} · jatuh tempo ${tanggal(t.jatuhTempo)}</p>
      <p>Kepada: ${esc(c.nama)} ${esc(c.perusahaan)}<br>${esc(c.telepon)}<br>${esc(c.alamat)}</p>
      ${table(['Barang', 'Jumlah', 'Harga', 'Diskon', 'Total'], rows)}${jumlah}
      <div class="total-line grand"><span>Total</span><span>${money(d.total)}</span></div></div>`;
  }

  DTK.screens.push({
    id: 'invoice',
    judul: 'Invoice / nota',
    refs: { R: ['R-021', 'R-048', 'R-051'], Q: ['Q-07', 'Q-08', 'Q-12'] },
    hiddenFor: ['gudang'],
    render(state) {
      const { esc, money, table, tombol, tanggal, pelanggan, usulan } = DTK.ui;
      const invoice = (no) => state.invoice.find((i) => i.transaksi === no);
      const t = cetak && state.transaksi.find((x) => x.nomor === cetak.nomor);
      if (t && t.status !== 'batal' && invoice(t.nomor)) return dokumen(state, t, invoice(t.nomor), cetak.judul);
      const rows = [...state.transaksi].reverse().map((x) => {
        const inv = invoice(x.nomor);
        let aksi = '';
        if (x.status === 'batal') aksi = '<span class="pill pending">Batal</span>';
        else if (inv) aksi = `${tombol('Lihat invoice', 'lihat', x.nomor)} ${tombol('Cetak nota', 'nota', x.nomor)}`;
        else if (x.batalStatus === 'menunggu') aksi = '<span class="pill pending">Menunggu batal</span>';
        else aksi = tombol('Terbitkan invoice', 'terbit', x.nomor);
        return [
          esc(x.nomor), esc(pelanggan(state, x.pelangganId)?.nama), money(DTK.rules.docTotal(x).total),
          tanggal(x.jatuhTempo), inv ? esc(inv.nomor) : '-', aksi,
        ];
      });
      return `<div class="toolbar">${usulan('Q-08')}</div>
        <div class="card">${table(['Transaksi', 'Pelanggan', 'Total', 'Jatuh tempo', 'Invoice', 'Aksi'], rows, { angka: [2], klik: [...state.transaksi].reverse().map((x) => DTK.rute.tulis('invoice', x.nomor)) })}</div>`;
    },
    bind(root, state, ctx) {
      const tampil = (nomor, judul) => { cetak = nomor && { nomor, judul }; ctx.go('invoice'); };
      DTK.ui.onAksi(root, ctx, {
        lihat: (no) => tampil(no, 'Invoice'),
        nota: (no) => tampil(no, 'Nota penjualan'),
        tutup: () => tampil(null),
        cetak: () => window.print(),
        terbit(no) { const inv = DTK.ops.terbitkanInvoice(state, no); ctx.save(); ctx.toast(`${inv.nomor} dibuat`); },
      });
    },
  });
})();
