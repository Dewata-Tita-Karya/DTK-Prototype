var DTK = window.DTK = window.DTK || {};

(() => {
  const BAGIAN = ['Pemilik', 'Operasional', 'Keuangan', 'Gudang', 'Backlog'];
  const PERAN = ['pemilik', 'admin', 'gudang'];
  const el = (id) => document.getElementById(id);
  let state = DTK.store.load();
  let toastTimer;

  function toast(msg) {
    el('toast').textContent = msg;
    el('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el('toast').classList.remove('show'), 2300);
  }

  function render() {
    if (!PERAN.includes(state.ui.peran)) state.ui.peran = 'pemilik';
    const role = state.ui.peran;
    DTK.ui.modeTim = !!state.ui.modeTim;
    el('mode-tim').checked = DTK.ui.modeTim;
    el('peran').value = role;

    const boleh = BAGIAN.flatMap((b) => DTK.screens.filter((s) => s.bagian === b && !(s.hiddenFor || []).includes(role)));
    const screen = boleh.find((s) => s.id === location.hash.slice(1)) || boleh[0];
    el('main-nav').innerHTML = BAGIAN.map((b) => {
      const links = boleh.filter((s) => s.bagian === b)
        .map((s) => `<a href="#${s.id}" class="nav-link${s === screen ? ' active' : ''}">${DTK.ui.esc(s.judul)}</a>`).join('');
      return links && `<div class="nav-label">${b.toUpperCase()}</div>${links}`;
    }).join('');

    // ctx.save() menyimpan lalu menggambar ulang.
    const ctx = {
      role,
      pelaku: { nama: (state.akun.find((a) => a.peran.includes(role)) || {}).nama || role, peran: role }, // diganti sesi login di Task 4
      toast,
      save() {
        if (!DTK.store.save(state)) toast('Gagal menyimpan di browser ini');
        render();
      },
      go(hash) {
        const next = `#${hash.replace(/^#/, '')}`;
        if (location.hash === next) render();
        else location.hash = next;
      },
    };
    el('page-title').textContent = screen.judul;
    // Elemen baru tiap render, supaya listener dari bind() tidak menumpuk.
    const root = document.createElement('div');
    root.innerHTML = DTK.ui.refChips(screen.refs) + screen.render(state, ctx);
    el('app-content').replaceChildren(root);
    screen.bind?.(root, state, ctx);
  }

  const simpan = () => {
    if (!DTK.store.save(state)) toast('Gagal menyimpan di browser ini');
    render();
  };
  el('mode-tim').addEventListener('change', (e) => { state.ui.modeTim = e.target.checked; simpan(); });
  el('peran').addEventListener('change', (e) => { state.ui.peran = e.target.value; simpan(); });
  el('reset-data').addEventListener('click', () => {
    if (!confirm('Kembalikan data contoh? Semua perubahan di browser ini hilang.')) return;
    state = DTK.store.reset();
    render();
    toast('Data contoh dipulihkan');
  });
  el('menu-toggle').addEventListener('click', () => el('sidebar').classList.toggle('open'));
  el('main-nav').addEventListener('click', (e) => { if (e.target.closest('a')) el('sidebar').classList.remove('open'); });
  window.addEventListener('hashchange', render);
  render();
})();
