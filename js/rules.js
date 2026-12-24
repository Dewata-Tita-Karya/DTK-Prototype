var DTK = (typeof window !== 'undefined' ? window : globalThis).DTK = (typeof window !== 'undefined' ? window : globalThis).DTK || {};

DTK.rules = {
  // Qty harus terbatas dan >0; meter boleh 2 desimal, satuan lain bilangan bulat.
  isValidQty(qty, satuan) {
    if (!Number.isFinite(qty) || qty <= 0) return false;
    if (satuan === 'meter') return Math.abs(qty * 100 - Math.round(qty * 100)) < 1e-9;
    return Number.isInteger(qty);
  },

  lineNet(line) {
    return Math.round(line.qty * line.harga - line.diskonBaris);
  },

  docTotal({ lines, diskon, ppnRate, biaya }) {
    if (![0, 11, 12].includes(ppnRate)) throw new Error('PPN tidak sah');
    const subtotal = lines.reduce((sum, l) => sum + DTK.rules.lineNet(l), 0);
    const dpp = subtotal - diskon;
    const ppn = Math.round((dpp * ppnRate) / 100);
    const total = dpp + ppn + biaya;
    return { subtotal, diskon, dpp, ppn, biaya, total };
  },

  returValue(line, qty, ppnRate) {
    return Math.round((qty * DTK.rules.lineNet(line)) / line.qty * (1 + ppnRate / 100));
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
};

if (typeof module !== 'undefined') module.exports = DTK.rules;
