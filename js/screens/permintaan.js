DTK.screens.push({
  id: 'permintaan',
  bagian: 'Operasional',
  judul: 'Permintaan masuk',
  refs: { R: ['R-017'], Q: [] },
  hiddenFor: ['gudang'],
  render(state) {
    const { esc, table, tombol, tanggal } = DTK.ui;
    const nama = (sku) => { const p = state.products.find((x) => x.sku === sku); return p ? DTK.namaProduk(p) : sku; };
    const rows = state.permintaan.filter((m) => m.status === 'baru').map((m) => [
      esc(m.ref), tanggal(m.waktu),
      `${esc(m.pelanggan.nama)}<br>${esc(m.pelanggan.perusahaan)}<br>${esc(m.pelanggan.telepon)}`,
      m.lines.map((l) => `${esc(nama(l.sku))} × ${esc(l.qty)}`).join('<br>'),
      `${tombol('Jadikan penawaran', 'penawaran', m.ref)} ${tombol('Jadikan transaksi', 'transaksi', m.ref)}`,
    ]);
    return `<div class="card">${table(['Ref', 'Masuk', 'Pelanggan', 'Barang', 'Aksi'], rows)}</div>`;
  },
  bind(root, state, ctx) {
    const { onAksi, openForm, opsi } = DTK.ui;
    onAksi(root, ctx, {
      penawaran(ref) {
        const p = DTK.ops.permintaanKePenawaran(state, ref);
        ctx.save();
        ctx.toast(`${p.nomor} dibuat`);
      },
      transaksi(ref) {
        openForm('Jadikan transaksi', `<label>Sumber<select class="field" name="sumber">${opsi(['telepon', 'toko', 'sales', 'proyek'].map((s) => [s, s]))}</select></label>`, (fd) => {
          const t = DTK.ops.permintaanKeTransaksi(state, ref, fd.get('sumber'));
          ctx.save();
          ctx.toast(`${t.nomor} dibuat`);
        });
      },
    });
  },
});
