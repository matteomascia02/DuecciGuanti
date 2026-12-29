// Forma del guanto e della pelle, calcolata a parte (in un worker, se il browser lo permette).
const { sin, cos, PI, abs, min, max, sqrt, hypot, exp } = Math;
const cl = (x, a = 0, b = 1) => min(b, max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const smin = (a, b, k) => { const h = cl(.5 + .5 * (b - a) / k); return mix(b, a, h) - k * h * (1 - h); };
export const H0 = .0011;

/* ---------- forma del guanto (metri, vista dal dorso, polsino a y=0) ---------- */
const DITA = [ // base x,y  punta x,y  raggio base, raggio punta
  [-.0325, .112, -.0405, .203, .0112, .0094],
  [-.0108, .118, -.0135, .2215, .0114, .0096],
  [.0112, .117, .0145, .2085, .0112, .0094],
  [.0325, .108, .0425, .178, .0100, .0084],
  [-.027, .058, -.0735, .128, .0165, .0112]];
const larg = y => { // semi-larghezza del corpo
  const p = [[-.02, .0385], [0, .0378], [.03, .0355], [.06, .0385], [.09, .0425], [.12, .0425], [.2, .0425]];
  let i = 0; while (i < p.length - 2 && y > p[i + 1][0]) i++;
  const t = ss(0, 1, (y - p[i][0]) / (p[i + 1][0] - p[i][0])); return mix(p[i][1], p[i + 1][1], t);
};
const cap = (x, y, f) => {
  const [ax, ay, bx, by, ra, rb] = f, dx = bx - ax, dy = by - ay;
  const t = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)), r = mix(ra, rb, t);
  return [hypot(x - ax - dx * t, y - ay - dy * t) - r, r, t];
};
const corpo = (x, y) => { const q = abs(x) - larg(y) + .012, w = y - .1345 + .012; return hypot(max(q, 0), max(w, 0)) + min(max(q, w), 0) - .012; };
const sdLibero = (x, y) => { let d = corpo(x, y); for (let i = 0; i < 5; i++) d = smin(d, cap(x, y, DITA[i])[0], i == 4 ? .012 : .0075); return d; };
export const sdGuanto = (x, y) => max(sdLibero(x, y), -y);

const h2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return mix(mix(h2(i, j), h2(i + 1, j), u), mix(h2(i, j + 1), h2(i + 1, j + 1), u), v) * 2 - 1; };

export const NERV = [-1, 0, 1].map(i => ({ a: [i * .0215 - .001, .132], b: [i * .0145, .046] })); // tre nervature
export const dNerv = (x, y) => { let m = 1; for (const { a, b } of NERV) { const dx = b[0] - a[0], dy = b[1] - a[1], t = cl(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); m = min(m, hypot(x - a[0] - dx * t, y - a[1] - dy * t)); } return m; };

/* pieghe: [x, y, angolo, semilunghezza, larghezza, profondita] */
const PIEGHE = []; { const rnd = i => { const v = sin(i * 91.7) * 4375.85; return v - Math.floor(v); }; let n = 1;
  DITA.forEach(([ax, ay, bx, by, r], d) => { const an = Math.atan2(by - ay, bx - ax) + PI / 2; for (const [t, k] of d == 4 ? [[.5, 3], [.8, 2]] : [[.32, 2], [.55, 3], [.8, 2]]) for (let i = 0; i < k; i++) { const u = t + (i - (k - 1) / 2) * .042 + rnd(n++) * .012; PIEGHE.push([mix(ax, bx, u) + (rnd(n++) - .5) * .006, mix(ay, by, u), an + (rnd(n++) - .5) * .35, r * (.45 + rnd(n++) * .4), .0008 + rnd(n++) * .0005, .0007 + rnd(n++) * .0007]); } });
  for (let i = 0; i < 9; i++) PIEGHE.push([(rnd(n++) - .5) * .05, .026 + i * .0036 + rnd(n++) * .002, (rnd(n++) - .5) * .4, .008 + rnd(n++) * .014, .001 + rnd(n++) * .0009, .0006 + rnd(n++) * .0009]);
  for (let i = 0; i < 5; i++) PIEGHE.push([-.03 + i * .003, .062 + i * .009, .9 - i * .12, .012 + rnd(n++) * .008, .0013, .0008 + rnd(n++) * .0006]);
  for (let i = 0; i < 6; i++) PIEGHE.push([(rnd(n++) - .5) * .06, .06 + rnd(n++) * .05, (rnd(n++) - .5) * 1.6, .008 + rnd(n++) * .012, .0014 + rnd(n++) * .001, .0004 + rnd(n++) * .0004]); }
