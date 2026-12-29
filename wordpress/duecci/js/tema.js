// Menu, carrello laterale e filtri della home. L'animazione 3D è in assets/apertura.js
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], testa = $('#testa'), menu = $('#apriMenu');
  const chiudiMenu = () => { testa.classList.remove('aperta'); menu.setAttribute('aria-expanded', 'false'); };
  const g = $('#griglia'); let filtro = 'tutti', tutti = false;
  function griglia() {
    if (!g) return; const c = [...g.children], l = c.filter(x => filtro == 'tutti' || x.dataset.g.split(' ').includes(filtro)), n = tutti ? l.length : 8;
    c.forEach(x => { const i = l.indexOf(x); x.hidden = i < 0 || i >= n; });
    $$('#filtri button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f == filtro)));
    const a = $('#altri'); a.hidden = l.length <= n; a.textContent = `Mostra tutti i ${l.length} modelli`;
  }
  griglia();
  addEventListener('click', e => {
    const q = s => e.target.closest(s); let b;
    if ((b = q('[data-f]')) && g) { filtro = b.dataset.f; tutti = filtro != 'tutti'; griglia(); }
    if (q('#altri')) { tutti = true; griglia(); }
    if (q('#apriMenu')) menu.setAttribute('aria-expanded', String(testa.classList.toggle('aperta')));
    else if (q('#menu a') || !q('#testa')) chiudiMenu();
    const k = $('#carrello');
    if (k && q('#apriCarrello')) { e.preventDefault(); chiudiMenu(); k.showModal(); }
    if (q('.x') || e.target.matches('dialog')) q('dialog')?.close();
  });
  addEventListener('keydown', e => { if (e.key == 'Escape' && testa.classList.contains('aperta')) { chiudiMenu(); menu.focus(); } });
  // dopo l'aggiunta al carrello si apre il riepilogo
  if ($('#carrello') && $('.woocommerce-notices-wrapper .woocommerce-message') && document.body.classList.contains('single-product') && +$('#conta')?.textContent) $('#carrello').showModal();
})();
