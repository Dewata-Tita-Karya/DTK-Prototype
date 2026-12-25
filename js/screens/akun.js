DTK.screens.push({
  id: 'akun',
  bagian: 'Pemilik',
  judul: 'Akun & peran',
  refs: { R: ['R-055', 'R-056', 'R-057', 'R-081'], Q: ['Q-13'] },
  hiddenFor: ['gudang'],
  render(state, ctx) {
    const { esc, table, tombol, usulan } = DTK.ui;
    const nama = { pemilik: 'Pemilik', admin: 'Admin/Sales', gudang: 'Gudang' };
    const rows = state.akun.map((a) => [
      esc(a.nama), esc(a.peran.map((p) => nama[p]).join(', ')),
      ctx.role === 'pemilik' ? tombol('Ubah peran', 'ubah', a.id) : '',
    ]);
    return `<div class="notice">Hanya pemilik yang mengubah peran. Pemeriksaan peran di server (R-081) tidak ada di prototipe ini. ${usulan('Q-13')}</div>
      <div class="card">${table(['Akun', 'Peran', 'Aksi'], rows)}</div>`;
  },
  bind(root, state, ctx) {
    const { onAksi, openForm, esc } = DTK.ui;
    onAksi(root, ctx, {
      ubah(id) {
        const a = state.akun.find((x) => x.id === id);
        const pilihan = [['pemilik', 'Pemilik'], ['admin', 'Admin/Sales'], ['gudang', 'Gudang']]
          .map(([v, l]) => `<label><input type="checkbox" name="peran" value="${v}"${a.peran.includes(v) ? ' checked' : ''}> ${l}</label>`).join('');
        openForm(`Peran ${a.nama}`, pilihan, (fd) => {
          DTK.ops.ubahPeran(state, id, fd.getAll('peran'), ctx.pelaku);
          ctx.save();
        });
      },
    });
  },
});
