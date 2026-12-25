var DTK = window.DTK = window.DTK || {};
DTK.screens = DTK.screens || [];

// Bagian '-' atau kosong dilewati.
DTK.namaProduk = (p) => [p.induk, p.merek, p.diameter, p.panjang].filter((x) => x && x !== '-').join(' ');

DTK.ui = {
  modeTim: false, // diisi app.js dari state sebelum render

  jenisMutasi: { datang: 'Barang datang', jual: 'Keluar (penjualan)', pindah: 'Pindah lokasi', rusak_hilang: 'Rusak / hilang', koreksi: 'Koreksi hitung fisik', retur: 'Retur' },

  money: (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n),

  esc: (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),

  refChips(refs) {
    if (!DTK.ui.modeTim || !refs) return '';
    return [...(refs.R || []), ...(refs.Q || [])].map((r) => `<span class="chip">${DTK.ui.esc(r)}</span>`).join('');
  },

  usulan(q) {
    return DTK.ui.modeTim ? `<span class="chip usulan">Usulan — ${DTK.ui.esc(q)}</span>` : '';
  },

  // headers di-escape; sel di rows adalah HTML, pemanggil wajib esc() data.
  // opsi.angka: indeks kolom rata kanan; opsi.klik[i]: rute baris i.
  table(headers, rows, opsi = {}) {
    if (!rows.length) return DTK.ui.kosong('Belum ada data');
    const angka = new Set(opsi.angka || []);
    const kelas = (i) => (angka.has(i) ? ' class="num"' : '');
    const head = headers.map((h, i) => `<th${kelas(i)}>${DTK.ui.esc(h)}</th>`).join('');
    const body = rows.map((r, n) => {
      const rute = opsi.klik?.[n] ? ` class="klik" data-rute="${DTK.ui.esc(opsi.klik[n])}"` : '';
      return `<tr${rute}>${r.map((c, i) => `<td${kelas(i)}>${c}</td>`).join('')}</tr>`;
    }).join('');
    return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  },

  pill: (label, nada = 'netral') => `<span class="pill ${nada}">${DTK.ui.esc(label)}</span>`,

  kosong: (judul, aksiHtml = '') => `<div class="empty"><b>${DTK.ui.esc(judul)}</b>${aksiHtml}</div>`,

  ikon: (nama) => `<svg class="ikon" aria-hidden="true"><use href="#i-${nama}"/></svg>`,

  // Bila onSubmit melempar Error, dialog tetap terbuka dan pesannya tampil.
  openForm(title, fieldsHtml, onSubmit, labelKirim = 'Simpan') {
    const dialog = document.createElement('dialog');
    dialog.innerHTML = `<form><h3 class="section-title">${DTK.ui.esc(title)}</h3>${fieldsHtml}<p class="form-error" role="alert"></p><div class="form-actions"><button type="button" class="btn secondary">Batal</button><button class="btn">${DTK.ui.esc(labelKirim)}</button></div></form>`;
    dialog.querySelector('.form-actions button[type=button]').addEventListener('click', () => dialog.close());
    dialog.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        onSubmit(new FormData(e.target));
        dialog.close();
      } catch (err) {
        dialog.querySelector('.form-error').textContent = err.message;
      }
    });
    dialog.addEventListener('close', () => dialog.remove());
    document.body.appendChild(dialog);
    dialog.showModal();
    return dialog;
  },

  tanggal: (iso) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Makassar' }).format(new Date(iso)),

  pelanggan: (state, id) => state.pelanggan.find((p) => p.id === id),

  // nilai harus sudah aman; label di-escape.
  opsi: (list) => list.map(([nilai, label]) => `<option value="${DTK.ui.esc(nilai)}">${DTK.ui.esc(label)}</option>`).join(''),

  tombol: (label, aksi, id) => `<button type="button" class="btn secondary" data-aksi="${aksi}" data-id="${DTK.ui.esc(id)}">${DTK.ui.esc(label)}</button>`,

  // Klik pada [data-aksi]; Error tampil sebagai toast.
  onAksi(root, ctx, aksi) {
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-aksi]');
      if (!b) return;
      try { aksi[b.dataset.aksi](b.dataset.id); } catch (err) { ctx.toast(err.message); }
    });
  },

  // Form dokumen baru (penawaran dan transaksi): pelanggan, baris katalog/bebas, diskon, PPN, biaya.
  formDokumen(state, judul, tambahan, hari, labelHari, onData) {
    const { esc, opsi, usulan } = DTK.ui;
    const produk = opsi(state.products.map((p) => [p.sku, `${DTK.namaProduk(p)} — ${DTK.ui.money(p.hargaJual)}/${p.satuan}`]));
    const angka = (name, label, attr = '') => `<label>${label}<input class="field" type="number" min="0" step="any" name="${name}" ${attr}></label>`;
    const baris = `<fieldset class="baris"><legend>Baris</legend>
      <label>Barang<select class="field" name="sku"><option value="">(baris bebas)</option>${produk}</select></label>
      <label>Nama (baris bebas)<input class="field" name="nama"></label>
      <label>Satuan (baris bebas)<select class="field" name="satuan">${opsi(['pcs', 'batang', 'meter', 'roll', 'titik'].map((s) => [s, s]))}</select></label>
      ${angka('qty', 'Jumlah')}${angka('harga', 'Harga (kosong = harga katalog)')}${angka('diskonBaris', 'Diskon baris (Rp)')}</fieldset>`;
    const dialog = DTK.ui.openForm(judul, `
      <label>Pelanggan<select class="field" name="pelangganId" required><option value="">Pilih…</option>${opsi(state.pelanggan.map((p) => [p.id, p.perusahaan ? `${p.nama} — ${p.perusahaan}` : p.nama]))}</select></label>
      ${tambahan}<div class="daftar-baris">${baris}</div><button type="button" class="btn secondary tambah-baris">+ Baris</button>
      ${angka('diskon', 'Diskon dokumen (Rp)')}
      <label>PPN ${usulan('Q-07')}<select class="field" name="ppnRate">${opsi([[0, '0%'], [11, '11%'], [12, '12%']])}</select></label>
      ${angka('biaya', 'Biaya tambahan (Rp)')}${angka('hari', esc(labelHari), `value="${hari}" required`)}`, (fd) => {
      const kolom = Object.fromEntries(['sku', 'nama', 'satuan', 'qty', 'harga', 'diskonBaris'].map((k) => [k, fd.getAll(k)]));
      // Baris yang dibiarkan kosong dilewati.
      const lines = kolom.sku.map((sku, i) => ({ sku, nama: kolom.nama[i], satuan: kolom.satuan[i], qty: kolom.qty[i], harga: kolom.harga[i], diskonBaris: kolom.diskonBaris[i] }))
        .filter((l) => l.sku || l.nama.trim() || l.qty)
        .map((l) => DTK.ops.baris(state, { ...l, qty: Number(l.qty), harga: l.harga === '' ? undefined : Number(l.harga), diskonBaris: Number(l.diskonBaris) }));
      onData({ lines, pelangganId: fd.get('pelangganId'), diskon: Number(fd.get('diskon')), ppnRate: Number(fd.get('ppnRate')), biaya: Number(fd.get('biaya')), hari: Number(fd.get('hari')) }, fd);
    });
    dialog.querySelector('.tambah-baris').addEventListener('click', () => dialog.querySelector('.daftar-baris').insertAdjacentHTML('beforeend', baris));
  },
};

// Ikon garis 24×24 (stroke 2), disisipkan sekali oleh app.js.
DTK.ui.SPRITE = (() => {
  const p = {
    ringkasan: '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>',
    jual: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l3 12h11l2-8H6"/>',
    pelanggan: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-5.5"/>',
    kirim: '<path d="M1 6h13v10H1zM14 10h5l3 3v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    tagih: '<path d="M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    stok: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    setuju: '<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/>',
    akun: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    cari: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
    tutup: '<path d="M6 6l12 12M18 6L6 18"/>',
    perkecil: '<path d="M15 6l-6 6 6 6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    keluar: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
    tambah: '<path d="M12 5v14M5 12h14"/>',
    cetak: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/>',
    tim: '<path d="M4 7h16M4 12h10M4 17h6"/>',
    ulang: '<path d="M4 4v6h6M20 20v-6h-6"/><path d="M20 10a8 8 0 0 0-14-4L4 10M4 14a8 8 0 0 0 14 4l2-4"/>',
  };
  const sym = Object.entries(p).map(([n, d]) => `<symbol id="i-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</symbol>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${sym}</svg>`;
})();
