import { creaScena } from './scena.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], E = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const eur = n => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' }), ridotto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FOTO = s => `assets/foto/${E(s)}.webp`;

/* ---------- negozio di prova (in WordPress qui c'è WooCommerce) ---------- */
let P = [], filtro = 'tutti', tutti = false, K = [];
try { K = JSON.parse(localStorage.getItem('duecci-carrello')) || []; } catch {}
const FILTRI = { tutti: 'Tutti', donna: 'Donna', uomo: 'Uomo', dannunzio: 'D’Annunzio' };
const carta = p => `<button class="pr" type="button" data-p="${E(p.slug)}"><div class="f"><img src="${FOTO(p.slug)}" alt="Guanti ${E(p.nome)}" loading="lazy" width="600" height="600"></div><span><b>${E(p.nome)}</b>${eur(p.prezzo)}</span><em></em></button>`;
function griglia() {
  $('#filtri').innerHTML = Object.entries(FILTRI).map(([k, v]) => `<button type="button" data-f="${k}" aria-pressed="${k == filtro}">${v}</button>`).join('');
  const l = P.filter(p => filtro == 'tutti' || p.linea == filtro || (filtro != 'dannunzio' && p.genere == filtro)), n = tutti ? l.length : 8;
  $('#griglia').innerHTML = l.slice(0, n).map(carta).join(''); $('#altri').hidden = l.length <= n; $('#altri').textContent = `Mostra tutti i ${l.length} modelli`;
}
function scheda(slug) {
  const p = P.find(x => x.slug == slug); if (!p) return; const sel = (id, n, a) => a?.length ? `<label for="${id}">${n}<select id="${id}">${a.map(x => `<option>${E(x)}</option>`).join('')}</select></label>` : '';
  $('#scheda').innerHTML = `<div class="sch"><img src="${FOTO(p.slug)}" alt="Guanti ${E(p.nome)}"><div><h2 id="s-nome">${E(p.nome)}</h2><p class="prezzo">${eur(p.prezzo)}</p><p>${E(p.testo)}</p>${sel('s-taglia', 'Taglia', p.taglie)}${sel('s-colore', 'Colore', p.colori)}<button id="metti" class="t scuro pieno" type="button">Aggiungi al carrello</button></div></div><button class="x" type="button" aria-label="Chiudi">×</button>`;
  $('#metti').onclick = () => { K.push({ slug: p.slug, taglia: $('#s-taglia')?.value, colore: $('#s-colore')?.value }); salva(); $('#scheda').close(); carrello(); };
  $('#scheda').showModal();
}
const salva = () => { try { localStorage.setItem('duecci-carrello', JSON.stringify(K)); } catch {} $('#conta').textContent = K.length; };
function carrello() {
  const r = K.map((k, i) => ({ ...P.find(p => p.slug == k.slug), ...k, i })).filter(x => x.nome), s = r.reduce((a, x) => a + x.prezzo, 0);
  $('#carrello').innerHTML = `<h2 id="k-t">Carrello</h2>` + (r.length ? `<ul>${r.map(x => `<li><img src="${FOTO(x.slug)}" alt=""><div><b>${E(x.nome)}</b><br>${[x.taglia && 'Taglia ' + x.taglia, x.colore].filter(Boolean).map(E).join(', ')}<br><button type="button" data-via="${x.i}">Togli</button></div><b>${eur(x.prezzo)}</b></li>`).join('')}</ul><p class="tot"><span>Spedizione corriere</span>${eur(10)}</p><p class="tot g"><span>Totale</span>${eur(s + 10)}</p><p>In questa anteprima non si paga: sul sito vero qui parte la cassa, con bonifico e PayPal.</p>` : `<p>Il tuo carrello è vuoto.</p>`) + `<button class="x" type="button" aria-label="Chiudi">×</button>`;
  if (!$('#carrello').open) $('#carrello').showModal();
}
addEventListener('click', e => {
  const q = s => e.target.closest(s); let b;
  if (b = q('[data-f]')) { filtro = b.dataset.f; tutti = filtro != 'tutti'; griglia(); $('#testa').classList.remove('aperta'); }
  if (q('#menu a')) { $('#testa').classList.remove('aperta'); $('#apriMenu').ariaExpanded = 'false'; }
  if (b = q('[data-p]')) scheda(b.dataset.p); if (q('#altri')) { tutti = true; griglia(); }
  if (b = q('[data-via]')) { K.splice(+b.dataset.via, 1); salva(); carrello(); }
  if (q('.x') || e.target.matches('dialog')) q('dialog').close(); if (q('#apriCarrello')) carrello();
  if (q('#apriMenu')) $('#apriMenu').ariaExpanded = String($('#testa').classList.toggle('aperta'));
});
$('#modulo').addEventListener('submit', e => { e.preventDefault(); $('#esito').textContent = 'Anteprima: il messaggio non è stato inviato. Sul sito vero arriverà alla manifattura.'; });
salva();
fetch('assets/prodotti.json').then(r => r.json()).then(d => { P = d; griglia(); $('#nastro').innerHTML = P.filter(p => p.linea == 'dannunzio').map(carta).join(''); }).catch(() => { $('#griglia').textContent = 'Non riesco a caricare i prodotti. Ricarica la pagina.'; });

