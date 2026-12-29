// Obiettivo fotografico: occlusione ambientale negli angoli, sfocatura di profondità, bagliore leggero sui metalli e grana finissima.
import * as THREE from 'three';

/* ombre che si ammorbidiscono allontanandosi dall'oggetto (PCSS) */
export function ombreMorbide(leggero) {
  const k = 'shadowmap_pars_fragment', c = THREE.ShaderChunk[k]; if (c.includes('ombraVera')) return;
  const n = leggero ? 9 : 16;
  THREE.ShaderChunk[k] = c.replace('float getShadow(', `
float ombraVera(sampler2D m, vec3 s) {
  float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831853, somma = 0., quanti = 0.;
  vec3 X = dFdx(s), Y = dFdy(s); float det = X.x * Y.y - X.y * Y.x; vec2 pend = abs(det) < 1e-12 ? vec2(0.) : vec2(Y.y * X.z - X.y * Y.z, X.x * Y.z - Y.x * X.z) / det; pend *= min(1., .7 / max(length(pend), 1e-4)); // pendenza della superficie vista dalla luce
  for (int i = 0; i < ${n}; i++) { float r = sqrt((float(i) + .5) / ${n}.), a = float(i) * 2.3999632 + g; vec2 o = vec2(cos(a), sin(a)) * r * .022; float d = unpackRGBAToDepth(texture2D(m, s.xy + o)); if (d < s.z + dot(pend, o) - .0003 - r * .0006) { somma += d; quanti++; } }
  if (quanti < .5) return 1.;
  float pen = clamp((s.z - somma / quanti) * .42, .0013, .03), luce = 0.;
  for (int i = 0; i < ${n + 4}; i++) { float r = sqrt((float(i) + .5) / ${n + 4}.), a = float(i) * 2.3999632 + g; vec2 o = vec2(cos(a), sin(a)) * r * pen; luce += step(s.z + dot(pend, o) - .0002 - r * pen * .03, unpackRGBAToDepth(texture2D(m, s.xy + o))); }
  return luce / ${n + 4}.;
}
float getShadow(`).replace('#if defined( SHADOWMAP_TYPE_PCF )', 'shadow = ombraVera(shadowMap, shadowCoord.xyz);\n#if 0');
}

