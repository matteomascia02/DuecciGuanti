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
  $('#testa').classList.toggle('chiara', p > .025 && p < .84 || r.bottom < 90); const f = filo.getBoundingClientRect(); filo.style.strokeDashoffset = ridotto ? 0 : 1000 * (1 - Math.min(1, Math.max(0, (innerHeight * .72 - f.top) / f.height)));
}
addEventListener('scroll', scorri, { passive: true }); addEventListener('resize', () => { scorri(); S && ridotto && S.disegna(); }); scorri();
const COL = [['Cuoio', '#83502f', '#e9e2d4'], ['Nero', '#1b1b1d', '#e9e2d4'], ['Bianco', '#e8e0d2', '#cdbfa8'], ['Tabacco', '#4a3021', '#c9a878'], ['Blu', '#1c2740', '#e9e2d4']];
$('#colori').innerHTML = COL.map(([n, c, f], i) => `<button type="button" aria-pressed="${!i}" style="--c:${c};--f:${f}"><i></i>${n}</button>`).join('');
$$('#colori button').forEach((b, i) => b.onclick = () => { $$('#colori button').forEach(x => x.ariaPressed = String(x == b)); S?.colore(COL[i][1], COL[i][2]); });
try {
  S = await creaScena({ canvas: $('#scena'), base: 'assets/', est: '.json', /* su WordPress: '.glb', più leggero */ ridotto, onProgress: p => $('#carica').textContent = `Preparo la macchina da cucire: ${Math.round(p * 100)}%` });
  window.duecciScena = S; $('#scena').classList.add('ok'); $('#carica').textContent = innerWidth > 860 ? 'Scorri per far partire il lavoro' : ''; S.progress(Math.max(0, scorso));
  new IntersectionObserver(([e]) => S.visibile(e.isIntersecting && !document.hidden)).observe($('.palco')); document.addEventListener('visibilitychange', () => S.visibile(!document.hidden && film.getBoundingClientRect().bottom > 0));
  let x0 = null; const c = $('#scena'); c.onpointerdown = e => { x0 = e.clientX; S.tieni(1); c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (x0 != null) { S.ruota((e.clientX - x0) * .008); x0 = e.clientX; } }; c.onpointerup = c.onpointercancel = () => { x0 = null; S.tieni(0); };
} catch (err) { console.warn(err); $('#carica').textContent = 'L’animazione 3D non è disponibile su questo dispositivo.'; }
