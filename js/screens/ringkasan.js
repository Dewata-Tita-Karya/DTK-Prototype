DTK.screens.push({
  id: 'ringkasan',
  bagian: 'Pemilik',
  judul: 'Ringkasan',
  refs: { R: ['R-059'], Q: ['Q-06'] },
  hiddenFor: ['gudang'],
  render(state) {
    const { esc, money, table, tanggal, pelanggan, usulan } = DTK.ui;
    const BATAS = 10; // Usulan — Q-06
    const aktif = state.transaksi.filter((t) => t.status !== 'batal');
    const kini = DTK.rules.witaParts(new Date());
    const jual = (kunci) => aktif.filter((t) => {
      const w = DTK.rules.witaParts(new Date(t.dibuat));
      return kunci.every((k) => w[k] === kini[k]);
    }).reduce((s, t) => s + DTK.rules.docTotal(t).total, 0);
    const stat = (label, nilai) => `<div class="card"><div class="stat-label">${label}</div><div class="stat-value">${esc(nilai)}</div></div>`;
    const kartu = (judul, isi) => `<div class="card"><h3 class="section-title">${judul}</h3>${isi}</div>`;

    const terbaru = [...aktif].sort((a, b) => b.dibuat.localeCompare(a.dibuat)).slice(0, 5).map((t) => [
      esc(t.nomor), tanggal(t.dibuat), esc(pelanggan(state, t.pelangganId)?.nama), money(DTK.rules.docTotal(t).total),
    ]);

    const kali = new Map();
    for (const t of aktif) {
      for (const sku of new Set(t.lines.map((l) => l.sku).filter(Boolean))) kali.set(sku, (kali.get(sku) || 0) + 1);
    }
    const laris = [...kali].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([sku, n]) => {
      const p = state.products.find((x) => x.sku === sku);
      return [esc(p ? DTK.namaProduk(p) : sku), esc(n)];
    });

    const permintaan = state.permintaan.filter((m) => m.status === 'baru').map((m) => [
      esc(m.ref), tanggal(m.waktu), esc(m.pelanggan.nama),
    ]);

    const berStok = state.products.filter((p) => p.berStok);
    const jumlah = (p, lok) => state.stock[DTK.rules.stockKey(lok, p.sku)] || 0;
    // Satuan berbeda tidak dijumlahkan jadi satu.
    const perSatuan = [...new Set(berStok.map((p) => p.satuan))].map((satuan) => [
      esc(satuan),
      ...state.lokasi.map((lok) => esc(DTK.rules.q2(berStok.filter((p) => p.satuan === satuan).reduce((s, p) => s + jumlah(p, lok), 0)).toLocaleString('id-ID'))),
    ]);
    const tipis = berStok.flatMap((p) => state.lokasi.filter((lok) => jumlah(p, lok) <= BATAS)
      .map((lok) => [esc(DTK.namaProduk(p)), esc(lok), esc(`${jumlah(p, lok)} ${p.satuan}`)]));

    return `<div class="grid stats">${stat('Penjualan kotor hari ini', money(jual(['year', 'month', 'day'])))}${stat('Penjualan kotor bulan ini', money(jual(['year', 'month'])))}${stat('Permintaan belum ditindaklanjuti', permintaan.length)}</div>
      ${kartu('Transaksi terbaru', table(['Nomor', 'Tanggal', 'Pelanggan', 'Total'], terbaru))}
      ${kartu('Produk paling sering terjual', table(['Barang', 'Jumlah transaksi'], laris))}
      ${kartu('Permintaan belum ditindaklanjuti', table(['Referensi', 'Masuk', 'Nama'], permintaan))}
      ${kartu('Stok per lokasi', table(['Satuan', ...state.lokasi], perSatuan))}
      ${kartu(`Stok hampir habis (≤ ${BATAS}) ${usulan('Q-06')}`, table(['Barang', 'Lokasi', 'Sisa'], tipis))}`;
  },
});
