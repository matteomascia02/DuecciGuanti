// Scena 3D della home: macchina da cucire, taglio della pelle, cucitura e guanto finito.
// Uso: const s = await creaScena({canvas, base, onProgress}); s.progress(0..1)
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { toCreasedNormals } from './vendor/utils/BufferGeometryUtils.js';
import { H0, NERV, sdGuanto, alt, curva3, contorno, forma } from './forme.js';
import { creaLente, ombreMorbide } from './lente.js';
import { RGBELoader } from './vendor/loaders/RGBELoader.js';

const { sin, cos, PI, abs, min, max, sqrt, hypot, exp } = Math;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => min(b, max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const smin = (a, b, k) => { const h = cl(.5 + .5 * (b - a) / k); return mix(b, a, h) - k * h * (1 - h); };

/* Decori oro in rilievo: disegnati a parte in altissima risoluzione (oro.py) e proiettati sulla macchina.
   L'altezza del disegno dà spessore vero (parallasse), bordi smussati che prendono luce e patina negli incavi. */
function decoriOro(m, tO) {
  const uPx = tO.userData.px = { value: tO.image.width };
  m.onBeforeCompile = s => {
    s.uniforms.tO = { value: tO }; s.uniforms.uPx = uPx;
    s.vertexShader = 'varying vec3 vOp, vOn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOp = position; vOn = normal;');
    s.fragmentShader = `uniform sampler2D tO; uniform float uPx; varying vec3 vOp, vOn; float oroM = 0., oroZ = 0.;
float gr(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float grana(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gr(i), gr(i + vec3(1,0,0)), f.x), mix(gr(i + vec3(0,1,0)), gr(i + vec3(1,1,0)), f.x), f.y), mix(mix(gr(i + vec3(0,0,1)), gr(i + vec3(1,0,1)), f.x), mix(gr(i + vec3(0,1,1)), gr(i + vec3(1,1,1)), f.x), f.y), f.z); }
float ghisa(vec3 p) { return grana(p * 620.) * .6 + grana(p * 1500.) * .4; } vec3 oroN = vec3(0.);
const float ALTO = .0019;
` + s.fragmentShader.replace('#include <map_fragment>', `if (vOp.y > .562 && vOp.y < .612 && vOp.x > .035 && vOp.x < .289) discard; // via la scritta del vecchio marchio dal basamento
#include <map_fragment>
{ vec3 n = normalize(vOn), g = abs(n); vec3 A, B, N; float sc, peso; vec2 o, lo, hi;
  bool piano = n.y > .8 && vOp.y > .93 && vOp.y < .975;
  if (piano) { A = vec3(1,0,0); B = vec3(0,0,1); N = vec3(0,1,0); sc = 1. / .4861; o = (vOp.xz - vec2(-.0896, -.0858)) * sc; lo = vec2(0.); hi = vec2(1., .461); peso = 1.; }
  else { A = normalize(vec3(1,0,0) - n * n.x); B = normalize(cross(n, A)) * -1.; if (B.y > 0.) B = -B; N = n; sc = .5390625 / .24; o = vec2((vOp.x - .02) * sc, .4609375 + (1.19 - vOp.y) * sc); lo = vec2(0., .4612); hi = vec2(.8086, 1.); peso = smoothstep(.22, .4, n.z) * step(.955, vOp.y) * step(0., vOp.z); }
  vec2 dx = dFdx(o), dy = dFdy(o);
  if (peso > 0. && all(greaterThan(o, lo)) && all(lessThan(o, hi))) {
    vec3 V = normalize(cameraPosition - vOp), t = vec3(dot(V, A), dot(V, B), max(dot(V, N), .12));
    vec2 passo = -t.xy / t.z * ALTO * sc; vec2 q = o - passo * .0; float z = 1., h = 0., hp = 0., zp = 1.; vec2 qp = q;
    q = o - passo; qp = q;
    for (int i = 0; i < 28; i++) { h = textureGrad(tO, q, dx, dy).r; if (h >= z) break; hp = h; zp = z; qp = q; z -= 1. / 28.; q += passo / 28.; }
    float a = zp - hp, b = h - z; q = mix(qp, q, clamp(a / max(a + b, 1e-4), 0., 1.));
    h = textureGrad(tO, q, dx, dy).r;
    float e = max(1.2 / uPx, .5 * max(length(dx), length(dy)));
    vec2 d = vec2(textureGrad(tO, q + vec2(e, 0.), dx, dy).r - textureGrad(tO, q - vec2(e, 0.), dx, dy).r, textureGrad(tO, q + vec2(0., e), dx, dy).r - textureGrad(tO, q - vec2(0., e), dx, dy).r) / (2. * e) * ALTO * sc;
    d *= min(1., 1.5 / max(length(d), 1e-4)); 
    oroM = smoothstep(.10, .26, h) * peso; oroZ = peso; oroN = normalize(N - A * d.x - B * d.y);
    float largo = textureLod(tO, q, log2(uPx) - 8.4).r, cavo = clamp(.62 + (h - largo) * .75, .22, 1.08);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .60, .235) * cavo, oroM);
  } }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>').replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
if (metalnessFactor > .5) { oroM = 0.; oroZ = 0.; diffuseColor.rgb = texture2D(map, vMapUv).rgb; }
if (vOp.y > 1.03 && vOp.y < 1.2 && vOp.x > -.004 && vOp.x < .0262 && diffuseColor.r < .3) { metalnessFactor = 1.; roughnessFactor = .3; diffuseColor.rgb = vec3(.42, .425, .435); }
float ferro = step(.5, metalnessFactor), lont = clamp(1. - length(fwidth(vOp)) * 900., 0., 1.), usura = grana(vOp * 34.) * .6 + grana(vOp * 90.) * .4;
if (ferro < .5) { diffuseColor.rgb = max(diffuseColor.rgb, vec3(.0065, .0063, .0062)) * (.8 + .5 * usura); roughnessFactor = .47 + .16 * usura; }
else { roughnessFactor = clamp(roughnessFactor * .7 + .2 + .12 * usura, .32, .8); diffuseColor.rgb *= .8 + .18 * usura; }
{ float w = grana(vOp * 260.) * .6 + grana(vOp * 700.) * .4, via = smoothstep(.70, .80, w * .62 + usura * .42) * .85; oroM *= 1. - via; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .010, .008), via * oroZ * (1. - ferro)); }
roughnessFactor = mix(roughnessFactor, .25 + .2 * usura, oroM); metalnessFactor = mix(metalnessFactor, 1., oroM);`).replace('#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
{ float k = lont * (1. - oroM) * mix(.13, .05, ferro), g0 = ghisa(vOp); vec3 gg = vec3(ghisa(vOp + vec3(.0004, 0., 0.)), ghisa(vOp + vec3(0., .0004, 0.)), ghisa(vOp + vec3(0., 0., .0004))) - g0;
  vec3 v = normalize((viewMatrix * vec4(oroN + 1e-6, 0.)).xyz); normal = normalize(mix(normal, v, oroZ)); clearcoatNormal = normalize(mix(clearcoatNormal, v, oroZ)); vec3 gv = (viewMatrix * vec4(gg, 0.)).xyz * k * 4.; normal = normalize(normal - gv); clearcoatNormal = normalize(clearcoatNormal - gv * .5); }`).replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
material.clearcoat *= 1. - .75 * oroM;`);
  };
}

