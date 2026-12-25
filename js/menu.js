var DTK = window.DTK = window.DTK || {};

// Menu mengikuti alur kerja (spec POS v2). tabs = id layar, urut tampil di navbar.
DTK.MENU = [
  { id: 'ringkasan', kelompok: '', judul: 'Ringkasan', ikon: 'ringkasan', tabs: ['ringkasan'], peran: ['pemilik', 'admin'] },
  { id: 'penjualan', kelompok: 'Jual', judul: 'Penjualan', ikon: 'jual', tabs: ['permintaan', 'penawaran', 'transaksi', 'kasir'], peran: ['pemilik', 'admin'] },
  { id: 'pelanggan', kelompok: 'Jual', judul: 'Pelanggan', ikon: 'pelanggan', tabs: ['pelanggan'], peran: ['pemilik', 'admin'] },
  { id: 'pengiriman', kelompok: 'Kirim', judul: 'Pengiriman', ikon: 'kirim', tabs: ['suratjalan'], peran: ['pemilik', 'admin', 'gudang'] },
  { id: 'tagihan', kelompok: 'Tagih', judul: 'Tagihan', ikon: 'tagih', tabs: ['invoice', 'pembayaran'], peran: ['pemilik', 'admin'] },
  { id: 'persediaan', kelompok: 'Stok', judul: 'Persediaan', ikon: 'stok', tabs: ['produk', 'stok', 'mutasi'], peran: ['pemilik', 'admin', 'gudang'] },
  { id: 'persetujuan', kelompok: 'Kelola', judul: 'Persetujuan', ikon: 'setuju', tabs: ['persetujuan'], peran: ['pemilik', 'admin'] },
  { id: 'akun', kelompok: 'Kelola', judul: 'Akun & peran', ikon: 'akun', tabs: ['akun'], peran: ['pemilik'] },
];

DTK.menu = {
  // Item yang tak boleh dipakai peran disembunyikan; item tanpa tab tersisa ikut hilang.
  untuk(peran) {
    const boleh = (id) => {
      const s = DTK.screens.find((x) => x.id === id);
      return s && !(s.hiddenFor || []).includes(peran);
    };
    return DTK.MENU.filter((m) => m.peran.includes(peran))
      .map((m) => ({ ...m, tabs: m.tabs.filter(boleh) }))
      .filter((m) => m.tabs.length);
  },
  itemDari: (layar) => DTK.MENU.find((m) => m.tabs.includes(layar)),
};

DTK.rute = {
  baca(hash) {
    const [layar = '', id] = String(hash || '').replace(/^#/, '').split('/');
    return { layar, id: id ? decodeURIComponent(id) : null };
  },
  tulis: (layar, id) => `#${layar}${id ? `/${encodeURIComponent(id)}` : ''}`,
};
