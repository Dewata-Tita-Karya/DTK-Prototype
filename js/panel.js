var DTK = window.DTK = window.DTK || {};

// Panel detail per catatan. Aksi panel memakai bind() layar daftarnya, jadi tombol data-aksi sama.
DTK.panels = [];

DTK.panel = {
  untuk(state, layar, id, peran) {
    const p = DTK.panels.find((x) => x.layar === layar);
    if (!p || !id || (p.hiddenFor || []).includes(peran)) return null;
    return p.judul(state, id) == null ? null : p;
  },

  // Potongan HTML yang dipakai semua panel.
  rincian: (pasangan) => `<dl class="rincian">${pasangan.filter(Boolean).map(([k, v]) => `<dt>${DTK.ui.esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`,
  bagian: (judul, isi) => `<h3>${DTK.ui.esc(judul)}</h3>${isi}`,
  aksi: (tombol) => (tombol.filter(Boolean).length ? `<div class="panel-aksi">${tombol.filter(Boolean).join('')}</div>` : ''),
  baris(lines, harga) {
    const { esc, money, table } = DTK.ui;
    return harga
      ? table(['Barang', 'Jumlah', 'Harga', 'Total'], lines.map((l) => [esc(l.nama), esc(`${l.qty} ${l.satuan}`), money(l.harga), money(DTK.rules.lineNet(l))]), { angka: [1, 2, 3] })
      : table(['Barang', 'Jumlah'], lines.map((l) => [esc(l.nama), esc(`${l.qty} ${l.satuan}`)]), { angka: [1] });
  },
  trx: (state, no) => state.transaksi.find((t) => t.nomor === no),
};

// Dipanggil app.js setelah daftar tergambar.
DTK.app = Object.assign(DTK.app || {}, {
  setelahRender(state, ctx, screen, id) {
    const slot = document.getElementById('panel-slot');
    if (!slot || !id) return;
    const p = DTK.panel.untuk(state, screen.id, id, ctx.role);
    const html = p && p.render(state, id, ctx);
    if (!html) { ctx.toast('Data tidak ditemukan'); return; }
    const { esc, ikon } = DTK.ui;
    slot.outerHTML = `<aside class="panel" id="panel-slot" aria-label="${esc(p.judul(state, id))}">
      <div class="panel-kepala"><h2>${esc(p.judul(state, id))}</h2><button type="button" class="ikon-btn" data-tutup-panel aria-label="Tutup">${ikon('tutup')}</button></div>
      <div class="panel-isi"></div></aside>`;
    const isi = document.querySelector('#panel-slot .panel-isi');
    isi.innerHTML = html;
    const tutup = () => ctx.go(screen.id);
    document.querySelector('[data-tutup-panel]').addEventListener('click', tutup);
    (p.bind || screen.bind)?.(isi, state, ctx);
    document.querySelectorAll('#halaman tr[data-rute]').forEach((tr) => tr.setAttribute('aria-selected', String(tr.dataset.rute === DTK.rute.tulis(screen.id, id))));
    DTK.panel.tutupEsc = tutup;
  },
});

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.querySelector('aside.panel') && !document.querySelector('dialog[open]')) DTK.panel.tutupEsc?.();
  });
  document.addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-rute]');
    if (tr && !e.target.closest('button, a, input, select')) location.hash = tr.dataset.rute;
  });
}
