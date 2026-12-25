var DTK = window.DTK = window.DTK || {};

// shortcut: login hanya simulasi di browser; keamanan sungguhan dibangun di produksi.
DTK.auth = (() => {
  const KUNCI = 'dtk_sesi_v1';
  const simpanan = () => (typeof sessionStorage === 'undefined' ? null : sessionStorage);

  function login(config, akunState, id, sandi) {
    const cocok = (config.akun || []).find((a) => a.id === String(id).trim() && a.sandi === sandi);
    const akun = cocok && akunState.find((a) => a.id === cocok.id);
    if (!akun || !akun.peran.length) throw new Error('ID atau sandi salah');
    return { id: akun.id, peranAktif: akun.peran[0] };
  }

  function pelaku(sesi, akunState) {
    const akun = sesi && akunState.find((a) => a.id === sesi.id);
    if (!akun || !akun.peran.length) return null;
    return { nama: akun.nama, peran: akun.peran.includes(sesi.peranAktif) ? sesi.peranAktif : akun.peran[0] };
  }

  function muat() {
    try { return JSON.parse(simpanan()?.getItem(KUNCI)) || null; } catch { return null; }
  }

  return {
    login,
    pelaku,
    muat,
    simpan: (sesi) => simpanan()?.setItem(KUNCI, JSON.stringify(sesi)),
    keluar() { simpanan()?.removeItem(KUNCI); simpanan()?.removeItem('dtk_terakhir_v1'); },
  };
})();
