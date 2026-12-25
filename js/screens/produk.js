DTK.screens.push({
  id: 'produk',
  judul: 'Produk',
  refs: { R: ['R-020', 'R-033', 'R-034'], Q: ['Q-13'] },
  render(state, ctx) {
    const { esc, money, table, tombol, tanggal } = DTK.ui;
    const harga = DTK.rules.canSee(ctx.role, 'harga');
    const beli = DTK.rules.canSee(ctx.role, 'hargaBeli');
    const induk = new Map();
    for (const p of state.products) {
      const k = `${p.induk}|${p.merek}`;
      if (!induk.has(k)) induk.set(k, []);
      induk.get(k).push(p);
    }
    const kartu = [...induk.values()].map((skus) => {
      const p = skus[0];
      const head = ['SKU', 'Diameter', 'Panjang', 'Kelas', 'Satuan'];
      if (harga) head.push('Harga jual', 'Aksi');
      if (beli) head.splice(head.indexOf('Aksi'), 0, 'Harga beli');
      const rows = skus.map((x) => {
        const r = [x.sku, x.diameter, x.panjang, x.kelas, x.satuan].map(esc);
        if (harga) r.push(money(x.hargaJual));
        if (beli) r.push(money(x.hargaBeli));
        if (harga) r.push(tombol('Ubah harga', 'harga', x.sku));
        return r;
      });
      return `<div class="card"><h3 class="section-title">${esc(p.induk)} — ${esc(p.merek)}</h3>
        <p>Kategori ${esc(p.kategori)} · Jenis ${esc(p.jenis)} · Bahan ${esc(p.bahan)}${p.berStok ? '' : ' · Jasa, tanpa stok'}</p>
        ${table(head, rows, { klik: skus.map((x) => DTK.rute.tulis('produk', x.sku)) })}</div>`;
    }).join('');
    if (!harga) return kartu;
    const riwayat = [...state.hargaLog].reverse().filter((h) => beli || h.field !== 'hargaBeli').map((h) => [
      tanggal(h.waktu), esc(h.sku), h.field === 'hargaBeli' ? 'Harga beli' : 'Harga jual', money(h.lama), money(h.baru), esc(h.alasan), esc(h.oleh),
    ]);
    return `${kartu}<div class="card"><h3 class="section-title">Riwayat harga</h3>${table(['Tanggal', 'SKU', 'Harga', 'Lama', 'Baru', 'Alasan', 'Oleh'], riwayat)}</div>`;
  },
  bind(root, state, ctx) {
    const { onAksi, openForm, opsi } = DTK.ui;
    onAksi(root, ctx, {
      harga(sku) {
        openForm(`Ubah harga ${sku}`, `<label>Harga yang diubah<select class="field" name="field">${opsi([['hargaJual', 'Harga jual'], ['hargaBeli', 'Harga beli']])}</select></label>
          <label>Harga baru (Rp)<input class="field" type="number" min="0" step="1" name="baru" required></label>
          <label>Alasan<input class="field" name="alasan" required></label>`, (fd) => {
          try {
            DTK.ops.ubahHarga(state, sku, fd.get('field'), Number(fd.get('baru')), fd.get('alasan'), ctx.pelaku);
          } catch (err) { ctx.toast(err.message); throw err; }
          ctx.save();
        });
      },
    });
  },
});
