var DTK = window.DTK = window.DTK || {};

// Operasi atas State, tanpa DOM. Semua bersifat atomik: bila melempar Error, state tidak berubah.
(() => {
  const R = DTK.rules;
  const HARI = 86400000;

  const atomik = (fn) => (state, ...args) => {
    const draf = structuredClone(state);
    const hasil = fn(draf, ...args);
    Object.assign(state, draf);
    return hasil;
  };
  const cari = (list, kunci, nilai) => {
    const x = list.find((d) => d[kunci] === nilai);
    if (!x) throw new Error(`${nilai} tidak ditemukan`);
    return x;
  };
  const nomor = (kode, list, now) => R.nextNumber(kode, now, list.map((d) => d.nomor));
  const tambahHari = (now, hari) => {
    if (!Number.isInteger(hari) || hari < 0 || hari > 3650) throw new Error('Jumlah hari tidak sah');
    return new Date(now.getTime() + hari * HARI).toISOString();
  };
  const rupiahSah = (n) => Number.isInteger(n) && n >= 0;

  // input: { sku, qty, harga?, diskonBaris?, nama?, satuan? }; sku kosong = baris bebas.
  function baris(state, input) {
    const p = input.sku ? cari(state.products, 'sku', input.sku) : null;
    const nama = p ? DTK.namaProduk(p) : String(input.nama || '').trim();
    const satuan = p ? p.satuan : input.satuan || 'pcs';
    const harga = input.harga ?? p?.hargaJual;
    const diskonBaris = input.diskonBaris || 0;
    if (!nama) throw new Error('Nama baris bebas wajib');
    if (!R.isValidQty(input.qty, satuan)) throw new Error(`Jumlah tidak sah: ${nama}`);
    if (!rupiahSah(harga)) throw new Error(`Harga tidak sah: ${nama}`);
    const line = { sku: p ? p.sku : null, nama, satuan, qty: input.qty, harga, diskonBaris: 0, terkirim: 0, diretur: 0 };
    if (!rupiahSah(diskonBaris) || diskonBaris > R.lineNet(line)) throw new Error(`Diskon baris tidak sah: ${nama}`);
    return { ...line, diskonBaris };
  }

  // data: { pelangganId, lines (sudah jadi), diskon, ppnRate, biaya }
  function isiDokumen(state, data) {
    cari(state.pelanggan, 'id', data.pelangganId);
    if (!data.lines.length) throw new Error('Minimal satu baris');
    const d = {
      pelangganId: data.pelangganId,
      lines: data.lines.map((l) => ({ ...l, terkirim: 0, diretur: 0 })),
      diskon: data.diskon || 0,
      ppnRate: data.ppnRate || 0,
      biaya: data.biaya || 0,
    };
    const { subtotal } = R.docTotal(d);
    if (!rupiahSah(d.diskon) || d.diskon > subtotal) throw new Error('Diskon dokumen tidak sah');
    if (!rupiahSah(d.biaya)) throw new Error('Biaya tambahan tidak sah');
    return d;
  }

  function buatPenawaran(state, data, now) {
    const p = {
      nomor: nomor('PNW', state.penawaran, now), ...isiDokumen(state, data), lokasiKirim: data.lokasiKirim || '',
      status: 'Draf', dibuat: now.toISOString(), berlakuSampai: tambahHari(now, data.hari ?? 7),
    };
    state.penawaran.push(p);
    return p;
  }

  function buatTransaksi(state, data, now) {
    if (!['penawaran', 'toko', 'telepon', 'sales', 'proyek'].includes(data.sumber)) throw new Error('Sumber tidak sah');
    const t = {
      nomor: nomor('TRX', state.transaksi, now), sumber: data.sumber, penawaran: data.penawaran || null,
      ...isiDokumen(state, data), dibuat: now.toISOString(), jatuhTempo: tambahHari(now, data.hari ?? 30),
      status: 'aktif', alasanBatal: null, batalStatus: null,
    };
    state.transaksi.push(t);
    return t;
  }

  function ambilPermintaan(state, ref) {
    const m = cari(state.permintaan, 'ref', ref);
    if (m.status !== 'baru') throw new Error('Permintaan sudah diproses');
    let p = state.pelanggan.find((x) => x.telepon === m.pelanggan.telepon && x.nama === m.pelanggan.nama);
    if (!p) {
      const max = Math.max(0, ...state.pelanggan.map((x) => Number(x.id.split('-')[1]) || 0));
      p = { id: `PLG-${max + 1}`, ...m.pelanggan };
      state.pelanggan.push(p);
    }
    m.status = 'diproses';
    return { pelangganId: p.id, lines: m.lines.map((l) => baris(state, { sku: l.sku, qty: l.qty })) };
  }

  function mutasi(state, m, now) {
    state.stock = R.applyMutation(state.stock, m);
    state.mutasi.push({ id: `MT-${state.mutasi.length + 1}`, tujuan: null, ...m, waktu: now.toISOString(), status: 'berlaku' });
  }
  // Baris bebas dan jasa tidak punya stok.
  const berStok = (state, sku) => !!state.products.find((p) => p.sku === sku)?.berStok;

  function trxAktif(state, no) {
    const t = cari(state.transaksi, 'nomor', no);
    if (t.status === 'batal') throw new Error('Transaksi sudah batal');
    if (t.batalStatus === 'menunggu') throw new Error('Pembatalan sedang menunggu persetujuan');
    return t;
  }

  // qtys sejajar dengan t.lines; 0 berarti baris dilewati. alasan = nomor SJ bila dari surat jalan.
  function serahTerima(state, no, qtys, lokasi, pelaku, now, alasan = `Serah terima ${no}`) {
    const t = trxAktif(state, no);
    if (!state.lokasi.includes(lokasi)) throw new Error('Lokasi tidak sah');
    let ada = false;
    t.lines.forEach((l, i) => {
      const qty = qtys[i] || 0;
      if (qty === 0) return;
      if (!R.isValidQty(qty, l.satuan)) throw new Error(`Jumlah tidak sah: ${l.nama}`);
      if (qty > R.remainingToDeliver(l)) throw new Error(`Melebihi sisa kirim: ${l.nama}`);
      if (berStok(state, l.sku)) mutasi(state, { jenis: 'jual', sku: l.sku, lokasi, qty, alasan, trx: no, oleh: pelaku.nama, olehPeran: pelaku.peran }, now);
      l.terkirim = R.q2(l.terkirim + qty);
      ada = true;
    });
    if (!ada) throw new Error('Isi jumlah yang diserahkan');
  }

  const returMenunggu = (state, no) => state.retur.filter((r) => r.transaksi === no && r.status === 'menunggu');

  // Jumlah yang masih bisa diajukan retur: terkirim − diretur − yang sedang menunggu.
  function bisaRetur(state, t, i) {
    const antre = returMenunggu(state, t.nomor).filter((r) => r.baris === i).reduce((s, r) => s + r.qty, 0);
    return R.q2(R.maxRetur(t.lines[i]) - antre);
  }

  function cekBatal(state, t) {
    if (t.status === 'batal') throw new Error('Transaksi sudah batal');
    if (!R.canCancel(t)) throw new Error('Transaksi dengan retur tidak bisa dibatalkan');
    if (returMenunggu(state, t.nomor).length) throw new Error('Ada retur yang menunggu persetujuan');
  }

  // R-025: stok keluar kembali, pembayaran dibalik dengan catatan, tidak dihapus.
  function applyBatal(state, no, pelaku, now) {
    const t = cari(state.transaksi, 'nomor', no);
    cekBatal(state, t);
    const keluar = state.mutasi.filter((m) => m.jenis === 'jual' && m.status === 'berlaku'
      && (m.trx === no || state.suratJalan.some((s) => s.nomor === m.alasan && s.transaksi === no)));
    for (const m of keluar) mutasi(state, { jenis: 'retur', sku: m.sku, lokasi: m.lokasi, qty: m.qty, alasan: `Batal ${no}`, trx: no, oleh: pelaku.nama, olehPeran: pelaku.peran }, now);
    for (const p of state.pembayaran.filter((x) => x.transaksi === no && x.jumlah > 0)) {
      state.pembayaran.push({ nomor: nomor('PMB', state.pembayaran, now), transaksi: no, metode: 'Pembalik', jumlah: -p.jumlah, catatan: `Pembalik ${p.nomor}`, dibuat: now.toISOString() });
    }
    t.status = 'batal';
    t.batalStatus = null;
  }

  function ajukanBatal(state, no, alasan, pelaku, now) {
    const t = trxAktif(state, no);
    if (!String(alasan || '').trim()) throw new Error('Alasan wajib diisi');
    cekBatal(state, t);
    t.alasanBatal = alasan.trim();
    t.batalOleh = pelaku.nama;
    if (R.needsApproval(pelaku.peran, 'batal')) t.batalStatus = 'menunggu';
    else applyBatal(state, no, pelaku, now);
  }

  function applyRetur(state, id, pelaku, now) {
    const r = cari(state.retur, 'id', id);
    if (r.status !== 'menunggu') throw new Error('Retur sudah diproses');
    const t = cari(state.transaksi, 'nomor', r.transaksi);
    const l = t.lines[r.baris];
    if (t.status === 'batal' || r.qty > R.maxRetur(l)) throw new Error('Retur melebihi jumlah terkirim');
    l.diretur = R.q2(l.diretur + r.qty);
    if (r.kondisi === 'layak' && berStok(state, r.sku)) mutasi(state, { jenis: 'retur', sku: r.sku, lokasi: r.lokasi, qty: r.qty, alasan: r.id, trx: r.transaksi, oleh: pelaku.nama, olehPeran: pelaku.peran }, now);
    r.status = 'berlaku';
  }

  function ajukanRetur(state, no, { baris: i, qty, kondisi, lokasi, alasan }, pelaku, now) {
    const t = trxAktif(state, no);
    const l = t.lines[i];
    if (!l) throw new Error('Baris tidak sah');
    if (!R.isValidQty(qty, l.satuan) || qty > bisaRetur(state, t, i)) throw new Error('Jumlah retur melebihi yang terkirim atau tidak sah');
    if (!['layak', 'rusak'].includes(kondisi)) throw new Error('Kondisi tidak sah');
    if (!state.lokasi.includes(lokasi)) throw new Error('Lokasi tidak sah');
    const { subtotal, dpp } = R.docTotal(t);
    // shortcut: id dari jumlah retur; pakai nomor maksimum bila retur bisa dihapus
    const r = {
      id: `RT-${state.retur.length + 1}`, transaksi: no, baris: i, sku: l.sku, nama: l.nama, qty, kondisi, lokasi,
      nilai: R.returValue(l, qty, t.ppnRate, subtotal ? dpp / subtotal : 1),
      alasan: String(alasan || '').trim(), oleh: pelaku.nama, olehPeran: pelaku.peran, waktu: now.toISOString(), status: 'menunggu',
    };
    state.retur.push(r);
    if (!R.needsApproval(pelaku.peran, 'retur')) applyRetur(state, r.id, pelaku, now);
    return r;
  }

  // Tagihan satu transaksi; yang batal tidak punya sisa maupun pengembalian.
  function tagihan(state, t) {
    const { total } = R.docTotal(t);
    const b = R.balance({
      total,
      payments: state.pembayaran.filter((p) => p.transaksi === t.nomor),
      returs: state.retur.filter((r) => r.transaksi === t.nomor && r.status === 'berlaku'),
    });
    return t.status === 'batal' ? { total, dibayar: b.dibayar, sisa: 0, refund: 0, status: 'Batal' } : { total, ...b };
  }

  function terbitkanInvoice(state, no, now) {
    trxAktif(state, no);
    if (state.invoice.some((i) => i.transaksi === no)) throw new Error('Invoice sudah diterbitkan');
    const inv = { nomor: nomor('INV', state.invoice, now), transaksi: no, dibuat: now.toISOString() };
    state.invoice.push(inv);
    return inv;
  }

  function bayar(state, no, { metode, jumlah, catatan }, now) {
    const t = trxAktif(state, no);
    if (!['Tunai', 'Transfer', 'DP', 'Termin', 'Tempo'].includes(metode)) throw new Error('Metode bayar tidak sah');
    if (!Number.isSafeInteger(jumlah) || jumlah <= 0) throw new Error('Jumlah harus rupiah bulat lebih dari 0');
    if (jumlah > tagihan(state, t).sisa) throw new Error('Jumlah melebihi sisa tagihan');
    const p = { nomor: nomor('PMB', state.pembayaran, now), transaksi: no, metode, jumlah, catatan: String(catatan || '').trim(), dibuat: now.toISOString() };
    state.pembayaran.push(p);
    return p;
  }

  // R-039/R-079: serah terima bernomor SJ; batasnya dijaga serahTerima.
  function buatSuratJalan(state, no, qtys, lokasi, { sopir, kendaraan }, pelaku, now) {
    const sj = {
      nomor: nomor('SJ', state.suratJalan, now), transaksi: no, lokasi, dibuat: now.toISOString(),
      sopir: String(sopir || '').trim(), kendaraan: String(kendaraan || '').trim(),
    };
    serahTerima(state, no, qtys, lokasi, pelaku, now, sj.nomor);
    sj.lines = cari(state.transaksi, 'nomor', no).lines
      .map((l, i) => ({ sku: l.sku, nama: l.nama, satuan: l.satuan, qty: qtys[i] || 0 }))
      .filter((l) => l.qty);
    state.suratJalan.push(sj);
    return sj;
  }

  // Mutasi manual; jual dan retur hanya lahir dari transaksi.
  function catatMutasi(state, { jenis, sku, lokasi, tujuan, qty, alasan }, pelaku, now) {
    if (!['datang', 'pindah', 'rusak_hilang', 'koreksi'].includes(jenis)) throw new Error('Jenis mutasi tidak sah');
    const p = cari(state.products, 'sku', sku);
    if (!p.berStok) throw new Error('Barang ini tidak berstok');
    if (!state.lokasi.includes(lokasi)) throw new Error('Lokasi tidak sah');
    if (jenis === 'pindah' && !state.lokasi.includes(tujuan)) throw new Error('Lokasi tujuan wajib');
    if (!R.isValidQty(jenis === 'koreksi' ? Math.abs(qty) : qty, p.satuan)) throw new Error('Jumlah tidak sah');
    const m = { jenis, sku, lokasi, tujuan: jenis === 'pindah' ? tujuan : null, qty, alasan: String(alasan || '').trim(), oleh: pelaku.nama, olehPeran: pelaku.peran };
    if (['rusak_hilang', 'koreksi'].includes(jenis) && !m.alasan) throw new Error('Alasan wajib diisi');
    if (!R.needsApproval(pelaku.peran, jenis)) return mutasi(state, m, now);
    R.applyMutation(state.stock, m); // tolak sejak diajukan bila stok tidak cukup
    state.mutasi.push({ id: `MT-${state.mutasi.length + 1}`, ...m, waktu: now.toISOString(), status: 'menunggu' });
  }

  // R-034; dokumen lama memegang salinan harganya sendiri (R-020).
  function ubahHarga(state, sku, field, baru, alasan, pelaku, now) {
    if (!['pemilik', 'admin'].includes(pelaku.peran)) throw new Error('Peran ini tidak boleh mengubah harga');
    if (!['hargaJual', 'hargaBeli'].includes(field)) throw new Error('Jenis harga tidak sah');
    const p = cari(state.products, 'sku', sku);
    if (!rupiahSah(baru)) throw new Error('Harga tidak sah');
    if (baru === p[field]) throw new Error('Harga tidak berubah');
    if (!String(alasan || '').trim()) throw new Error('Alasan wajib diisi');
    state.hargaLog.push({ sku, field, lama: p[field], baru, alasan: alasan.trim(), oleh: pelaku.nama, olehPeran: pelaku.peran, waktu: now.toISOString() });
    p[field] = baru;
  }

  // Antrean persetujuan. jenis: 'batal' (id = nomor transaksi), 'retur', atau 'mutasi'.
  function antrean(state, jenis, id, pelaku) {
    const x = jenis === 'batal' ? cari(state.transaksi, 'nomor', id) : cari(state[jenis], 'id', id);
    if (!R.canApprove(pelaku.peran, jenis === 'mutasi' ? x.jenis : jenis)) throw new Error('Peran ini tidak boleh menyetujui');
    if ((jenis === 'batal' ? x.batalStatus : x.status) !== 'menunggu') throw new Error('Pengajuan sudah diproses');
    return x;
  }

  function setujui(state, jenis, id, pelaku, now) {
    const x = antrean(state, jenis, id, pelaku);
    if (jenis === 'batal') return applyBatal(state, id, pelaku, now);
    if (jenis === 'retur') return applyRetur(state, id, pelaku, now);
    state.stock = R.applyMutation(state.stock, x);
    x.status = 'berlaku';
  }

  function tolak(state, jenis, id, pelaku) {
    const x = antrean(state, jenis, id, pelaku);
    x[jenis === 'batal' ? 'batalStatus' : 'status'] = 'ditolak';
  }

  // R-056: hanya pemilik yang mengatur akses.
  function ubahPeran(state, id, peran, pelaku) {
    if (pelaku.peran !== 'pemilik') throw new Error('Hanya pemilik yang boleh mengubah peran');
    if (!peran.length || !peran.every((p) => ['pemilik', 'admin', 'gudang'].includes(p))) throw new Error('Pilih minimal satu peran');
    cari(state.akun, 'id', id).peran = peran;
    if (!state.akun.some((a) => a.peran.includes('pemilik'))) throw new Error('Harus ada minimal satu akun Pemilik');
  }

  DTK.ops = {
    setujui: atomik((s, jenis, id, pelaku, now = new Date()) => setujui(s, jenis, id, pelaku, now)),
    tolak: atomik(tolak),
    ubahPeran: atomik(ubahPeran),
    buatSuratJalan: atomik((s, no, qtys, lokasi, kirim, pelaku, now = new Date()) => buatSuratJalan(s, no, qtys, lokasi, kirim, pelaku, now)),
    catatMutasi: atomik((s, data, pelaku, now = new Date()) => catatMutasi(s, data, pelaku, now)),
    ubahHarga: atomik((s, sku, field, baru, alasan, pelaku, now = new Date()) => ubahHarga(s, sku, field, baru, alasan, pelaku, now)),
    tagihan,
    terbitkanInvoice: atomik((s, no, now = new Date()) => terbitkanInvoice(s, no, now)),
    bayar: atomik((s, no, data, now = new Date()) => bayar(s, no, data, now)),
    baris,
    bisaRetur,
    buatPenawaran: atomik(buatPenawaran),
    buatTransaksi: atomik(buatTransaksi),
    permintaanKePenawaran: atomik((s, ref, now = new Date()) => buatPenawaran(s, ambilPermintaan(s, ref), now)),
    permintaanKeTransaksi: atomik((s, ref, sumber, now = new Date()) => buatTransaksi(s, { ...ambilPermintaan(s, ref), sumber }, now)),
    ubahStatusPenawaran: atomik((s, no, status) => {
      const p = cari(s.penawaran, 'nomor', no);
      const boleh = { Draf: ['Terkirim'], Terkirim: ['Disetujui', 'Ditolak'] }[p.status] || [];
      if (!boleh.includes(status)) throw new Error('Perubahan status tidak sah');
      p.status = status;
    }),
    salinPenawaran: atomik((s, no, now = new Date()) => {
      const p = cari(s.penawaran, 'nomor', no);
      return buatPenawaran(s, structuredClone({ ...p, hari: 7 }), now);
    }),
    penawaranKeTransaksi: atomik((s, no, now = new Date()) => {
      const p = cari(s.penawaran, 'nomor', no);
      if (p.status !== 'Disetujui') throw new Error('Penawaran belum disetujui');
      if (s.transaksi.some((t) => t.penawaran === no && t.status !== 'batal')) throw new Error('Penawaran sudah jadi transaksi');
      return buatTransaksi(s, structuredClone({ pelangganId: p.pelangganId, lines: p.lines, diskon: p.diskon, ppnRate: p.ppnRate, biaya: p.biaya, sumber: 'penawaran', penawaran: no }), now);
    }),
    serahTerima: atomik((s, no, qtys, lokasi, oleh, now = new Date(), alasan) => serahTerima(s, no, qtys, lokasi, oleh, now, alasan)),
    ajukanBatal: atomik((s, no, alasan, pelaku, now = new Date()) => ajukanBatal(s, no, alasan, pelaku, now)),
    applyBatal: atomik((s, no, oleh, now = new Date()) => applyBatal(s, no, oleh, now)),
    ajukanRetur: atomik((s, no, data, pelaku, now = new Date()) => ajukanRetur(s, no, data, pelaku, now)),
    applyRetur: atomik((s, id, oleh, now = new Date()) => applyRetur(s, id, oleh, now)),
    // Kasir: transaksi toko + serah terima penuh + bayar penuh dalam satu langkah (R-029).
    kasir: atomik((s, { pelangganId, lines, metode }, oleh, now = new Date()) => {
      if (!['Tunai', 'Transfer'].includes(metode)) throw new Error('Metode bayar tidak sah');
      const t = buatTransaksi(s, { pelangganId, lines, sumber: 'toko' }, now);
      serahTerima(s, t.nomor, t.lines.map((l) => l.qty), 'Toko', oleh, now);
      const { total } = R.docTotal(t);
      if (total > 0) s.pembayaran.push({ nomor: nomor('PMB', s.pembayaran, now), transaksi: t.nomor, metode, jumlah: total, catatan: 'Kasir', dibuat: now.toISOString() });
      return t.nomor;
    }),
  };
})();
