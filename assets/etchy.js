// Live Etchy Runes: home page chips and the "Pay with" list in the app.
(() => {
  const img = u => !u ? '' : /^https?:/.test(u) ? u : (u.startsWith('/api/') ? 'https://api.etchy.fun' : 'https://etchy.fun') + u;
  fetch('/etchy/coins').then(r => r.ok ? r.json() : null).then(d => {
    const coins = ((d && d.coins) || []).filter(c => c.mint && c.ticker && c.market && c.market.graduated).slice(0, 14);
    if (!coins.length) return;
    const row = document.getElementById('runes-row');
    if (row) {
      row.textContent = '';
      coins.forEach(c => {
        const a = document.createElement('a');
        a.className = 'rune-chip'; a.href = 'https://etchy.fun/rune/' + c.mint; a.target = '_blank'; a.rel = 'noopener';
        const i = document.createElement('img'); i.src = img(c.imageUrl); i.alt = ''; i.loading = 'lazy'; i.onerror = () => i.remove();
        const t = document.createElement('span'); t.textContent = '$' + c.ticker;
        a.append(i, t); row.append(a);
      });
    }
    const list = document.querySelector('#p-tokdd .dd-list');
    if (list) {
      const before = list.querySelector('.mintrow');
      coins.slice(0, 10).forEach(c => {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.mint = c.mint; b.dataset.sym = c.ticker;
        const i = document.createElement('img'); i.src = img(c.imageUrl); i.alt = '';
        const s = document.createElement('span'); s.textContent = 'Etchy Rune';
        b.append(i, document.createTextNode(c.ticker), s);
        list.insertBefore(b, before);
      });
    }
  }).catch(() => {});
})();
