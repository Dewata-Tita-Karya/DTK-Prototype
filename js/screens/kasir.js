(() => {
  let keranjang = []; // baris belum disimpan; hilang saat halaman dimuat ulang

  DTK.screens.push({
    id: 'kasir',
    bagian: 'Operasional',
    judul: 'Kasir toko (Usulan, Lanjutan)',
    refs: { R: ['R-029'], Q: ['Q-05'] },
    hiddenFor: ['gudang'],
    render(state) {
      const { esc, money, table, tombol, opsi } = DTK.ui;
      const produk = state.products.map((p) => [p.sku, `${DTK.namaProduk(p)} — ${money(p.hargaJual)}/${p.satuan}${p.berStok ? ` (Toko: ${state.stock[`Toko|${p.sku}`] || 0})` : ''}`]);
      const rows = keranjang.map((l, i) => [esc(l.nama), esc(`${l.qty} ${l.satuan}`), money(l.harga), money(DTK.rules.lineNet(l)), tombol('Hapus', 'hapus', i)]);
      const total = keranjang.reduce((s, l) => s + DTK.rules.lineNet(l), 0);
      return `<div class="card"><form class="toolbar tambah">
          <select class="field" name="sku" aria-label="Barang" required>${opsi(produk)}</select>
          <input class="field" type="number" name="qty" min="0" step="any" value="1" aria-label="Jumlah" required>
          <button class="btn secondary">Tambah</button></form>
          ${table(['Barang', 'Jumlah', 'Harga', 'Total', ''], rows)}
          <div class="total-line grand"><span>Total</span><span>${money(total)}</span></div></div>
        <div class="card"><form class="toolbar bayar">
          <select class="field" name="pelangganId" aria-label="Pelanggan" required><option value="">Pilih pelanggan…</option>${opsi(state.pelanggan.map((p) => [p.id, p.nama]))}</select>
          <select class="field" name="metode" aria-label="Metode bayar">${opsi([['Tunai', 'Tunai'], ['Transfer', 'Transfer']])}</select>
          <button class="btn">Bayar penuh</button></form></div>`;
    },
    bind(root, state, ctx) {
      const kirim = (kelas, fn) => root.querySelector(kelas).addEventListener('submit', (e) => {
        e.preventDefault();
        try { fn(new FormData(e.target)); } catch (err) { ctx.toast(err.message); }
      });
      DTK.ui.onAksi(root, ctx, { hapus(i) { keranjang.splice(Number(i), 1); ctx.go('kasir'); } });
      kirim('.tambah', (fd) => {
        keranjang.push(DTK.ops.baris(state, { sku: fd.get('sku'), qty: Number(fd.get('qty')) }));
        ctx.go('kasir');
      });
      kirim('.bayar', (fd) => {
        const no = DTK.ops.kasir(state, { pelangganId: fd.get('pelangganId'), lines: keranjang, metode: fd.get('metode') }, ctx.pelaku);
        keranjang = [];
        ctx.save();
        ctx.toast(`${no} lunas`);
      });
    },
  });
})();
