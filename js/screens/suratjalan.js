(() => {
  let cetak = null; // nomor SJ yang sedang ditampilkan untuk cetak
  window.addEventListener?.('hashchange', () => { if (location.hash !== '#suratjalan') cetak = null; });

  const trx = (state, no) => state.transaksi.find((t) => t.nomor === no);
  // SJ data contoh hanya menyimpan sku dan qty.
  const barisSj = (state, sj) => sj.lines.map((l) => ({ ...trx(state, sj.transaksi).lines.find((x) => x.sku === l.sku), ...l }));

  // Tanpa harga, jadi sama untuk semua peran (R-049).
  function dokumen(state, sj) {
    const { esc, table, tombol, tanggal, pelanggan } = DTK.ui;
    const c = pelanggan(state, trx(state, sj.transaksi).pelangganId) || {};
    const rows = barisSj(state, sj).map((l) => [esc(l.nama), esc(`${l.qty} ${l.satuan}`)]);
    return `<div class="toolbar no-print">${tombol('Kembali', 'tutup', '')} ${tombol('Cetak / simpan PDF', 'cetak', '')}</div>
      <div class="card"><h2>Dewata Tirta Karya</h2>
      <p>Jalan Karangan 0, Bali · Telp 0800-0000-0000</p>
      <h3>Surat jalan ${esc(sj.nomor)}</h3>
      <p>Tanggal kirim ${tanggal(sj.dibuat)} · transaksi ${esc(sj.transaksi)} · dari ${esc(sj.lokasi)}<br>
      Sopir: ${esc(sj.sopir) || '........'} · Kendaraan / ekspedisi: ${esc(sj.kendaraan) || '........'}</p>
      <p>Penerima: ${esc(c.nama)} ${esc(c.perusahaan)}<br>Alamat: ${esc(c.alamat)}</p>
      ${table(['Barang', 'Jumlah'], rows)}
      <div style="display:flex;justify-content:space-between;margin-top:64px"><span>(Pengirim)</span><span>(Sopir)</span><span>(Penerima)</span></div></div>`;
  }

  DTK.screens.push({
    id: 'suratjalan',
    judul: 'Surat jalan',
    refs: { R: ['R-039', 'R-049', 'R-079'], Q: ['Q-05', 'Q-08'] },
    render(state) {
      const { esc, table, tombol, tanggal, pelanggan, usulan } = DTK.ui;
      const sj = cetak && state.suratJalan.find((s) => s.nomor === cetak);
      if (sj && trx(state, sj.transaksi).status !== 'batal') return dokumen(state, sj);
      const penerima = (t) => esc(pelanggan(state, t.pelangganId)?.nama);
      const antre = state.transaksi.filter((t) => t.status !== 'batal' && t.batalStatus !== 'menunggu'
        && t.lines.some((l) => DTK.rules.remainingToDeliver(l) > 0)).map((t) => [
        esc(t.nomor), penerima(t),
        t.lines.map((l) => `${esc(l.nama)}: sisa ${esc(DTK.rules.remainingToDeliver(l))} ${esc(l.satuan)}`).join('<br>'),
        tombol('Buat surat jalan', 'buat', t.nomor),
      ]);
      const daftar = [...state.suratJalan].reverse().map((s) => {
        const t = trx(state, s.transaksi);
        return [
          `${esc(s.nomor)}<br>${tanggal(s.dibuat)}`, esc(s.transaksi), penerima(t),
          barisSj(state, s).map((l) => `${esc(l.nama)} × ${esc(l.qty)}`).join('<br>'),
          t.status === 'batal' ? '<span class="pill pending">Batal</span>' : tombol('Cetak', 'lihat', s.nomor),
        ];
      });
      return `<div class="toolbar">${usulan('Q-05')}</div>
        <div class="card"><h3 class="section-title">Menunggu dikirim</h3>${table(['Transaksi', 'Penerima', 'Sisa kirim', 'Aksi'], antre)}</div>
        <div class="card"><h3 class="section-title">Surat jalan</h3>${table(['Nomor', 'Transaksi', 'Penerima', 'Barang', 'Aksi'], daftar, { klik: [...state.suratJalan].reverse().map((s) => DTK.rute.tulis('suratjalan', s.nomor)) })}</div>`;
    },
    bind(root, state, ctx) {
      const { onAksi, openForm, opsi, esc } = DTK.ui;
      const tampil = (no) => { cetak = no; ctx.go('suratjalan'); };
      onAksi(root, ctx, {
        lihat: tampil,
        tutup: () => tampil(null),
        cetak: () => window.print(),
        buat(no) {
          const t = trx(state, no);
          const isian = t.lines.map((l, i) => {
            const sisa = DTK.rules.remainingToDeliver(l);
            return sisa > 0 ? `<label>${esc(l.nama)} (sisa ${esc(sisa)} ${esc(l.satuan)})<input class="field" type="number" min="0" step="any" name="q${i}"></label>` : '';
          }).join('');
          openForm(`Surat jalan ${no}`, `<label>Lokasi asal<select class="field" name="lokasi">${opsi(state.lokasi.map((l) => [l, l]))}</select></label>${isian}
            <label>Sopir<input class="field" name="sopir"></label><label>Kendaraan / ekspedisi dan resi<input class="field" name="kendaraan"></label>`, (fd) => {
            try {
              DTK.ops.buatSuratJalan(state, no, t.lines.map((l, i) => Number(fd.get(`q${i}`))), fd.get('lokasi'), Object.fromEntries(fd), ctx.pelaku);
            } catch (err) { ctx.toast(err.message); throw err; }
            ctx.save();
          });
        },
      });
    },
  });
})();