export function creaLente(R, cam, leggero) {
  const tipo = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, colorSpace: THREE.NoColorSpace };
  const A = new THREE.WebGLRenderTarget(4, 4, { ...tipo, samples: leggero ? 2 : 4 }); A.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const B = new THREE.WebGLRenderTarget(4, 4, { ...tipo, depthBuffer: false }), scena = new THREE.Scene(), piana = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), foglio = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); foglio.frustumCulled = false; scena.add(foglio);
  const U = { tA: { value: A.texture }, tZ: { value: A.depthTexture }, tB: { value: B.texture }, px: { value: new THREE.Vector2() }, inv: { value: cam.projectionMatrixInverse }, pro: { value: cam.projectionMatrix }, vn: { value: new THREE.Vector2(cam.near, cam.far) }, fuoco: { value: 1 }, apre: { value: 1 }, tempo: { value: 0 } };
  const vert = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const comune = `varying vec2 u; uniform sampler2D tA, tZ, tB; uniform vec2 px, vn; uniform mat4 inv, pro; uniform float fuoco, apre, tempo;
float lin(float d) { return vn.x * vn.y / (vn.y - d * (vn.y - vn.x)); }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }`;
  const cavita = new THREE.ShaderMaterial({ uniforms: U, vertexShader: vert, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false, fragmentShader: comune + `
vec3 pos(vec2 q) { q = (floor(q / px) + .5) * px; float d = texture2D(tZ, q).r; vec4 p = inv * vec4(vec3(q, d) * 2. - 1., 1.); return p.xyz / p.w; }
void main() {
  vec2 u = (floor(u / px) + .25) * px; float d = texture2D(tZ, (floor(u / px) + .5) * px).r; if (d >= 1.) { gl_FragColor = vec4(1., vn.y, 0., 1.); return; }
  vec3 P = pos(u), a = pos(u + vec2(px.x, 0.)) - P, a2 = P - pos(u - vec2(px.x, 0.)), b = pos(u + vec2(0., px.y)) - P, b2 = P - pos(u - vec2(0., px.y));
  vec3 N = normalize(cross(abs(a.z) < abs(a2.z) ? a : a2, abs(b.z) < abs(b2.z) ? b : b2));
  float g = ign(gl_FragCoord.xy) * 6.2831853, occ = 0., raggio = .055, rs = min(raggio * pro[1][1] * .5 / -P.z, .16);
  for (int i = 0; i < ${leggero ? 8 : 14}; i++) { float r = (float(i) + .5) / ${leggero ? 8 : 14}., k = float(i) * 2.3999632 + g; vec2 q = u + vec2(cos(k) * px.x / px.y, sin(k)) * r * rs; vec3 v = pos(q) - P; float l = length(v); occ += max(0., dot(N, v / max(l, 1e-5)) - .12) * smoothstep(raggio * 1.4, raggio * .3, l); }
  gl_FragColor = vec4(clamp(1. - occ * ${leggero ? '.25' : '.145'}, 0., 1.), -P.z, 0., 1.);
}` });
  const T = leggero ? 22 : 56;
  const finale = new THREE.ShaderMaterial({ uniforms: U, vertexShader: vert, depthTest: false, depthWrite: false, blending: THREE.NoBlending, fragmentShader: comune + `
float coc(float z) { return clamp(apre * (z - fuoco) / z, -1., 1.); }
void main() {
  float z = lin(texture2D(tZ, u).r), c0 = abs(coc(z)), g = ign(gl_FragCoord.xy) * 6.2831853, asp = px.x / px.y, R = .0125;
  vec4 C = texture2D(tA, u), somma = C; float tot = 1.; vec3 alone = vec3(0.);
  float occ = 0., pes = 0.; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec2 s = texture2D(tB, u + (vec2(x, y) + .5) * px * 2.).rg; float w = 1e-3 + step(abs(s.g - z), z * .03); occ += s.r * w; pes += w; } occ /= pes;
  for (int i = 0; i < ${T}; i++) { float r = sqrt((float(i) + .5) / ${T}.), k = float(i) * 2.3999632 + g; vec2 o = vec2(cos(k) * asp, sin(k)) * r;
    vec2 q = u + o * R; float zs = lin(texture2D(tZ, q).r), cs = abs(coc(zs)); if (zs > z) cs = min(cs, c0 * 2.); vec4 s = texture2D(tA, q); s.rgb = min(s.rgb, vec3(6.));
    float w = smoothstep(r - .12, r + .12, cs); somma += mix(somma / tot, s, w); tot++;
    alone += max(texture2D(tA, u + o * .028).rgb - 1.1, 0.) * (1. - r); }
  C = somma / tot; vec3 c = C.a > .001 ? C.rgb / C.a : vec3(0.);
  c *= mix(vec3(1.), mix(vec3(.30, .26, .23), vec3(1.), occ), .95); c += min(alone / ${T}., .5) * .32 * step(.02, C.a);
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy + tempo, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .016;
  gl_FragColor = vec4(clamp(gl_FragColor.rgb, 0., 1.) * C.a, C.a);
}` });
  return {
    bersaglio: A,
    misura() { const v = R.getDrawingBufferSize(new THREE.Vector2()); A.setSize(v.x, v.y); B.setSize(Math.ceil(v.x / 2), Math.ceil(v.y / 2)); U.px.value.set(1 / v.x, 1 / v.y); },
    scatta(S, fuoco, apre, tempo) {
      U.fuoco.value = fuoco; U.apre.value = apre; U.tempo.value = (tempo * 24 | 0) % 97;
      R.setRenderTarget(A); R.clear(); R.render(S, cam);
      foglio.material = cavita; R.setRenderTarget(B); R.render(scena, piana);
      foglio.material = finale; R.setRenderTarget(null); R.render(scena, piana);
    }
  };
}
