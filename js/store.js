var DTK = window.DTK = window.DTK || {};

DTK.store = {
  KEY: 'dtk_pos_v1',

  load() {
    const fresh = () => structuredClone(DTK.seed());
    try {
      const state = JSON.parse(localStorage.getItem(DTK.store.KEY));
      const contoh = fresh();
      // JSON sah tapi bentuknya salah juga dianggap rusak, supaya layar tidak kosong.
      const sah = state && Object.entries(contoh).every(([k, v]) => state[k] && typeof state[k] === 'object' && Array.isArray(state[k]) === Array.isArray(v));
      return sah ? state : contoh;
    } catch {
      return fresh();
    }
  },

  // false bila browser menolak menyimpan (penuh atau diblokir).
  save(state) {
    try {
      localStorage.setItem(DTK.store.KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  },

  reset() {
    const state = structuredClone(DTK.seed());
    DTK.store.save(state);
    return state;
  },
};