/* La luce che entra un poco nella pelle e nel filo e ne esce più calda (subsurface scattering):
   passaggio morbido fra luce e ombra, e bordi sottili che si accendono in controluce. */
function sottopelle(m, tinta, quanto) {
  const altro = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { altro.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
for (int i = 0; i < NUM_DIR_LIGHTS; i++) { vec3 L = directionalLights[i].direction, N = geometryNormal; float nl = dot(N, L), avvolta = pow(clamp((nl + .45) / 1.45, 0., 1.), 2.) - clamp(nl, 0., 1.) * .5, dietro = pow(clamp(dot(geometryViewDir, -normalize(L + N * .35)), 0., 1.), 3.) * pow(1. - clamp(dot(N, geometryViewDir), 0., 1.), 1.5);
  reflectedLight.directDiffuse += directionalLights[i].color * (max(avvolta, 0.) * .35 + dietro * 2.2) * (material.diffuseColor * .5 + vec3(${tinta})) * ${quanto.toFixed(3)}; }`); };
  m.customProgramCacheKey = () => 'sotto' + tinta + quanto + altro; return m;
}

/* Piano di lavoro: tavole di legno vero fotografato, ognuna con la sua venatura, con fughe, pori in rilievo e segni d'uso */
function legnoVero(m, tL, tV) {
  m.onBeforeCompile = s => { s.uniforms.tL = { value: tL }; s.uniforms.tV = { value: tV };
    s.vertexShader = 'varying vec3 vPw, vNw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPw = position; vNw = normal;');
    s.fragmentShader = `varying vec3 vPw, vNw; uniform sampler2D tL, tV; uniform mat3 normalMatrix; vec3 vena = vec3(.5); float fuga = 0., lato = 0., unto = 0.; bool sopra = true;
float ca(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(ca(i), ca(i + vec2(1, 0)), f.x), mix(ca(i + vec2(0, 1)), ca(i + vec2(1, 1)), f.x), f.y); }
` + s.fragmentShader.replace('#include <map_fragment>', `{ vec3 a = abs(vNw); sopra = a.z > .5; float B = .152, y = vPw.y + .304, n = floor(clamp(y / B, 0., 3.)), f = y - n * B, e = min(f, B - f); if (y < .02 || y > .588) e = B;
  vec2 q = sopra ? vPw.xy : a.y > a.x ? vec2(vPw.x, vPw.y + vPw.z) : vec2(vPw.z * .35, vPw.y), g = vec2(q.y, q.x) * 1.15; vec2 gx = dFdx(g), gy = dFdy(g); if (max(length(gx), length(gy)) > .2) { gx = gy = vec2(.001); } g += vec2(ca(vec2(n, 3.)), ca(vec2(n, 7.)));
  vec3 c = textureGrad(tL, g, gx, gy).rgb; vena = textureGrad(tV, g, gx, gy).rgb; float tono = ca(vec2(n, 11.));
  unto = ru(vPw.xy * 7. + 3.) * .55 + ru(vPw.xy * 19.) * .3 + ru(vPw.xy * 60.) * .15;
  c *= mix(vec3(.84, .82, .80), vec3(1.06, 1.05, 1.03), tono) * (.80 + .36 * unto); c *= .82 + .36 * smoothstep(.25, .6, vena.b);
  if (sopra) { float w = fwidth(vPw.y); fuga = 1. - smoothstep(.0004, .0013 + w, e); lato = sign(f - B * .5) * (1. - smoothstep(.0006, .0032 + w, e)); c *= 1. - .82 * fuga; }
  c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, .78) * vec3(1.62, 1.6, 1.56); diffuseColor.rgb *= c; }`).replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(.40 + (vena.b - .5) * .5 + .22 * (unto - .4) + fuga * .4, .26, .95);`).replace('#include <normal_fragment_maps>', `if (sopra) { vec2 d = (vena.xy - .5) * .85; normal = normalize(normalMatrix * vec3(d.y, d.x - lato * .55, 1.)); }`); };
  return m;
}

