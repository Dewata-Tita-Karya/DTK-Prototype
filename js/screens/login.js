var DTK = window.DTK = window.DTK || {};

DTK.login = {
  render(config) {
    const contoh = config.contoh
      ? `<p class="contoh">Akun contoh: ${config.akun.map((a) => `${DTK.ui.esc(a.id)} / ${DTK.ui.esc(a.sandi)}`).join(' · ')}</p>`
      : '';
    return `<main class="login"><form autocomplete="off">
      <div class="sb-logo">DTK</div>
      <h1>Masuk</h1>
      <label>ID akun<input class="field" name="id" required autofocus></label>
      <label>Sandi<input class="field" name="sandi" type="password" required></label>
      <p class="form-error" role="alert"></p>
      <button class="btn">Masuk</button>
      ${contoh}
    </form></main>`;
  },

  // masuk(id, sandi) melempar Error bila gagal; pesannya tampil di form.
  bind(root, masuk) {
    const form = root.querySelector('form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try { masuk(fd.get('id'), fd.get('sandi')); } catch (err) { form.querySelector('.form-error').textContent = err.message; }
    });
  },
};