/* ---------- scena 3D guidata dallo scorrimento ---------- */
let S = null, scorso = -1; const film = $('.film'), tappe = $$('.tappa'), filo = $('#filo');
filo.style.strokeDasharray = 1000;
function scorri() {
  const r = film.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  if (p != scorso) { scorso = p; S?.progress(p); const e = $('.eroe'), o = Math.max(0, 1 - p / .035); e.style.opacity = o; e.style.visibility = o ? 'visible' : 'hidden'; tappe.forEach(t => t.classList.toggle('su', p >= +t.dataset.a && p < +t.dataset.b)); }
  $('#testa').classList.toggle('chiara', p > .025 && p < .885 || r.bottom < 90); const f = filo.getBoundingClientRect(); filo.style.strokeDashoffset = ridotto ? 0 : 1000 * (1 - Math.min(1, Math.max(0, (innerHeight * .72 - f.top) / f.height)));
}
addEventListener('scroll', scorri, { passive: true }); addEventListener('resize', () => { scorri(); S && ridotto && S.disegna(); }); scorri();
/* apertura: il logo si disegna, si riempie mentre il 3D si carica, poi va al suo posto nella testata */
const apri = $('#apri'), lettere = $$('#apri path'), html = document.documentElement, nato = performance.now(); let quota = 0, aperto = false;
html.classList.add('attesa'); if (!location.hash) scrollTo(0, 0);
const riempi = () => { const s = (performance.now() - nato) / 1000; let n = 0; lettere.forEach((l, i) => { const si = quota * 12.5 >= i + 1 && s > .55 + i * .085; l.classList.toggle('pieno', si); n += si; }); return n == lettere.length; };
const foto = () => { if (!$('#posa')) $('#scena').insertAdjacentHTML('beforebegin', '<picture id="posa"><source media="(max-aspect-ratio:1/1)" srcset="assets/macchina-telefono.webp"><source media="(max-aspect-ratio:3/2)" srcset="assets/macchina-tavoletta.webp"><img src="assets/macchina-computer.webp" alt=""></picture>'); };
function scopri() {
  if (aperto) return; aperto = true; S?.entra(); const m = $('.marchio'), a = m.getBoundingClientRect(), l = $('#testa .logo').getBoundingClientRect(), fila = innerWidth > 860;
  apri.style.animation = 'none'; html.classList.remove('attesa'); if (fila && !ridotto) $('#testa .logo').style.opacity = 0;
  apri.classList.add('esce'); if (fila && !ridotto) m.style.transform = `translate(${l.left - a.left}px,${l.top + (l.height - a.height * l.width / a.width) / 2 - a.top}px) scale(${l.width / a.width})`; else { m.style.transform = 'translateY(-24px)'; m.style.opacity = 0; }
  setTimeout(() => { $('#testa .logo').style.opacity = ''; apri.hidden = true; }, 1080);
}
const giro = setInterval(() => { const pieno = riempi(), s = performance.now() - nato; if (pieno && s > 2100) { clearInterval(giro); setTimeout(scopri, 420); } else if (s > 11000 && !S) { clearInterval(giro); foto(); lettere.forEach(l => l.classList.add('pieno')); scopri(); } }, 60); // connessione lenta: si entra comunque, con la foto della macchina
try {
  S = await creaScena({ canvas: $('#scena'), base: 'assets/', est: '.json', /* su WordPress: '.glb', più leggero */ ridotto, onProgress: p => { quota = Math.max(quota, p * .92); } });
  window.duecciScena = S; quota = 1; $('#scena').classList.add('ok'); $('#carica').textContent = innerWidth > 860 ? 'Scorri per far partire il lavoro' : ''; S.progress(Math.max(0, scorso));
  if (aperto) $('#posa')?.classList.add('via');
  new IntersectionObserver(([e]) => S.visibile(e.isIntersecting && !document.hidden)).observe($('.palco')); document.addEventListener('visibilitychange', () => S.visibile(!document.hidden && film.getBoundingClientRect().bottom > 0));
} catch (err) { console.warn(err); clearInterval(giro); foto(); lettere.forEach(l => l.classList.add('pieno')); scopri(); $('#carica').textContent = 'L’animazione 3D non è disponibile su questo dispositivo.'; }
