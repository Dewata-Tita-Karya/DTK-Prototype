DTK.screens.push({
  id: 'pelanggan',
  judul: 'Pelanggan',
  refs: { R: ['R-019'], Q: [] },
  hiddenFor: ['gudang'],
  render(state) {
    const { esc, table, tombol } = DTK.ui;
    const rows = state.pelanggan.map((p) => [p.nama, p.perusahaan, p.telepon, p.alamat].map(esc));
    return `<div class="toolbar">${tombol('+ Pelanggan', 'tambah', '')}</div><div class="card">${table(['Nama', 'Perusahaan', 'Telepon', 'Alamat'], rows, { klik: state.pelanggan.map((p) => DTK.rute.tulis('pelanggan', p.id)) })}</div>`;
  },
  bind(root, state, ctx) {
    DTK.ui.onAksi(root, ctx, {
      tambah() {
        const isian = [['nama', 'Nama', 'required'], ['perusahaan', 'Perusahaan', ''], ['telepon', 'Telepon', 'required'], ['alamat', 'Alamat', 'required']]
          .map(([k, label, wajib]) => `<label>${label}<input class="field" name="${k}" ${wajib}></label>`).join('');
        DTK.ui.openForm('Tambah pelanggan', isian, (fd) => {
          const p = Object.fromEntries([...fd].map(([k, v]) => [k, v.trim()]));
          if (!p.nama || !p.telepon || !p.alamat) throw new Error('Nama, telepon, dan alamat wajib');
          const max = Math.max(0, ...state.pelanggan.map((x) => Number(x.id.split('-')[1]) || 0));
          state.pelanggan.push({ id: `PLG-${max + 1}`, ...p });
          ctx.save();
        });
      },
    });
  },
});
