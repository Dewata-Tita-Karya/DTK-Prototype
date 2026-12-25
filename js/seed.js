var DTK = window.DTK = window.DTK || {};

// Semua merek, nama, telepon, dan harga di sini karangan.
DTK.seed = function seed() {
  const products = [];
  const stock = {};
  // [sku, diameter, panjang, hargaJual, stokToko, stokGudang]
  const induk = (nama, merek, kategori, jenis, kelas, bahan, satuan, items, berStok = true) => {
    for (const [sku, diameter, panjang, hargaJual, toko, gudang] of items) {
      products.push({ sku, induk: nama, merek, kategori, jenis, diameter, panjang, kelas, bahan, satuan, hargaJual, hargaBeli: Math.round(hargaJual * 0.8), berStok });
      if (!berStok) continue;
      stock[`Toko|${sku}`] = toko;
      stock[`Gudang|${sku}`] = gudang;
    }
  };

  induk('Pipa PVC AW', 'Tirtaflow', 'Pipa', 'PVC', 'AW', 'PVC', 'batang', [
    ['TF-AW-050', '1/2"', '4 m', 28000, 40, 200], ['TF-AW-075', '3/4"', '4 m', 36000, 35, 180],
    ['TF-AW-100', '1"', '4 m', 49000, 30, 150], ['TF-AW-150', '1 1/2"', '4 m', 86000, 15, 80],
    ['TF-AW-200', '2"', '4 m', 112000, 12, 70], ['TF-AW-300', '3"', '4 m', 232000, 6, 40],
    ['TF-AW-400', '4"', '4 m', 368000, 4, 30]]);
  induk('Pipa PVC D', 'Baliplast', 'Pipa', 'PVC', 'D', 'PVC', 'batang', [
    ['BP-D-200', '2"', '4 m', 68000, 10, 60], ['BP-D-300', '3"', '4 m', 118000, 8, 50],
    ['BP-D-400', '4"', '4 m', 176000, 6, 40]]);
  induk('Elbow 90°', 'Tirtaflow', 'Fitting', 'Elbow', 'AW', 'PVC', 'pcs', [
    ['TF-EL-050', '1/2"', '-', 3500, 120, 500], ['TF-EL-075', '3/4"', '-', 4500, 100, 400],
    ['TF-EL-100', '1"', '-', 7000, 80, 300], ['TF-EL-200', '2"', '-', 19000, 30, 120],
    ['TF-EL-300', '3"', '-', 46000, 10, 60]]);
  induk('Tee', 'Tirtaflow', 'Fitting', 'Tee', 'AW', 'PVC', 'pcs', [
    ['TF-TE-050', '1/2"', '-', 4500, 100, 400], ['TF-TE-075', '3/4"', '-', 6000, 80, 300],
    ['TF-TE-100', '1"', '-', 9500, 60, 250], ['TF-TE-200', '2"', '-', 26000, 25, 100],
    ['TF-TE-300', '3"', '-', 62000, 8, 40]]);
  induk('Pipa HDPE meteran', 'Baliplast', 'Pipa', 'HDPE', 'PN10', 'HDPE', 'meter', [
    ['BP-HM-020', '20 mm', '-', 9000, 85.5, 600], ['BP-HM-025', '25 mm', '-', 13000, 60, 450],
    ['BP-HM-032', '32 mm', '-', 21000, 40.25, 300]]);
  induk('Pipa HDPE roll', 'Baliplast', 'Pipa', 'HDPE', 'PN10', 'HDPE', 'roll', [
    ['BP-HR-020', '20 mm', '100 m', 820000, 3, 20], ['BP-HR-025', '25 mm', '100 m', 1190000, 2, 15],
    ['BP-HR-032', '32 mm', '100 m', 1950000, 1, 10]]);
  induk('Lem PVC', 'Rekatin', 'Lem', 'Lem PVC', '-', 'Solvent', 'pcs', [
    ['RK-LEM-040', '-', '40 g', 8500, 60, 240], ['RK-LEM-400', '-', '400 g', 52000, 20, 80]]);
  induk('Jasa sambung HDPE', 'DTK', 'Jasa', 'Jasa', '-', '-', 'titik', [['JS-SAMBUNG', '-', '-', 75000]], false);

  const pelanggan = [
    { id: 'PLG-1', nama: 'Wayan Contoh', perusahaan: 'CV Karya Rekaan', telepon: '0800-0000-0001', alamat: 'Jalan Karangan 1, Denpasar' },
    { id: 'PLG-2', nama: 'Made Misal', perusahaan: 'PT Bangun Fiktif', telepon: '0800-0000-0002', alamat: 'Jalan Karangan 2, Badung' },
    { id: 'PLG-3', nama: 'Ketut Umpama', perusahaan: '', telepon: '0800-0000-0003', alamat: 'Jalan Karangan 3, Gianyar' },
  ];

  const line = (sku, qty, terkirim = 0) => {
    const p = products.find((x) => x.sku === sku);
    return { sku, nama: DTK.namaProduk(p), satuan: p.satuan, qty, harga: p.hargaJual, diskonBaris: 0, terkirim, diretur: 0 };
  };
  const dokumen = { diskon: 0, ppnRate: 0, biaya: 0 };

  const transaksi = [
    { nomor: 'TRX-202612-0001', sumber: 'telepon', penawaran: null, pelangganId: 'PLG-1', lines: [line('TF-AW-100', 50, 20), line('TF-EL-100', 40, 40)], ...dokumen, biaya: 150000, dibuat: '2026-12-18T02:00:00.000Z', jatuhTempo: '2027-01-17T02:00:00.000Z', status: 'aktif', alasanBatal: null, batalStatus: null },
    { nomor: 'TRX-202612-0002', sumber: 'toko', penawaran: null, pelangganId: 'PLG-3', lines: [line('BP-HM-025', 12.5), line('RK-LEM-040', 2)], ...dokumen, dibuat: '2026-12-22T03:00:00.000Z', jatuhTempo: '2027-01-21T03:00:00.000Z', status: 'aktif', alasanBatal: null, batalStatus: null },
    { nomor: 'TRX-202612-0003', sumber: 'toko', penawaran: null, pelangganId: 'PLG-2', lines: [line('RK-LEM-400', 2, 2)], ...dokumen, dibuat: '2026-12-22T05:00:00.000Z', jatuhTempo: '2027-01-21T05:00:00.000Z', status: 'aktif', alasanBatal: null, batalStatus: null },
  ];

  const keluar = transaksi[0].lines.map((l, i) => ({ id: `MT-${i + 1}`, jenis: 'jual', sku: l.sku, lokasi: 'Gudang', tujuan: null, qty: l.terkirim, alasan: 'SJ-202612-0001', oleh: 'Gudang Contoh', olehPeran: 'gudang', waktu: '2026-12-19T01:00:00.000Z', status: 'berlaku' }));
  // Stok di atas adalah saldo awal; kurangi yang sudah keluar.
  const serah = { id: 'MT-3', jenis: 'jual', sku: 'RK-LEM-400', lokasi: 'Toko', tujuan: null, qty: 2, alasan: 'Serah terima TRX-202612-0003', trx: 'TRX-202612-0003', oleh: 'Gudang Contoh', olehPeran: 'gudang', waktu: '2026-12-22T05:05:00.000Z', status: 'berlaku' };
  for (const m of [...keluar, serah]) stock[`${m.lokasi}|${m.sku}`] -= m.qty;
  // Dua pengajuan menunggu supaya layar Persetujuan terisi saat demo.
  const koreksi = { id: 'MT-4', jenis: 'koreksi', sku: 'TF-AW-050', lokasi: 'Gudang', tujuan: null, qty: -3, alasan: 'Selisih hitung fisik', oleh: 'Gudang Contoh', olehPeran: 'gudang', waktu: '2026-12-23T08:00:00.000Z', status: 'menunggu' };

  return {
    ui: { modeTim: false, peran: 'pemilik' },
    lokasi: ['Toko', 'Gudang'],
    products,
    hargaLog: [{ sku: 'TF-AW-100', field: 'hargaJual', lama: 47000, baru: 49000, alasan: 'Harga pabrik naik', oleh: 'Pemilik Contoh', olehPeran: 'pemilik', waktu: '2026-12-10T02:00:00.000Z' }],
    stock,
    mutasi: [...keluar, serah, koreksi],
    pelanggan,
    akun: [
      { id: 'AKN-1', nama: 'Pemilik Contoh', peran: ['pemilik'] },
      { id: 'AKN-2', nama: 'Admin Contoh', peran: ['admin'] },
      { id: 'AKN-3', nama: 'Gudang Contoh', peran: ['gudang'] },
      { id: 'AKN-4', nama: 'Serbabisa Contoh', peran: ['admin', 'gudang'] },
    ],
    permintaan: [
      { ref: 'WEB-001', pelanggan: { nama: 'Putu Andaian', perusahaan: 'UD Sumber Khayal', telepon: '0800-0000-0004', alamat: 'Jalan Karangan 4, Tabanan' }, lines: [{ sku: 'TF-AW-200', qty: 25 }, { sku: 'TF-TE-200', qty: 10 }], waktu: '2026-12-23T01:00:00.000Z', status: 'baru' },
      { ref: 'WEB-002', pelanggan: { nama: 'Nyoman Perumpamaan', perusahaan: '', telepon: '0800-0000-0005', alamat: 'Jalan Karangan 5, Denpasar' }, lines: [{ sku: 'BP-HR-025', qty: 4 }], waktu: '2026-12-23T06:00:00.000Z', status: 'baru' },
    ],
    penawaran: [
      { nomor: 'PNW-202612-0001', pelangganId: 'PLG-2', lines: [line('TF-AW-300', 30), line('TF-EL-300', 12)], ...dokumen, status: 'Draf', dibuat: '2026-12-23T02:00:00.000Z', berlakuSampai: '2026-12-30T02:00:00.000Z' },
      { nomor: 'PNW-202612-0002', pelangganId: 'PLG-1', lines: [line('BP-HR-032', 5)], ...dokumen, ppnRate: 11, status: 'Terkirim', dibuat: '2026-12-21T02:00:00.000Z', berlakuSampai: '2026-12-28T02:00:00.000Z' },
    ],
    transaksi,
    invoice: [{ nomor: 'INV-202612-0001', transaksi: 'TRX-202612-0001', dibuat: '2026-12-18T02:05:00.000Z' }],
    suratJalan: [{ nomor: 'SJ-202612-0001', transaksi: 'TRX-202612-0001', lokasi: 'Gudang', lines: keluar.map((m) => ({ sku: m.sku, qty: m.qty })), dibuat: '2026-12-19T01:00:00.000Z' }],
    pembayaran: [{ nomor: 'PMB-202612-0001', transaksi: 'TRX-202612-0001', metode: 'DP', jumlah: 1000000, catatan: 'DP contoh', dibuat: '2026-12-18T02:10:00.000Z' }],
    retur: [{ id: 'RT-1', transaksi: 'TRX-202612-0003', baris: 0, sku: 'RK-LEM-400', nama: transaksi[2].lines[0].nama, qty: 1, kondisi: 'layak', lokasi: 'Toko', nilai: 52000, alasan: 'Pembeli kelebihan ambil', oleh: 'Admin Contoh', olehPeran: 'admin', waktu: '2026-12-23T09:00:00.000Z', status: 'menunggu' }],
  };
};
