var DTK = window.DTK = window.DTK || {};

(() => {
  const NAMA_PERAN = { pemilik: 'Pemilik', admin: 'Admin/Sales', gudang: 'Gudang' };
  const KUNCI_SB = 'dtk_sidebar_v1';
  const { esc, ikon } = DTK.ui;
  const el = (id) => document.getElementById(id);
  let state = DTK.store.load();
  let sesi = DTK.auth.muat();
  let overlay = false;
  let menuAkun = false;
  let toastTimer;

  document.body.insertAdjacentHTML('afterbegin', DTK.ui.SPRITE);

  function toast(msg) {
    el('toast').textContent = msg;
    el('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el('toast').classList.remove('show'), 2300);
  }

  const lebar = () => window.innerWidth || 1280;
  // Bawaan dari lebar layar; pilihan pengguna disimpan per perangkat.
  function rail() {
    if (lebar() < 1024) return true;
    const simpan = localStorage.getItem(KUNCI_SB);
    return simpan ? simpan === 'rail' : lebar() < 1280;
  }

  function simpan() {
    if (!DTK.store.save(state)) toast('Gagal menyimpan di browser ini');
    render();
  }

  function sidebar(menu, item) {
    let grup = null;
    const isi = menu.map((m) => {
      const kepala = m.kelompok && m.kelompok !== grup ? `<div class="sb-grup">${esc(m.kelompok)}</div>` : '';
      grup = m.kelompok;
      const aktif = m === item ? ' aria-current="page"' : '';
      const sub = m.tabs.length > 1 ? `<div class="sb-sub">${m.tabs.map((t) => esc(DTK.screens.find((s) => s.id === t).judul)).join(' · ')}</div>` : '';
      return `${kepala}<a class="sb-item" href="#${m.tabs[0]}"${aktif} aria-label="${esc(m.judul)}" title="${esc(m.judul)}">${ikon(m.ikon)}<span class="sb-label">${esc(m.judul)}</span></a>${sub}`;
    }).join('');
    const kelas = `sb${rail() ? ' rail' : ''}${overlay ? ' terbuka' : ''}`;
    return `<aside class="${kelas}" aria-label="Menu utama">
      <div class="sb-brand"><span class="sb-logo">DTK</span><span class="sb-nama">Dewata Tirta Karya</span></div>
      <nav class="sb-nav">${isi}</nav>
      <div class="sb-kaki"><button class="sb-tombol" type="button" data-act="perkecil" aria-label="Perkecil atau perlebar menu">${ikon('perkecil').replace('class="ikon"', 'class="ikon putar"')}<span class="sb-label">Perkecil</span></button></div>
    </aside><div class="latar${overlay ? ' terbuka' : ''}" data-act="latar"></div>`;
  }

  function navbar(item, screen, pelaku, akun) {
    const tabs = item.tabs.length > 1
      ? `<nav class="tabs" aria-label="${esc(item.judul)}">${item.tabs.map((t) => {
        const s = DTK.screens.find((x) => x.id === t);
        return `<a class="tab" href="#${t}"${s === screen ? ' aria-current="page"' : ''}>${esc(s.judul)}</a>`;
      }).join('')}</nav>`
      : '';
    const inisial = pelaku.nama.split(/\s+/).map((k) => k[0]).join('').slice(0, 2).toUpperCase();
    const pilihPeran = akun.peran.length > 1
      ? akun.peran.map((p) => `<button type="button" data-act="peran" data-peran="${p}" aria-pressed="${p === pelaku.peran}">${ikon('akun')}${esc(NAMA_PERAN[p])}</button>`).join('')
      : '';
    return `<header class="nb">
      <button class="ikon-btn nb-menu" type="button" data-act="menu" aria-label="Buka menu">${ikon('menu')}</button>
      <h1 class="nb-judul">${esc(item.judul)}</h1>
      ${tabs}
      <button class="cari-btn" type="button" data-act="cari" aria-label="Cari">${ikon('cari')}<span class="teks">Cari dokumen, pelanggan, produk</span><span class="kbd">Ctrl K</span></button>
      <button class="akun-btn" type="button" data-act="akun" aria-haspopup="menu" aria-expanded="${menuAkun}"><span class="avatar">${esc(inisial)}</span><span class="akun-teks"><span class="akun-nama">${esc(pelaku.nama)}</span><span class="akun-peran">${esc(NAMA_PERAN[pelaku.peran])}</span></span></button>
      <div class="akun-menu" role="menu"${menuAkun ? '' : ' hidden'}>
        <div class="kepala"><span class="akun-nama">${esc(pelaku.nama)}</span><span class="akun-peran">${esc(akun.id)}</span></div>
        ${pilihPeran}
        <button type="button" data-act="keluar">${ikon('keluar')}Keluar</button>
      </div>
    </header>`;
  }

  function dock() {
    if (!DTK.config.demoToolbar) return '';
    return `<div class="dock" role="toolbar" aria-label="Kontrol demo">
      <button type="button" data-act="tim" aria-pressed="${!!state.ui.modeTim}">${ikon('tim')}Mode tim</button>
      <button type="button" data-act="reset">${ikon('ulang')}Reset data</button>
    </div>`;
  }

  function render() {
    const pelaku = DTK.auth.pelaku(sesi, state.akun);
    if (!pelaku) {
      el('app').innerHTML = DTK.login.render(DTK.config);
      DTK.app.ctx = null;
      DTK.login.bind(el('app'), (id, sandi) => {
        sesi = DTK.auth.login(DTK.config, state.akun, id, sandi);
        DTK.auth.simpan(sesi);
        render();
      });
      return;
    }
    const akun = state.akun.find((a) => a.id === sesi.id);
    const menu = DTK.menu.untuk(pelaku.peran);
    const { layar, id } = DTK.rute.baca(location.hash);
    const bolehLayar = menu.flatMap((m) => m.tabs);
    const screen = DTK.screens.find((s) => s.id === (bolehLayar.includes(layar) ? layar : bolehLayar[0]));
    const item = menu.find((m) => m.tabs.includes(screen.id));
    DTK.ui.modeTim = !!state.ui.modeTim;

    const ctx = {
      role: pelaku.peran,
      pelaku,
      toast,
      save: simpan,
      go(hash) {
        const next = `#${hash.replace(/^#/, '')}`;
        if (location.hash === next) render();
        else location.hash = next;
      },
      buka: (layarPanel, idPanel) => ctx.go(DTK.rute.tulis(layarPanel, idPanel)),
    };

    DTK.app.ctx = ctx;
    const pita = DTK.config.contoh ? '<div class="pita">Akun contoh</div>' : '';
    el('app').innerHTML = `<div class="app">${sidebar(menu, item)}<div class="kolom">${pita}${navbar(item, screen, pelaku, akun)}<div class="isi"><section class="halaman" id="halaman" aria-live="polite"></section><div id="panel-slot"></div></div></div></div>${dock()}`;
    document.title = `${screen.judul} · DTK POS`;

    // Elemen baru tiap render, supaya listener dari bind() tidak menumpuk.
    const root = document.createElement('div');
    root.innerHTML = DTK.ui.refChips(screen.refs) + screen.render(state, ctx);
    el('halaman').replaceChildren(root);
    screen.bind?.(root, state, ctx);
    DTK.app?.setelahRender?.(state, ctx, screen, id);
  }

  const aksi = {
    perkecil() {
      if (lebar() < 1024) overlay = !overlay;
      else localStorage.setItem(KUNCI_SB, rail() ? 'penuh' : 'rail');
      render();
    },
    menu() { overlay = true; render(); },
    latar() { overlay = false; render(); },
    akun() { menuAkun = !menuAkun; render(); },
    peran(b) { sesi = { ...sesi, peranAktif: b.dataset.peran }; DTK.auth.simpan(sesi); menuAkun = false; render(); },
    keluar() { DTK.auth.keluar(); sesi = null; menuAkun = false; location.hash = ''; render(); },
    tim() { state.ui.modeTim = !state.ui.modeTim; simpan(); },
    reset() {
      if (!confirm('Kembalikan data contoh? Semua perubahan di browser ini hilang.')) return;
      state = DTK.store.reset();
      render();
      toast('Data contoh dipulihkan');
    },
    cari() { DTK.app.bukaCari?.(); },
  };

  el('app').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b && aksi[b.dataset.act]) { aksi[b.dataset.act](b); return; }
    if (e.target.closest('.sb-item') && overlay) overlay = false;
    if (menuAkun && !e.target.closest('.akun-menu')) { menuAkun = false; render(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (overlay || menuAkun) { overlay = false; menuAkun = false; render(); }
  });
  window.addEventListener('hashchange', () => { overlay = false; render(); });
  window.addEventListener('resize', () => { if (overlay && lebar() >= 1024) { overlay = false; render(); } });

  DTK.app = Object.assign(DTK.app || {}, { render, toast, state: () => state });
  render();
})();