const pieghe = (x, y) => { let h = 0; for (const [cx, cy, an, L, w, a] of PIEGHE) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy > (L + .006) ** 2) continue; const c = cos(an), q = sin(an), u = dx * c + dy * q, v = -dx * q + dy * c + u * u * 9 + vn(u * 260 + cx * 999, 3) * .0006, e = exp(-((u / L) ** 4)); h += a * e * (-exp(-((v / w) ** 2)) + .45 * exp(-(((v - w * 2) / (w * 1.6)) ** 2)) + .4 * exp(-(((v + w * 2) / (w * 1.6)) ** 2))); } return h; };

export function alt(x, y, dorso) { // guanto finito: vuoto, morbido, appena bombato
  const d = sdLibero(x, y); if (d >= 0) return 0;
  const w = larg(y), qb = 1 - (x / w) ** 2;
  let h = qb > 0 && y < .14 ? .0112 * qb ** .42 * sqrt(1 - ss(.1, .14, y)) : 0;
  for (let i = 0; i < 5; i++) { const [e, r] = cap(x, y, DITA[i]); if (e < 0) { const u = -e / r, g = r * .66 * cl(1 - (1 - u) ** 2.6) ** .6; h = -smin(-h, -g, .006); } }
  h *= sqrt(cl(1 - (1 - cl(-d / .0045)) ** 2));
  const bordo = ss(0, .005, -d), m = vn(x * 38 + 5, y * 24), m2 = vn(x * 90, y * 60 + 7);
  h += bordo * (m * .0016 + m2 * .0006 - .0011 * (1 - abs(vn(x * 30 + y * 22, y * 34))) ** 7 + pieghe(dorso ? x : -x * .93, y));
  if (dorso) { const n = dNerv(x, y); h += .0012 * exp(-((n / .0010) ** 2)) - .0006 * exp(-(((n - .0027) / .0008) ** 2)); }
  h += .0005 * ss(.0085, .0078, y) - .0007 * exp(-(((y - .0085) / .0008) ** 2)); // orlo ripiegato
  h += .00035 * exp(-(((-d - .0011) / .0007) ** 2)) - .00045 * exp(-(((-d - .0024) / .0007) ** 2)); // costa della cucitura
  return max(h, 0);
}
export const curva3 = (x, y) => { const a = max(0, y - .112), k = 1.25 + .7 * vn(x * 42 + 2, 4), t = max(0, -x - .04); return -k * a * a - t * t * 7 + .0025 * vn(x * 9, y * 9); }; // dita appena piegate

/* griglia ritagliata su una sd(x,y): i vertici vicini al bordo vengono portati sul bordo */
function ritaglio(sd, x0, x1, y0, y1, st, fH) {
  const nx = Math.ceil((x1 - x0) / st) + 1, ny = Math.ceil((y1 - y0) / st) + 1, id = new Int32Array(nx * ny).fill(-1), P = [], I = [], D = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[j * nx + i] = sd(x0 + i * st, y0 + j * st);
  const vert = (i, j) => { const k = j * nx + i; if (id[k] >= 0) return id[k]; let x = x0 + i * st, y = y0 + j * st, d = D[k];
    if (d > -st * .55) for (let n = 0; n < 3; n++) { const e = 2e-4, gx = (sd(x + e, y) - sd(x - e, y)) / (2 * e), gy = (sd(x, y + e) - sd(x, y - e)) / (2 * e), g = gx * gx + gy * gy || 1; x -= gx * d / g; y -= gy * d / g; d = sd(x, y); }
    P.push(x, y); return id[k] = P.length / 2 - 1; };
  const T = (a, b, c) => { const c3 = (D[a[1] * nx + a[0]] + D[b[1] * nx + b[0]] + D[c[1] * nx + c[0]]) / 3; if (c3 < st * .3 && max(D[a[1] * nx + a[0]], D[b[1] * nx + b[0]], D[c[1] * nx + c[0]]) < st * 1.1) I.push(vert(...a), vert(...b), vert(...c)); };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    if (D[j * nx + i] > st * 2) continue; const a = [i, j], b = [i + 1, j], c = [i + 1, j + 1], d = [i, j + 1];
    if ((i + j) & 1) { T(a, b, d); T(b, c, d); } else { T(a, b, c); T(a, c, d); } }
  const n = P.length / 2, V0 = []; for (let k = 0; k < id.length; k++) if (id[k] >= 0) V0[id[k]] = k;
  const mk = f => { const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), e = 3e-4, Hh = new Float32Array(nx * ny);
    for (let k = 0; k < Hh.length; k++) if (D[k] < 0) Hh[k] = f(x0 + k % nx * st, y0 + Math.floor(k / nx) * st);
    for (let i = 0; i < n; i++) { const x = P[2 * i], y = P[2 * i + 1], k = V0[i]; let z, gx, gy;
      if (D[k] < -st * 1.6) { z = Hh[k]; gx = (Hh[k + 1] - Hh[k - 1]) / (2 * st); gy = (Hh[k + nx] - Hh[k - nx]) / (2 * st); }
      else { z = f(x, y); gx = (f(x + e, y) - f(x - e, y)) / (2 * e); gy = (f(x, y + e) - f(x, y - e)) / (2 * e); }
      pos.set([x, y, z], 3 * i); const l = hypot(gx, gy, 1); nor.set([-gx / l, -gy / l, 1 / l], 3 * i); } return [pos, nor]; };
  const [pos, nor] = mk(fH), uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) uv.set([P[2 * i] * 5.4 + .5, P[2 * i + 1] * 5.4], 2 * i);
  return { g: { pos, nor, uv, idx: Uint32Array.from(I) }, mk };
}

