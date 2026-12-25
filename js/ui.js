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
  table(headers, rows) {
    if (!rows.length) return '<div class="empty"><b>Belum ada data</b></div>';
    const head = headers.map((h) => `<th>${DTK.ui.esc(h)}</th>`).join('');
    const body = rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('');
    return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  },

  // Bila onSubmit melempar Error, dialog tetap terbuka dan pesannya tampil.
  openForm(title, fieldsHtml, onSubmit) {
    const dialog = document.createElement('dialog');
    dialog.innerHTML = `<form><h3 class="section-title">${DTK.ui.esc(title)}</h3>${fieldsHtml}<p class="form-error" role="alert"></p><div class="form-actions"><button type="button" class="btn secondary">Batal</button><button class="btn">Simpan</button></div></form>`;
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
