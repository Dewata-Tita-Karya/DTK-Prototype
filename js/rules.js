var DTK = (typeof window !== 'undefined' ? window : globalThis).DTK = (typeof window !== 'undefined' ? window : globalThis).DTK || {};

DTK.rules = {
  // Qty harus terbatas dan >0; meter boleh 2 desimal, satuan lain bilangan bulat.
  isValidQty(qty, satuan) {
    if (!Number.isFinite(qty) || qty <= 0) return false;
    if (satuan === 'meter') return Math.abs(qty * 100 - Math.round(qty * 100)) < 1e-9;
    return Number.isInteger(qty);
  },

  // Dua desimal untuk jumlah stok/qty; menghilangkan drift float (0.3 - 0.1 - 0.2).
  q2(x) {
    return Math.round(x * 100) / 100;
  },

  lineNet(line) {
    // qty dikali 100 dulu agar harga × qty desimal tidak menghasilkan pecahan float.
    return Math.round(Math.round(line.qty * 100) * line.harga / 100 - line.diskonBaris);
  },

  docTotal({ lines, diskon, ppnRate, biaya }) {
    if (![0, 11, 12].includes(ppnRate)) throw new Error('PPN tidak sah');
    const subtotal = lines.reduce((sum, l) => sum + DTK.rules.lineNet(l), 0);
    const dpp = subtotal - diskon;
    const ppn = Math.round((dpp * ppnRate) / 100);
    const total = dpp + ppn + biaya;
    return { subtotal, diskon, dpp, ppn, biaya, total };
  },

  // faktor = dpp / subtotal dokumen, agar diskon tingkat dokumen ikut terbagi.
  returValue(line, qty, ppnRate, faktor = 1) {
    return Math.round((qty * DTK.rules.lineNet(line)) / line.qty * faktor * (1 + ppnRate / 100));
  },

  balance({ total, payments, returs }) {
    const dibayar = payments.reduce((sum, p) => sum + p.jumlah, 0);
    const retur = returs.reduce((sum, r) => sum + r.nilai, 0);
    const raw = total - dibayar - retur;
    const sisa = Math.max(0, raw);
    const refund = Math.max(0, -raw);
    const status = sisa === 0 ? 'Lunas' : dibayar > 0 ? 'Sebagian' : 'Belum bayar';
    return { dibayar, sisa, refund, status };
  },

  MUTATION_TYPES: ['datang', 'jual', 'pindah', 'rusak_hilang', 'koreksi', 'retur'],

  stockKey(lokasi, sku) {
    return `${lokasi}|${sku}`;
  },

  // Salinan baru; masukan tidak diubah. Hasil yang negatif ditolak (R-040).
  applyMutation(stock, m) {
    const R = DTK.rules;
    if (!R.MUTATION_TYPES.includes(m.jenis)) throw new Error('Jenis mutasi tidak sah');
    const koreksi = m.jenis === 'koreksi';
    if (!Number.isFinite(m.qty) || (koreksi ? m.qty === 0 : m.qty <= 0)) throw new Error('Qty tidak sah');

    const out = { ...stock };
    const key = R.stockKey(m.lokasi, m.sku);
    const cur = (k) => out[k] || 0;
    if (m.jenis === 'pindah') {
      if (!m.tujuan) throw new Error('Lokasi tujuan wajib');
      if (m.tujuan === m.lokasi) throw new Error('Lokasi tujuan sama');
      const dari = R.stockKey(m.lokasi, m.sku);
      const ke = R.stockKey(m.tujuan, m.sku);
      out[dari] = R.q2(cur(dari) - m.qty);
      out[ke] = R.q2(cur(ke) + m.qty);
      if (out[dari] < 0) throw new Error('Stok tidak cukup');
      return out;
    }
    const delta = { datang: m.qty, retur: m.qty, jual: -m.qty, rusak_hilang: -m.qty, koreksi: m.qty }[m.jenis];
    out[key] = R.q2(cur(key) + delta);
    if (out[key] < 0) throw new Error('Stok tidak cukup');
    return out;
  },

  remainingToDeliver(line) {
    return Math.max(0, DTK.rules.q2(line.qty - line.diretur - line.terkirim));
  },

  maxRetur(line) {
    return DTK.rules.q2(line.terkirim - line.diretur);
  },

  canCancel(trx) {
    if (trx.status === 'batal') return false;
    return !trx.lines.some((l) => l.diretur > 0);
  },

  // Waktu bisnis WITA (R-071).
  witaParts(date) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Makassar', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(date);
    const get = (t) => Number(parts.find((p) => p.type === t).value);
    return { year: get('year'), month: get('month'), day: get('day') };
  },

  // Urut per kode per bulan; lanjut dari angka terbesar bulan ini (R-050).
  nextNumber(kode, date, existing) {
    const R = DTK.rules;
    const { year, month } = R.witaParts(date);
    const prefix = `${kode}-${year}${String(month).padStart(2, '0')}-`;
    let max = 0;
    for (const n of existing) {
      if (!n.startsWith(prefix)) continue;
      const suffix = n.slice(prefix.length);
      if (/^\d{4,}$/.test(suffix)) max = Math.max(max, Number(suffix));
    }
    return prefix + String(max + 1).padStart(4, '0');
  },

  needsApproval(role, action) {
    if (role === 'pemilik') return false;
    return ['batal', 'retur', 'rusak_hilang', 'koreksi'].includes(action);
  },

  canApprove(role, action) {
    if (action === 'batal' || action === 'retur') return role === 'pemilik' || role === 'admin';
    if (action === 'rusak_hilang' || action === 'koreksi') return role === 'pemilik';
    return false;
  },

  canSee(role, field) {
    if (role !== 'gudang') return true;
    return !['harga', 'hargaBeli', 'margin', 'pembayaran', 'pelanggan'].includes(field);
  },
};

if (typeof module !== 'undefined') module.exports = DTK.rules;