export function contorno(sd, n = 900) { // percorre sd=0 partendo dal polsino, in senso orario
  let x = -larg(0), y = .0005, p = [], st = .00085;
  for (let i = 0; i < 1600; i++) { const e = 2e-4; let gx = sd(x + e, y) - sd(x - e, y), gy = sd(x, y + e) - sd(x, y - e), l = hypot(gx, gy) || 1; gx /= l; gy /= l;
    x += gy * st; y -= gx * st; for (let k = 0; k < 3; k++) { let a = sd(x + e, y) - sd(x - e, y), b = sd(x, y + e) - sd(x, y - e), q = hypot(a, b) || 1; const d = sd(x, y); x -= a / q * d; y -= b / q * d; }
    if (y < .0004) break; p.push([x, y]); }
  return p;
}

/* una faccia del guanto: distesa (pos, nor) e finita (p1, n1) */
function faccia(dorso, st) {
  const piano = (x, y) => { const d = -sdLibero(x, y); return H0 * sqrt(cl(1 - (1 - cl(d / .0012)) ** 2)) + (dorso ? .0007 * exp(-((dNerv(x, y) / .0011) ** 2)) : 0); };
  const { g, mk } = ritaglio(sdGuanto, -.092, .058, -.001, .234, st, piano), [p, n] = mk((x, y) => alt(x, y, dorso));
  if (!dorso) { for (const a of [g.pos, p, g.nor, n]) for (let i = 2; i < a.length; i += 3) a[i] *= -1; const I = g.idx; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; }
  for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], e = 5e-4, c = curva3(x, y), dx = (curva3(x + e, y) - c) / e, dy = (curva3(x, y + e) - c) / e; p[i + 2] += c; const a = n[i] - n[i + 2] * dx, b = n[i + 1] - n[i + 2] * dy, l = hypot(a, b, n[i + 2]); n[i] = a / l; n[i + 1] = b / l; n[i + 2] /= l; }
  const c = new Float32Array(p.length); for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], d = -sdLibero(x, y), k = pieghe(dorso ? x : -x * .93, y) * 330, q = cl(1 + (k < 0 ? k * .55 : k * .3) + vn(x * 30, y * 30) * .07 - .28 * exp(-((d / .0032) ** 2)) - (dorso ? .16 * exp(-(((dNerv(x, y) - .0024) / .0012) ** 2)) : 0) - .12 * exp(-(((y - .0085) / .0012) ** 2)), .35, 1.25); c.set([q, q ** 1.12, q ** 1.25], i); }
  return { ...g, col: c, p1: p, n1: n };
}
/* pelle intera sul tavolo, con e senza il pezzo tagliato */
const sdPelle = (x, y) => { const a = Math.atan2(y - .11, x), r = hypot(x * 1.02, (y - .11) * .86); return r - (.158 + .009 * sin(a * 3 + 1) + .006 * sin(a * 5 + .4) + .003 * sin(a * 11)); };
const onda = (x, y) => { const d = -sdPelle(x, y), g = sdGuanto(x, y); return .0012 * sqrt(cl(1 - (1 - cl(d / .0012)) ** 2)) + ss(.0, .05, g) * (.0022 + .002 * vn(x * 26, y * 26) + .007 * ss(.03, .1, g) * (.5 + .5 * vn(x * 17 + 3, y * 17))) * ss(0, .03, d); };

/* 0 dorso, 1 palmo, 2 pelle intera, 3 pelle ritagliata */
export const calcola = (i, piccolo) => i < 2 ? faccia(i == 0, piccolo ? .001 : .00075) : ritaglio(i == 2 ? sdPelle : (x, y) => max(sdPelle(x, y), -sdGuanto(x, y)), -.19, .19, -.1, .32, piccolo ? .0016 : .0012, onda).g;
export const forma = (i, piccolo) => new Promise(ok => {
  const qui = () => setTimeout(() => ok(calcola(i, piccolo)), 0);
  try { const w = new Worker(new URL('forme-lavoro.js', import.meta.url), { type: 'module' }), fine = setTimeout(() => { w.terminate(); qui(); }, 6000);
    w.onmessage = e => { clearTimeout(fine); w.terminate(); ok(e.data); }; w.onerror = () => { clearTimeout(fine); qui(); }; w.postMessage([i, piccolo]); } catch { qui(); }
});