export async function creaScena({ canvas, base = 'assets/', onProgress = () => {}, ridotto = false, est = '.glb' }) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; const LEGGERO = innerWidth < 900; ombreMorbide(LEGGERO);
  const S = new THREE.Scene(); S.environmentIntensity = 1;
  const cam = new THREE.PerspectiveCamera(30, 1, .01, 20), A = R.capabilities.getMaxAnisotropy(), lente = creaLente(R, cam, LEGGERO);

  /* le forme di guanto e pelle si calcolano in parallelo, senza fermare la pagina */
  const forme = Promise.all([0, 1, 2, 3].map(i => forma(i, innerWidth < 700)));

  /* caricamento con avanzamento reale */
  const HD = innerWidth > 900 && R.capabilities.maxTextureSize >= 8192 ? '4k' : '2k';
  const F = ['singer' + est, 'shears' + est, 'studio.json', 'pelle-normale-1k.webp', 'pelle-colore-1k.webp', 'pelle-ruvida-1k.webp', 'legno.webp', 'oro-rilievo-2k.webp', 'legno-rilievo.webp'], got = F.map(() => 0), TOT = est == '.glb' ? 4295228 : 4982760;
  const buf = await Promise.all(F.map(async (f, i) => { const q = await (globalThis.duecciPrima?.[f] ?? fetch(base + f)); if (!q.ok) throw Error(f + ' ' + q.status); const rd = q.body.getReader(), c = []; for (;;) { const { done, value } = await rd.read(); if (done) break; c.push(value); got[i] += value.length; onProgress(cl(got.reduce((a, b) => a + b) / TOT)); } const b = new Blob(c); if (!f.endsWith('.json')) return b.arrayBuffer(); const s = atob(JSON.parse(await b.text())), u = new Uint8Array(s.length); for (let k = 0; k < s.length; k++) u[k] = s.charCodeAt(k); return u.buffer; }));

  const L = new GLTFLoader(), [mac, forb] = await Promise.all([L.parseAsync(buf[0], ''), L.parseAsync(buf[1], '')]);
  const tex = async (b, srgb, flip) => { const t = new THREE.Texture(await createImageBitmap(new Blob([b], { type: 'image/webp' }), { imageOrientation: flip ? 'flipY' : 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = A; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  const [tN, tC, tR, tL, tO, tV] = await Promise.all(buf.slice(3).map((b, i) => tex(b, i == 1 || i == 3 || i == 5, i < 3)));
  tO.format = THREE.RedFormat; tO.wrapS = tO.wrapT = THREE.ClampToEdgeWrapping;
  { const h = new RGBELoader().parse(buf[2]), t = new THREE.DataTexture(h.data, h.width, h.height, THREE.RGBAFormat, h.type); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.flipY = true; t.needsUpdate = true; const g = new THREE.PMREMGenerator(R); S.environment = g.fromEquirectangular(t).texture; g.dispose(); t.dispose(); }


  /* macchina: cuocio le trasformazioni nei vertici, così ogni pezzo ruota attorno al suo perno */
  const pz = {}; mac.scene.updateMatrixWorld(true);
  const G = new THREE.Group(); S.add(G);
  mac.scene.traverse(o => { if (!o.isMesh) return; const g = o.geometry.clone(); for (const k of ['position', 'normal']) { const a = g.attributes[k], f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) f.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3); g.setAttribute(k, new THREE.BufferAttribute(f, 3)); } g.deleteAttribute('tangent'); g.applyMatrix4(o.matrixWorld);
    const m = o.material.clone(); for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) t.anisotropy = A;
    if (/^(rotator|part|needle|lever|circle|addons)/.test(o.name)) m.roughness = 1.65;
    const M = new THREE.Mesh(g, m); M.castShadow = M.receiveShadow = true; pz[o.name.split('_')[0]] = M; G.add(M); });
  const perno = (M, y, z) => { M.geometry.translate(0, -y, -z); M.position.set(0, y, z); };
  perno(pz.rotator, 1.134, .0255); perno(pz.circle, .5465, -.0395);
  { const o = pz.main.material, m = new THREE.MeshPhysicalMaterial({ map: o.map, normalMap: o.normalMap, normalScale: new THREE.Vector2(.35, .35), roughnessMap: o.roughnessMap, metalnessMap: o.metalnessMap, roughness: 1, metalness: 1, clearcoat: .22, clearcoatRoughness: .38, specularIntensity: .8 }); decoriOro(m, tO); pz.main.material = m; }
  const uAgo = { value: 0 };
  pz.string.material = new THREE.MeshStandardMaterial({ color: 0xe9e2d4, roughness: .7 });
  pz.string.material.onBeforeCompile = s => { s.uniforms.uA = uAgo; s.vertexShader = 'uniform float uA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=uA*(1.-smoothstep(.99,1.06,position.y));'); };
  const rc = new THREE.Raycaster(), giu = (x, z, y = 1.02) => { rc.set(V(x, y, z), V(0, -1, 0)); const h = rc.intersectObject(pz.main)[0]; return h ? h.point.y : null; };
  const yT = giu(-.35, .1), yP = giu(-.03, .034, .97) ?? yT + .004;
  const AGO = V(.0285, yP, .034);


  const [F0, F1, F2, F3] = await forme;
  /* pelle */
  const pelle = c => sottopelle(new THREE.MeshPhysicalMaterial({ color: c, map: tC, normalMap: tN, normalScale: new THREE.Vector2(.9, .9), roughnessMap: tR, roughness: 1, specularIntensity: .75, side: 0 }), '.011, .0075, .0065', .9);
  const AV = '#2b2c31', mG = Object.assign(pelle(AV), { vertexColors: true }), mH = pelle(AV), mI = new THREE.MeshStandardMaterial({ color: 0x8b867f, map: tC, normalMap: tN, roughness: 1, side: 1 });

  const guanto = new THREE.Group(), gonfio = { value: 0 };
  const morf = m => { const altro = m.onBeforeCompile, k = m.customProgramCacheKey(); m.customProgramCacheKey = () => 'morf' + k; m.onBeforeCompile = (s, r) => { altro.call(m, s, r); s.uniforms.uG = gonfio; s.vertexShader = 'uniform float uG;attribute vec3 p1,n1;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(mix(normal,n1,uG));').replace('#include <begin_vertex>', 'vec3 transformed=mix(position,p1,uG);'); }; return m; };
  const ombra = morf(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
  const maglia = a => { const g = new THREE.BufferGeometry(); for (const [k, n, d] of [['pos', 'position', 3], ['nor', 'normal', 3], ['uv', 'uv', 2], ['col', 'color', 3], ['p1', 'p1', 3], ['n1', 'n1', 3]]) if (a[k]) g.setAttribute(n, new THREE.BufferAttribute(a[k], d)); g.setIndex(new THREE.BufferAttribute(a.idx, 1)); return g; };
  const faccia = (a, mat) => { const g = maglia(a); g.boundingSphere = new THREE.Sphere(V(0, .11, 0), .3); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = ombra; return m; };
  const su = faccia(F0, morf(mG)), sotto = faccia(F1, mG), dentro = new THREE.Mesh(su.geometry, morf(mI)), dentro2 = new THREE.Mesh(sotto.geometry, mI);
  guanto.add(su, sotto, dentro, dentro2); S.add(guanto);


  /* punti: piccole capsule di filo, istanziate */
  const altezzaPt = (x, y) => mix(H0 + .0002, alt(x, y, true) + curva3(x, y), gonfio.value);
  const riga = []; // sei file lungo le tre nervature, in ordine di cucitura
  for (const { a, b } of NERV) for (const s of [-1, 1]) { const n = 24, dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy); for (let i = 0; i < n; i++) { const t = (i + .5) / n; riga.push([a[0] + dx * t + s * dy / l * .0027, a[1] + dy * t - s * dx / l * .0027, Math.atan2(dy, dx), i]); } if (s > 0) riga.push(...riga.splice(-n).reverse()); }
  const via = contorno(sdGuanto), bordo = []; { let acc = 0; for (let i = 1; i < via.length; i++) { acc += hypot(via[i][0] - via[i - 1][0], via[i][1] - via[i - 1][1]); if (acc > .0034) { acc = 0; const j = min(i + 1, via.length - 1), k = max(i - 1, 0), tx = via[j][0] - via[k][0], ty = via[j][1] - via[k][1], l = hypot(tx, ty) || 1; const x = via[i][0] + ty / l * .0021, y = via[i][1] - tx / l * .0021; if (sdGuanto(x, y) < -.0012) bordo.push([x, y, Math.atan2(ty, tx)]); } } }
  const orlo = []; for (let x = -.034; x < .035; x += .0034) orlo.push([x, .0062, 0]);
  const rit = document.createElement('canvas'); rit.width = 64; rit.height = 32; { const c = rit.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 32); c.strokeStyle = '#000'; c.lineWidth = 3.5; for (let i = -4; i < 12; i++) { c.beginPath(); c.moveTo(i * 8, 0); c.lineTo(i * 8 + 16, 32); c.stroke(); } } const tw = new THREE.CanvasTexture(rit); tw.wrapS = tw.wrapT = THREE.RepeatWrapping; tw.rotation = PI / 2; tw.repeat.set(1, 1);
  const filo = sottopelle(new THREE.MeshPhysicalMaterial({ color: 0xe9e2d4, roughness: .75, bumpMap: tw, bumpScale: 1.2, sheen: .5, sheenRoughness: .6 }), '.10, .07, .045', 1);
  const punti = (arr, lung, gr) => { const g = new THREE.CapsuleGeometry(gr, lung - gr * 2, 4, 10); g.rotateZ(-PI / 2); const m = new THREE.InstancedMesh(g, filo, arr.length); m.castShadow = true; m.frustumCulled = false; guanto.add(m); return m; };
  const pR = punti(riga, .0030, .0004), pB = punti(bordo.concat(orlo), .0026, .00034), O = new THREE.Object3D(); let gU = -1;
  const posa = () => { if (abs(gU - gonfio.value) < .002) return; gU = gonfio.value; for (const [m, a] of [[pR, riga], [pB, bordo.concat(orlo)]]) { a.forEach(([x, y, r], i) => { const e = .0011, h = altezzaPt(x, y), ax = cos(r), ay = sin(r), hh = (altezzaPt(x + ax * e, y + ay * e) - altezzaPt(x - ax * e, y - ay * e)) / (2 * e); O.position.set(x, y, h + .0001); O.rotation.set(0, 0, r); O.rotateY(-Math.atan(cl(hh, -2, 2))); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; } };


  /* pelle intera sul tavolo, con e senza il pezzo tagliato */
  const pel1 = new THREE.Mesh(maglia(F2), mH), pel2 = new THREE.Mesh(maglia(F3), mH);
  const HIDE = V(-.292, yT + .0003, .118), piel = new THREE.Group(); piel.add(pel1, pel2); piel.position.copy(HIDE); piel.rotation.x = -PI / 2; pel1.castShadow = pel2.castShadow = pel1.receiveShadow = pel2.receiveShadow = true; S.add(piel);
  const curva = new THREE.CatmullRomCurve3(via.filter((_, i) => i % 4 == 0).map(([x, y]) => V(x, y, .0015))), tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 700, .00045, 5), new THREE.MeshStandardMaterial({ color: 0xe4ded2, roughness: 1 })); piel.add(tubo); const nT = tubo.geometry.index.count;


  /* forbici */
  const FO = new THREE.Group(), lame = []; forb.scene.updateMatrixWorld(true); forb.scene.traverse(o => { if (o.isMesh) { const g = o.geometry.clone(); const a = g.attributes.position, f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) f.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3); g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.applyMatrix4(o.matrixWorld).translate(-.286, -.24, 0); const m = new THREE.Mesh(g, o.material); m.castShadow = true; m.material.roughness = .55; m.material.metalness = 1; lame.push(m); FO.add(m); } }); FO.scale.setScalar(.047); FO.rotation.order = 'YXZ'; S.add(FO);

  /* piano del tavolo in rovere sbiancato, con l'incasso per la base della macchina */
  { const rr = (o, x0, x1, y0, y1, q) => { o.moveTo(x0 + q, y0); o.lineTo(x1 - q, y0); o.quadraticCurveTo(x1, y0, x1, y0 + q); o.lineTo(x1, y1 - q); o.quadraticCurveTo(x1, y1, x1 - q, y1); o.lineTo(x0 + q, y1); o.quadraticCurveTo(x0, y1, x0, y1 - q); o.lineTo(x0, y0 + q); o.quadraticCurveTo(x0, y0, x0 + q, y0); return o; };
    const sh = rr(new THREE.Shape(), -.516, .562, -.304, .304, .02); sh.holes.push(rr(new THREE.Path(), -.0915, .3985, -.140, .0878, .013)); const g = new THREE.ExtrudeGeometry(sh, { depth: .034, bevelEnabled: true, bevelSize: .0018, bevelThickness: .0018, bevelSegments: 3, curveSegments: 10 });
    const m = new THREE.Mesh(g, legnoVero(new THREE.MeshPhysicalMaterial({ clearcoat: .1, clearcoatRoughness: .4, specularIntensity: .7 }), tL, tV)); m.rotation.x = -PI / 2; m.position.y = yT - .0355; m.castShadow = m.receiveShadow = true; S.add(m); }


  /* rocchetti di filo sul tavolo */
  const pr = [[0, 0], [.0125, 0], [.0125, .0025], [.007, .005], [.007, .033], [.0125, .0355], [.0125, .038], [.003, .038], [.003, .03]].map(p => new THREE.Vector2(...p)), legnoR = new THREE.LatheGeometry(pr, 48), fp = []; for (let i = 0; i <= 700; i++) { const t = i / 700, a = t * PI * 2 * 38, y = .0062 + .0258 * (.5 - .5 * cos(t * PI * 2)), r = .0104 + .0006 * sin(t * PI); fp.push(V(cos(a) * r, y, sin(a) * r)); } const filoR = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fp), 1500, .00042, 4);
  const rocchetto = (x, z, c, s = 1) => { const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: 0xb98a5a, roughness: .55 }); g.add(new THREE.Mesh(legnoR, w)); const core = new THREE.Mesh(new THREE.CylinderGeometry(.0104, .0104, .027, 40), new THREE.MeshPhysicalMaterial({ color: c, roughness: .6, sheen: .6 })); core.position.y = .019; g.add(core, new THREE.Mesh(filoR, core.material)); g.traverse(o => o.castShadow = o.receiveShadow = true); g.position.set(x, yT, z); g.scale.setScalar(s); S.add(g); return g; };
  rocchetto(-.062, .205, 0xe9e2d4, 1.15); rocchetto(-.022, .232, 0x141416, 1); const cad = rocchetto(-.1, .245, 0xa98a62, 1); cad.rotation.set(PI / 2, 0, .7); cad.position.y = yT + .0125;

  const ROT = new THREE.Group(); S.add(ROT);
  /* rotoli di pelle negli altri colori */
  const nr = [tC, tN, tR].map(t => { const q = t.clone(); q.repeat.set(5.4, 5.4); q.needsUpdate = true; return q; });
  const rotolo = (c, y, z, x, L) => { const e = [], i = [], N = 240; for (let k = 0; k <= N; k++) { const a = k / N * PI * 2 * 4.3, r = .005 + .0034 * a / (PI * 2) + (k > N - 12 ? (k - N + 12) * .0002 : 0); e.push([cos(a) * (r + .0007), sin(a) * (r + .0007)]); i.push([cos(a) * (r - .0007), sin(a) * (r - .0007)]); } const sh = new THREE.Shape(e.concat(i.reverse()).map(p => new THREE.Vector2(...p))); const m = pelle(c); [m.map, m.normalMap, m.roughnessMap] = nr; const M = new THREE.Mesh(toCreasedNormals(new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false, steps: 1 }), .7), m); M.rotation.y = PI / 2; M.position.set(x, y, z); M.castShadow = M.receiveShadow = true; ROT.add(M); };
  rotolo('#17171a', yT + .0205, -.215, -.45, .3); rotolo('#e6dccb', yT + .0205, -.258, -.47, .31); rotolo('#5b371f', yT + .056, -.237, -.44, .27);


  /* luci */
  const sole = new THREE.DirectionalLight(0xfff1e2, 2.3); sole.position.set(-1.45, 2.1, -.95); sole.target.position.set(-.05, .95, .02); sole.castShadow = true; sole.shadow.mapSize.setScalar(2048); Object.assign(sole.shadow.camera, { left: -.62, right: .62, top: .5, bottom: -.5, near: .5, far: 4 }); sole.shadow.bias = -.0002; sole.shadow.normalBias = .0012; sole.shadow.radius = 5; S.add(sole, sole.target);
  const contro = new THREE.DirectionalLight(0xffffff, .45); contro.position.set(1.6, 1.7, -1.4); S.add(contro);
  const lampada = new THREE.PointLight(0xffe2bd, 0, .5, 2); lampada.position.set(-.03, 1.07, .1); S.add(lampada); // la lucina della macchina

  /* ---------- regia ---------- */
  let ROTA = null; const T = { pelle: .16, taglio: .34, passa: .54, cuce: .62, fine: .82 };
  let W = 0, H = 0, t = 0, tv = 0, spinta = 0, vis = true, gira = 0, prima = 0, pronto = false, PIATTA = false, qualita = 1, media = .016, prova0 = Infinity, fuoco = 1, apre = 1, arrivo = 1, mx = 0, my = 0, px_ = 0, py_ = 0;
  const wide = () => cl((W / H - .7) / .8); // 0 telefono, 1 desktop
  const due = guanto.clone(); S.add(due); const pR2 = due.children[4], pB2 = due.children[5];
  const filoD = filo.clone(); filoD.onBeforeCompile = filo.onBeforeCompile; filoD.customProgramCacheKey = filo.customProgramCacheKey; filoD.transparent = true; pR2.material = filoD; pR2.instanceMatrix = pR.instanceMatrix; pB2.instanceMatrix = pB.instanceMatrix;
  const N = riga.length, cum = [0]; for (let i = 1; i < N; i++) cum.push(cum[i - 1] + (hypot(riga[i][0] - riga[i - 1][0], riga[i][1] - riga[i - 1][1]) > .0034 ? 7 : 1)); const PASSI = cum[N - 1] + 1;
  const dove = s => { let i = 0, h = N - 1; while (i < h) { const m = (i + h + 1) >> 1; cum[m] <= s ? i = m : h = m - 1; } const d = i < N - 1 ? cum[i + 1] - cum[i] : 1, f = cl((s - cum[i]) / d), P = riga[i], Q = riga[min(i + 1, N - 1)], sal = d > 1, a = sal ? ss(.12, .88, f) : ss(.45, .95, f);
    return { x: mix(P[0], Q[0], a), y: mix(P[1], Q[1], a), su: sal ? sin(f * PI) * .0025 : 0, alzo: sal || i == N - 1 ? 1 : .5 + .5 * cos(f * 2 * PI), giro: i + (sal ? 0 : f), fatti: min(N, i + (f > .5 || sal ? 1 : 0)) }; };
  const cv = new THREE.CatmullRomCurve3([V(), V(), V(), V()], false, 'centripetal'), lungo = (u, out, ...P) => { cv.points = P; return cv.getPoint(cl(u), out); };
  const POSATO = V(.33, yT + .0012, .262), QP = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 1.32));
  let sA = 40, sB = 0, velA = 3, velB = 0, riposo = 0;
  if (!ridotto && matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  function camera(time, dt = .016) {
    const w = wide(), C = [
      [0, V(mix(-.05, -.33, w), 1.24, mix(1.15, .78, w)), V(mix(.15, .16, w), mix(1.02, 1.045, w), 0), mix(38, 30, w)],
      [.125, V(-.42, 1.2, .66), V(.08, 1.03, 0), 30],
      [.2, V(-.5, 1.03, .235), V(-.285, .95, -.09), 30],
      [.31, V(-.36, 1.05, .2), V(-.285, .95, -.06), 30],
      [.4, V(-.36, mix(1.5, 1.36, w), .3), V(-.29, .93, .005), 32],
      [.54, V(-.25, mix(1.5, 1.38, w), .34), V(-.27, .93, .0), 32],
      [.62, V(-.12, 1.09, .3), V(.0, .965, .02), 30],
      [.7, V(-.085, 1.015, .175), V(.022, .966, .034), 28],
      [.8, V(-.125, 1.05, .165), V(.02, .97, .03), 28],
      [.85, V(-.16, mix(1.3, 1.2, w), mix(.95, .74, w)), V(0, 1.1, .1), 30],
      [.925, V(0, 1.69, mix(1.5, .98, w)), V(0, 1.71, .15), 30],
      [1, V(0, 1.73, mix(1.42, .88, w)), V(0, 1.745, .15), 30]];
    let i = 0; while (i < C.length - 2 && t > C[i + 1][0]) i++; const a = C[i], b = C[i + 1], u = ss(0, 1, (t - a[0]) / (b[0] - a[0]));
    const p = a[1].clone().lerp(b[1], u), q = a[2].clone().lerp(b[2], u); if (!ridotto) { p.x += sin(time * .23) * .006; p.y += sin(time * .31) * .004; }
    // l'inquadratura accompagna il guanto quando viene spostato e quando sale
    if (guanto.visible) { CG.copy(cen).applyQuaternion(guanto.quaternion).multiplyScalar(guanto.scale.x).add(guanto.position); q.lerp(CG, max(mix(.92, .55, w) * ss(T.passa, T.passa + .03, t) * (1 - ss(T.cuce - .02, T.cuce + .015, t)), ss(T.fine - .015, T.fine + .03, t))); }
    if (arrivo < 1) { arrivo = min(1, arrivo + dt / 2.4); const e = 1 - (1 - arrivo) ** 4; p.sub(q).multiplyScalar(1 + .3 * (1 - e)).add(q); }
    { const k = 1 - exp(-dt * 3), l = p.distanceTo(q); px_ += (mx - px_) * k; py_ += (my - py_) * k; p.x += px_ * l * .07; p.y -= py_ * l * .045; fuoco = l; apre = mix(.9, .5, max(1 - ss(.03, .13, t), ss(.84, .92, t))); }
    cam.position.copy(p); cam.lookAt(q); cam.fov = mix(a[3], b[3], u);
    // spazio per i testi: soggetto a destra su desktop, in alto su telefono
    const h0 = 1 - ss(.02, .13, t), ox = mix(0, mix(-.12, -.115, h0), w) * (1 - ss(.82, .92, t)), oy = mix(mix(mix(.1, 0, ss(.82, .92, t)), -.24, h0), 0, w); PIATTA ? cam.clearViewOffset() : cam.setViewOffset(W, H, ox * W, oy * H, W, H); cam.updateProjectionMatrix();
  }
  const EUL = new THREE.Euler(), Q0 = new THREE.Quaternion().setFromEuler(EUL.set(-PI / 2, 0, 0)), Q1 = new THREE.Quaternion();
  const CG = new THREE.Vector3();
  su.geometry.computeBoundingBox(); const cen = su.geometry.boundingBox.getCenter(new THREE.Vector3()); cen.z = 0;
  function stato(time, dt) {
    S.environmentRotation.y = ROTA ?? mix(mix(3, 2.55, ss(.08, .2, t)), .117, ss(.82, .93, t)) + (ridotto ? 0 : sin(time * .28) * .16); lampada.intensity = .035 * ss(.58, .64, t) * (1 - ss(.82, .86, t));
    /* la macchina: passi di cucitura continui, con salti morbidi da una fila all'altra */
    const uC = cl((t - T.cuce - .005) / (T.fine - T.cuce - .025)), inizio = t < .13, conB = t > .45; let vA = 0, vB = 0;
    if (!ridotto && inizio) { if (sA < PASSI) vA = (3 + min(spinta, 5)) * (1 - ss(.02, .045, t)); else { riposo += dt; if (riposo > 3.4) { sA = 0; riposo = 0; } } }
    if (conB) { const lo = PASSI * uC, hi = PASSI * min(1, uC + (t > T.cuce ? .2 : 0)); vB = sB < lo ? (lo - sB) * 5 + 3 : sB > hi ? (hi - sB) * 6 : !ridotto && sB < hi ? min(3.2, (hi - sB) * 3) : 0; if (ridotto) { sB = lo; vB = 0; } }
    spinta *= exp(-dt * 3); velA += (vA - velA) * (1 - exp(-dt * 5)); velB += (vB - velB) * (1 - exp(-dt * 9)); sA = cl(sA + velA * dt, 0, PASSI); sB = cl(sB + velB * dt, 0, PASSI);
    const A = dove(sA), B = dove(sB), M = conB ? B : A, su0 = conB ? 1 - ss(T.cuce - .012, T.cuce, t) + ss(T.fine - .012, T.fine, t) : ss(.03, .045, t), alzo = mix(M.alzo, 1, cl(su0)), corsa = min(1, abs(conB ? velB : velA) / 12);
    uAgo.value = pz.needle.position.y = -.004 + alzo * .017; pz.rotator.rotation.x = M.giro * 2 * PI; pz.circle.rotation.x = M.giro * .7;
    G.position.set(sin(time * 71) * .00022 * corsa, sin(time * 93 + 1) * .00016 * corsa, 0);
    pz.lever.position.y = 0;
    // posizione del guanto sotto l'ago
    const sotto_ = o => V(AGO.x - o.x, AGO.y + .003 + o.su, AGO.z + o.y), pMac = sotto_(B), pHide = V(HIDE.x, HIDE.y + .0012, HIDE.z), pFin = V(0, 1.6, .15);
    const taglio = cl((t - T.taglio - .015) / (T.passa - T.taglio - .045)), m1 = ss(T.passa - .015, T.cuce, t), m2 = ss(T.fine, .925, t);
    pel1.visible = taglio < 1; pel2.visible = !pel1.visible; tubo.visible = taglio > 0 && taglio < 1; tubo.geometry.setDrawRange(0, Math.floor(nT * taglio / 30) * 30);
    /* il primo guanto: cucito all'apertura, poi scivola via e resta posato sul tavolo */
    { const u = ss(.042, .135, t), torna = ss(.9, 2.6, riposo), a = sotto_(A); if (torna > 0) a.lerp(sotto_(dove(0)), torna); filoD.opacity = riposo > 0 ? 1 - ss(.2, 1.1, riposo) : ss(0, .5, sA); due.visible = m2 < .25;
      lungo(u, due.position, a, V(a.x + .015, a.y + .014, a.z + .075), V(.13, yP + .062, .29), POSATO); due.quaternion.copy(Q0).slerp(QP, ss(.3, 1, u)); pR2.count = max(A.fatti, Math.round(N * ss(.042, .066, t))); pB2.count = 0; due.scale.setScalar(1); }
    /* il secondo: tagliato, portato sotto l'ago, cucito e sollevato */
    guanto.visible = taglio >= 1; gonfio.value = .12 * max(1 - ss(.07, .13, t), m1);
    lungo(m1, guanto.position, pHide, V(pHide.x + .05, yP + .085, pHide.z + .06), V(pMac.x - .05, yP + .03, pMac.z + .09), pMac);
    { const o = sin(m1 * PI); guanto.quaternion.setFromEuler(EUL.set(-PI / 2 + .3 * o, .16 * o, -.22 * o, 'XYZ')); }
    if (m2 > 0) { const v = guanto.position.clone(); lungo(m2, guanto.position, v, V(v.x + .01, v.y + .035, v.z + .1), V(.01, 1.36, .3), pFin); Q1.setFromEuler(EUL.set(0, gira - .35, 0, 'YXZ')); guanto.quaternion.slerp(Q1, ss(.12, .95, m2)); gonfio.value = mix(.12, 1, ss(.1, .9, m2));
      CG.copy(cen).applyQuaternion(guanto.quaternion).multiplyScalar(1.28); const w = ss(.3, 1, m2); guanto.position.x -= CG.x * w; guanto.position.y += (1.745 - pFin.y - CG.y) * w; guanto.position.z -= CG.z * w; }
    if (m2 > 0) { if (!ridotto) gira += dt * .32 * m2; } else gira = 0; // giro lento e completo
    S.environmentIntensity = mix(.74, 1, m2); contro.intensity = .45 + 2.6 * m2; mG.specularIntensity = .75 + .25 * m2; mG.roughness = 1 - .2 * m2;
    guanto.scale.setScalar(1 + m2 * .28);
    posa(); pR.count = t < T.cuce - .005 ? 0 : m2 > .1 ? N : B.fatti; pB.count = Math.round(ss(.84, .95, t) * pB.instanceMatrix.count);
    { const e = ss(.02, .13, t), f = 1 - e, a = sin(e * PI) * .07; piel.position.set(HIDE.x - f * .75, HIDE.y + a, HIDE.z); piel.rotation.y = f * .5; ROT.position.set(-f * .75, a * 1.4, 0); piel.visible = ROT.visible = e > 0; sole.target.position.y = .95 + .65 * m2; sole.position.set(mix(-1.45, -1.1, m2), mix(2.1, 3.25, m2), mix(-.95, 1.3, m2)); sole.intensity = mix(3, 1.5, ss(.79, .84, t)); }
    // forbici lungo il contorno
    const vf = ss(T.taglio - .05, T.taglio, t) * (1 - ss(T.passa - .03, T.passa + .01, t)); FO.visible = vf > .01;
    if (FO.visible) { const u = cl(taglio, .001, .999), c = curva.getPointAt(u), a = curva.getPointAt(cl(u - .035)), b = curva.getPointAt(cl(u + .035)); const an = Math.atan2(b.y - a.y, b.x - a.x); FO.userData.a ??= an; let d = an - FO.userData.a; d = Math.atan2(sin(d), cos(d)); FO.userData.a += d * (1 - exp(-dt * 6)); const q = FO.userData.a, tx = cos(q), ty = sin(q), Lp = .116; FO.position.set(HIDE.x + c.x - tx * Lp, HIDE.y + .022 + (1 - vf) * .3, HIDE.z - c.y + ty * Lp); FO.rotation.set(0, q + PI, .165); const ap = .09 * (.5 + .5 * sin(taglio * 150)); lame.forEach((m, i) => m.rotation.z = i == 0 ? ap : i == 1 ? -ap : 0); }
  }
  function misura() { const r = canvas.parentElement.getBoundingClientRect(); if (r.width == W && r.height == H) return; W = r.width; H = r.height; R.setPixelRatio(min(devicePixelRatio || 1, 2) * qualita); R.setSize(W, H, false); lente.misura(); cam.aspect = W / H; }
  function quadro(ms) { const time = ms / 1000, dt = min(.05, time - prima || .016); prima = time; misura(); const d = tv - t; t += ridotto ? d : d * (1 - exp(-dt * 5)); stato(time, dt); camera(time, dt); lente.scatta(S, fuoco, apre, time);
    // se il dispositivo fatica, abbasso un po' la risoluzione invece di andare a scatti
    if (!ridotto && time > prova0) { media += (min(dt, .05) - media) * .04; if (media > .027 && qualita > .55) { qualita *= .85; W = 0; media = .016; prova0 = time + 1.5; } } }
  const api = {
    progress(p) { spinta += abs(p - tv) * 260; tv = cl(p); if (ridotto) api.disegna(); },
        visibile(v) { if (v == vis && pronto) return; vis = v; R.setAnimationLoop(v && !ridotto ? quadro : null); }, disegna() { quadro(performance.now()); },
    entra() { arrivo = 0; prova0 = performance.now() / 1000 + 4; },
    ambiente: S, rota(v) { ROTA = v; }, angolo(v) { gira = v; }, piatta(v) { PIATTA = v; }, luci: { sole, contro, lampada }, prova(p, s) { t = tv = p; if (s != null) sA = cum[min(s, N - 1)] + .1; sB = PASSI * cl((p - T.cuce - .005) / (T.fine - T.cuce - .025)); for (let i = 0; i < 12; i++) stato(1, .05); misura(); camera(1, 9); lente.scatta(S, fuoco, apre, 0); }, info: () => ({ yT, yP, via: via.length, bordo: bordo.length, tri: R.info.render.triangles })
  };

  misura(); R.setRenderTarget(lente.bersaglio); await R.compileAsync(S, cam); R.setRenderTarget(null);
  { const n = []; stato(1, .016); camera(1, .016); S.traverse(o => { n.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); lente.scatta(S, fuoco, apre, 0); for (const [o, v, c] of n) { o.visible = v; o.frustumCulled = c; } } // un primo scatto nascosto con tutto in scena: poi niente scatti mentre si scorre
 pronto = true; vis = true; if (ridotto) api.disegna(); else R.setAnimationLoop(quadro);

  /* il sito parte con texture leggere; quelle definitive arrivano dopo, una alla volta e solo a scena ferma, così lo scorrimento non scatta */
  (async () => {
    const attesa = ms => new Promise(f => setTimeout(f, ms)), quiete = async () => { let n = 0; while (n < 4) { await attesa(90); n = abs(tv - t) < 5e-4 && arrivo >= 1 ? n + 1 : 0; } };
    const cambia = async (nome, flip, ...L) => { const q = await fetch(base + nome); if (!q.ok) return; const im = await createImageBitmap(await q.blob(), { imageOrientation: flip ? 'flipY' : 'none', colorSpaceConversion: 'none' });
      for (const x of L) { await quiete(); x.dispose(); x.source = new THREE.Source(im); x.needsUpdate = true; R.initTexture(x); } };
    await attesa(1500); const k = HD == '4k' ? '4k' : '2k';
    await cambia('oro-rilievo-4k.webp', false, tO); tO.userData.px.value = tO.image.width;
    if (k == '4k') await cambia('macchina-4k.webp', false, pz.main.material.map);
    await cambia(`pelle-colore-${k}.webp`, true, tC, nr[0]); await cambia(`pelle-normale-${k}.webp`, true, tN, nr[1]);
    api.piena = true; if (ridotto) api.disegna();
  })().catch(e => console.warn('texture definitive', e));
  return api;
}
