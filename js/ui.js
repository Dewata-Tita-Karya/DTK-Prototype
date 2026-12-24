var DTK = window.DTK = window.DTK || {};
DTK.screens = DTK.screens || [];

DTK.ui = {
  modeTim: false, // diisi app.js dari state sebelum render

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
    dialog.querySelector('button[type=button]').addEventListener('click', () => dialog.close());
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
  },
};
