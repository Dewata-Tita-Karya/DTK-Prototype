var DTK = window.DTK = window.DTK || {};

// Pencarian global: hasil disaring dengan menu peran yang sama; hanya teks yang tampil yang dicari.
DTK.cari = (state, kueri, peran, terakhir = []) => {
  const kata = String(kueri || '').toLowerCase().split(/\s+/).filter(Boolean);
  const boleh = new Set(DTK.menu.untuk(peran).flatMap((m) => m.tabs));
  if (!kata.length) {
    // Riwayat bisa berasal dari peran lain di tab yang sama.
    const item = terakhir.filter((i) => boleh.has(DTK.rute.baca(i.rute).layar));
    return item.length ? [{ grup: 'Terakhir', item }] : [];
  }
  const lihatPelanggan = DTK.rules.canSee(peran, 'pelanggan');
  const namaPlg = (id) => (lihatPelanggan ? DTK.ui.pelanggan(state, id)?.nama || '' : '');
  const trx = (no) => state.transaksi.find((t) => t.nomor === no);
  const cocok = (i) => kata.every((k) => `${i.label} ${i.sub}`.toLowerCase().includes(k));
  const R = DTK.rute.tulis;

  const dokumen = [
    ['penawaran', state.penawaran, (d) => d.pelangganId],
    ['transaksi', state.transaksi, (d) => d.pelangganId],
    ['invoice', state.invoice, (d) => trx(d.transaksi)?.pelangganId],
    ['suratjalan', state.suratJalan, (d) => trx(d.transaksi)?.pelangganId],
    ['pembayaran', state.pembayaran, (d) => trx(d.transaksi)?.pelangganId],
  ].filter(([layar]) => boleh.has(layar))
    .flatMap(([layar, daftar, plg]) => daftar.map((d) => ({ label: d.nomor, sub: namaPlg(plg(d)) || d.transaksi || '', rute: R(layar, d.nomor) })));

  const pelanggan = boleh.has('pelanggan')
    ? state.pelanggan.map((p) => ({ label: p.nama, sub: p.perusahaan || '', rute: R('pelanggan', p.id) }))
    : [];
  const produk = boleh.has('produk')
    ? state.products.map((p) => ({ label: DTK.namaProduk(p), sub: p.sku, rute: R('produk', p.sku) }))
    : [];
  const halaman = DTK.menu.untuk(peran).flatMap((m) => m.tabs.map((t) => {
    const s = DTK.screens.find((x) => x.id === t);
    return { label: s.judul, sub: m.tabs.length > 1 ? m.judul : '', rute: R(t) };
  }));

  return [['Dokumen', dokumen], ['Pelanggan', pelanggan], ['Produk', produk], ['Halaman', halaman]]
    .map(([grup, list]) => ({ grup, item: list.filter(cocok).slice(0, 5) }))
    .filter((g) => g.item.length);
};

// Palet Ctrl K. Dipasang di DTK.app; app.js menyediakan DTK.app.ctx dan DTK.app.state().
DTK.app = Object.assign(DTK.app || {}, {
  bukaCari() {
    const ctx = DTK.app.ctx;
    if (!ctx) return;
    const lama = document.querySelector('dialog.palet');
    if (lama) { lama.close(); return; }
    const KUNCI = 'dtk_terakhir_v1';
    const terakhir = () => { try { return JSON.parse(sessionStorage.getItem(KUNCI)) || []; } catch { return []; } };
    const { esc } = DTK.ui;
    const d = document.createElement('dialog');
    d.className = 'palet';
    d.innerHTML = '<input type="search" placeholder="Cari dokumen, pelanggan, produk" aria-label="Cari" autocomplete="off"><div class="palet-hasil" role="listbox"></div>';
    const input = d.querySelector('input');
    const hasil = d.querySelector('.palet-hasil');
    let item = [];
    let pilih = 0;

    function gambar() {
      const grup = DTK.cari(DTK.app.state(), input.value, ctx.role, terakhir());
      item = grup.flatMap((g) => g.item);
      pilih = Math.min(pilih, Math.max(item.length - 1, 0));
      let n = 0;
      hasil.innerHTML = grup.length
        ? grup.map((g) => `<div role="group" aria-label="${esc(g.grup)}"><div class="palet-grup">${esc(g.grup)}</div>${g.item.map((i) => {
          const k = n++;
          return `<div class="palet-item" role="option" data-n="${k}" aria-selected="${k === pilih}"><span>${esc(i.label)}</span><small>${esc(i.sub)}</small></div>`;
        }).join('')}</div>`).join('')
        : `<div class="empty"><b>${input.value.trim() ? 'Tidak ditemukan' : 'Ketik untuk mencari'}</b></div>`;
    }

    function buka(i) {
      if (!i) return;
      const t = [i, ...terakhir().filter((x) => x.rute !== i.rute)].slice(0, 5);
      sessionStorage.setItem(KUNCI, JSON.stringify(t));
      d.close();
      ctx.go(i.rute);
    }

    input.addEventListener('input', () => { pilih = 0; gambar(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { pilih = Math.min(pilih + 1, item.length - 1); gambar(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { pilih = Math.max(pilih - 1, 0); gambar(); e.preventDefault(); }
      if (e.key === 'Enter') { buka(item[pilih]); e.preventDefault(); }
    });
    hasil.addEventListener('click', (e) => { const o = e.target.closest('[data-n]'); if (o) buka(item[Number(o.dataset.n)]); });
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => d.remove());
    document.body.appendChild(d);
    d.showModal();
    gambar();
    input.focus();
  },
});

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); DTK.app.bukaCari(); }
  });
}
