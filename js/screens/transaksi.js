DTK.screens.push({
  id: 'transaksi',
  judul: 'Transaksi',
  refs: { R: ['R-016', 'R-018', 'R-020', 'R-024', 'R-025', 'R-027', 'R-078'], Q: ['Q-08', 'Q-09', 'Q-13'] },
  hiddenFor: ['gudang'],
  render(state) {
    const { esc, money, table, tombol, tanggal, pelanggan, usulan } = DTK.ui;
    const rows = [...state.transaksi].reverse().map((t) => {
      const { total } = DTK.rules.docTotal(t);
      const retur = state.retur.filter((r) => r.transaksi === t.nomor);
      const bayar = DTK.rules.balance({ total, payments: state.pembayaran.filter((p) => p.transaksi === t.nomor), returs: retur.filter((r) => r.status === 'berlaku') });
      const batal = t.status === 'batal';
      const menunggu = t.batalStatus === 'menunggu';
      const aksi = [];
      if (!batal && !menunggu) {
        if (t.lines.some((l) => DTK.rules.remainingToDeliver(l) > 0)) aksi.push(tombol('Serah terima di toko', 'serah', t.nomor));
        if (t.lines.some((l, i) => DTK.ops.bisaRetur(state, t, i) > 0)) aksi.push(tombol('Ajukan retur', 'retur', t.nomor));
        if (DTK.rules.canCancel(t) && !retur.some((r) => r.status === 'menunggu')) aksi.push(tombol('Ajukan batal', 'batal', t.nomor));
      }
      const status = batal ? `Batal: ${esc(t.alasanBatal)}` : menunggu ? `Menunggu batal: ${esc(t.alasanBatal)}` : esc(bayar.status);
      return [
        `${esc(t.nomor)}<br>${tanggal(t.dibuat)}<br>${esc(t.sumber)} ${esc(t.penawaran)}`,
        esc(pelanggan(state, t.pelangganId)?.nama),
        [
          ...t.lines.map((l) => `${esc(l.nama)} × ${esc(l.qty)} @ ${money(l.harga)} (keluar ${esc(l.terkirim)}${l.diretur ? `, retur ${esc(l.diretur)}` : ''})`),
          ...retur.map((r) => `${esc(r.id)}: ${esc(r.nama)} × ${esc(r.qty)}, ${esc(r.kondisi)}, ${money(r.nilai)} (${esc(r.status)})`),
        ].join('<br>'),
        `${money(total)}${bayar.refund && !batal ? `<br>Pengembalian ${money(bayar.refund)}` : ''}`,
        tanggal(t.jatuhTempo),
        `<span class="pill${menunggu || batal ? ' pending' : ''}">${status}</span>`,
        aksi.slice(0, 2).join(' '),
      ];
    });
    return `<div class="toolbar">${tombol('+ Transaksi', 'baru', '')} ${usulan('Q-09')}</div>
      <div class="card">${table(['Nomor', 'Pelanggan', 'Barang', 'Total', 'Jatuh tempo', 'Status', 'Aksi'], rows, { angka: [3], klik: [...state.transaksi].reverse().map((t) => DTK.rute.tulis('transaksi', t.nomor)) })}</div>`;
  },
  bind(root, state, ctx) {
    const { onAksi, openForm, formDokumen, opsi, esc, usulan } = DTK.ui;
    const trx = (no) => state.transaksi.find((t) => t.nomor === no);
    const lokasi = () => `<label>Lokasi<select class="field" name="lokasi">${opsi(state.lokasi.map((l) => [l, l]))}</select></label>`;
    // Pesan tampil di toast dan di dalam dialog; dialog tetap terbuka.
    const coba = (fn) => (fd) => {
      try { fn(fd); } catch (err) { ctx.toast(err.message); throw err; }
      ctx.save();
    };
    onAksi(root, ctx, {
      baru() {
        const sumber = `<label>Sumber<select class="field" name="sumber">${opsi(['toko', 'telepon', 'sales', 'proyek'].map((s) => [s, s]))}</select></label>`;
        formDokumen(state, 'Transaksi baru', sumber, 30, 'Jatuh tempo (hari)', (data, fd) => {
          DTK.ops.buatTransaksi(state, { ...data, sumber: fd.get('sumber') }, new Date());
          ctx.save();
        });
      },
      serah(no) {
        const t = trx(no);
        const isian = t.lines.map((l, i) => {
          const sisa = DTK.rules.remainingToDeliver(l);
          return sisa > 0 ? `<label>${esc(l.nama)} (sisa ${esc(sisa)} ${esc(l.satuan)})<input class="field" type="number" min="0" step="any" name="q${i}"></label>` : '';
        }).join('');
        openForm(`Serah terima ${no}`, lokasi() + isian, coba((fd) => {
          DTK.ops.serahTerima(state, no, t.lines.map((l, i) => Number(fd.get(`q${i}`))), fd.get('lokasi'), ctx.pelaku);
        }));
      },
      retur(no) {
        const t = trx(no);
        const baris = t.lines.map((l, i) => [i, `${l.nama} (maks ${DTK.ops.bisaRetur(state, t, i)})`]).filter(([i]) => DTK.ops.bisaRetur(state, t, i) > 0);
        openForm(`Retur ${no}`, `<label>Baris<select class="field" name="baris">${opsi(baris)}</select></label>
          <label>Jumlah<input class="field" type="number" min="0" step="any" name="qty" required></label>
          <label>Kondisi<select class="field" name="kondisi">${opsi([['layak', 'Layak jual'], ['rusak', 'Rusak']])}</select></label>
          ${lokasi()}<label>Alasan<input class="field" name="alasan"></label>${usulan('Q-13')}`, coba((fd) => {
          DTK.ops.ajukanRetur(state, no, { baris: Number(fd.get('baris')), qty: Number(fd.get('qty')), kondisi: fd.get('kondisi'), lokasi: fd.get('lokasi'), alasan: fd.get('alasan') }, ctx.pelaku);
        }));
      },
      batal(no) {
        openForm(`Batal ${no}`, `<label>Alasan<input class="field" name="alasan" required></label>${usulan('Q-13')}`, coba((fd) => {
          DTK.ops.ajukanBatal(state, no, fd.get('alasan'), ctx.pelaku);
        }));
      },
    });
  },
});
