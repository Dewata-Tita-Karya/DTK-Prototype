DTK.screens.push({
  id: 'mutasi',
  bagian: 'Gudang',
  judul: 'Mutasi stok',
  refs: { R: ['R-038', 'R-043', 'R-044'], Q: ['Q-13'] },
  render(state) {
    const { esc, table, tombol, tanggal, usulan } = DTK.ui;
    const rows = [...state.mutasi].reverse().map((m) => [
      `${esc(m.id)}<br>${tanggal(m.waktu)}`, esc(m.jenis.replace('_', ' / ')), esc(m.sku),
      `${esc(m.lokasi)}${m.tujuan ? ` ke ${esc(m.tujuan)}` : ''}`, esc(m.qty), esc(m.alasan), esc(m.oleh),
      `<span class="pill${m.status === 'berlaku' ? '' : ' pending'}">${esc(m.status)}</span>`,
    ]);
    return `<div class="toolbar">${tombol('+ Mutasi', 'baru', '')} ${usulan('Q-13')}</div>
      <div class="card">${table(['Nomor', 'Jenis', 'SKU', 'Lokasi', 'Jumlah', 'Alasan', 'Oleh', 'Status'], rows)}</div>`;
  },
  bind(root, state, ctx) {
    const { onAksi, openForm, opsi } = DTK.ui;
    const label = { datang: 'Barang datang', pindah: 'Pindah lokasi', rusak_hilang: 'Rusak / hilang', koreksi: 'Koreksi hitung fisik' };
    const lokasi = opsi(state.lokasi.map((l) => [l, l]));
    onAksi(root, ctx, {
      baru() {
        const jenis = DTK.rules.MUTATION_TYPES.filter((j) => j !== 'jual' && j !== 'retur').map((j) => [j, label[j]]);
        openForm('Mutasi baru', `<label>Jenis<select class="field" name="jenis">${opsi(jenis)}</select></label>
          <label>Barang<select class="field" name="sku">${opsi(state.products.filter((p) => p.berStok).map((p) => [p.sku, `${p.sku} — ${DTK.namaProduk(p)}`]))}</select></label>
          <label>Lokasi<select class="field" name="lokasi">${lokasi}</select></label>
          <label>Tujuan (hanya pindah)<select class="field" name="tujuan"><option value="">-</option>${lokasi}</select></label>
          <label>Jumlah (koreksi boleh negatif)<input class="field" type="number" step="any" name="qty" required></label>
          <label>Alasan<input class="field" name="alasan"></label>`, (fd) => {
          try {
            DTK.ops.catatMutasi(state, { ...Object.fromEntries(fd), qty: Number(fd.get('qty')) }, ctx.role);
          } catch (err) { ctx.toast(err.message); throw err; }
          ctx.save();
        });
      },
    });
  },
});
