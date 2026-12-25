DTK.screens.push({
  id: 'backlog',
  bagian: 'Backlog',
  judul: 'Backlog',
  refs: { R: ['R-043', 'R-081'], Q: ['Q-05', 'Q-06', 'Q-07', 'Q-08', 'Q-09', 'Q-13', 'Q-33', 'Q-38'] },
  hiddenFor: [],
  render() {
    const { esc, table, usulan, modeTim } = DTK.ui;
    return ['Pemilik', 'Operasional', 'Keuangan', 'Gudang'].map((bagian) => {
      const rows = DTK.BACKLOG.filter((b) => b.bagian === bagian).map((b) => [
        ...(modeTim ? [esc(b.q)] : []),
        esc(b.ringkas),
        `${esc(b.bawaan)} ${b.q.startsWith('Q-') ? usulan(b.q) : ''}`,
      ]);
      const headers = [...(modeTim ? ['ID'] : []), 'Yang perlu diputuskan', 'Dipakai prototipe'];
      return `<div class="card wrap"><h3 class="section-title">${bagian}</h3>${table(headers, rows)}</div>`;
    }).join('');
  },
  bind() {},
});
