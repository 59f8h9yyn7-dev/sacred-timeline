'use strict';
/* Sacred Timeline — il multiverso 3D, il Mondo 616 e il catalogo dei luoghi. Script classico: usa le stesse variabili di index.html
   (che non sono chiuse in una funzione) e si carica dopo la mappa: needMondi(). Il numero nel nome cambia a ogni versione (tools/pubblica.py). */
/* ---- 91-p4.js ---- */
/* ================= P4: the multiverse in 3D — a cosmic Yggdrasil. The trunk is the Sacred Timeline (the years climb it), the six
   Stones glow at its roots, every family of universes is a limb and every universe a solar system at the tip of its twig.
   Built from the same data as the 2D multiverse (mvBuild); three.js is loaded only for this view. Without WebGL the 2D view stays. ================= */
const M3_SRC = [new URL('vendor/three.module.min.js', location.href).href, 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js', 'https://unpkg.com/three@0.160.0/build/three.module.min.js'];
// how finely a phone draws the tree: smooth edges and 1.6 pixels per point, 2 if the frames stay quick (M3.up); after a closure with the 3D up, the old light drawing
const M3_Q = [1.6, 1.25, 1, 0.85];
const M3 = { up: 0, T: null, loading: null, failed: false, R: null, scene: null, cam: null, key: '', W: null, t0: performance.now(), lastF: 0, dpr: 1, slow: 0,
  ctl: { mode: 'free', yaw: 0, pitch: 0, vel: [0, 0, 0], look: [0, 0], orbit: null, oYaw: 0, oPitch: 0, oR: 100, keys: new Set(), ptrs: new Map(), fly: null, pinch: null },
  morph: null, plane: null };
function m3GL(){ try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }
async function m3Load(){
  if (M3.T) return M3.T; if (M3.failed) return null;
  if (!M3.loading) M3.loading = (async () => {
    if (!m3GL()) throw new Error('webgl');
    BB('motore-scarico'); for (const u of (window.M3_SRC_TEST || M3_SRC)){ try { const T = await import(u); if (T && T.WebGLRenderer) BB('motore-ok', u.indexOf('vendor/') >= 0 ? 'locale' : 'rete'); if (T && T.WebGLRenderer) return T; } catch (e) {} }
    throw new Error('three');
  })().then(T => (M3.T = T), () => { M3.failed = true; return null; });
  return M3.loading;
}
// on computers it is fetched quietly once the map is up, so the multiverse opens at once; phones fetch it only when asked
if (!COARSE) setTimeout(() => { try { if (m3GL()) m3Load(); } catch {} }, 9000);

/* ---- the wind of time: one field moves everything, so branches and the systems on them always stay together ---- */
const M3_SW = `uniform float uT; uniform float uSw;
vec3 sway(vec3 p){ float rho = length(p.xz); float q = min(rho / 700.0, 1.6); float a = (30.0 * q * q + 6.0 * smoothstep(700.0, 1500.0, p.y)) * uSw;
  return a * vec3(sin(uT * 0.37 + p.y * 0.0045 + p.z * 0.002), 0.45 * sin(uT * 0.29 + p.x * 0.003 + 1.7), cos(uT * 0.33 + p.y * 0.004 + p.x * 0.0025)); }`;
function m3Sway(x, y, z, t, sw){
  const rho = Math.hypot(x, z), q = Math.min(rho / 700, 1.6), a = (30 * q * q + 6 * smooth(700, 1500, y)) * sw;
  return [a * Math.sin(t * 0.37 + y * 0.0045 + z * 0.002), a * 0.45 * Math.sin(t * 0.29 + x * 0.003 + 1.7), a * Math.cos(t * 0.33 + y * 0.004 + x * 0.0025)];
}
const M3_FOG = `uniform float uFog; uniform vec3 uFogC;`;
// noise without textures; vnp closes on itself after k cells in x. grain = half a step of colour, so the dark gradients have no bands
const M3_NOISE = `float m3h(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vnp(vec2 p, float k){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = mod(i.x, k), b = mod(i.x + 1.0, k); return mix(mix(m3h(vec2(a, i.y)), m3h(vec2(b, i.y)), f.x), mix(m3h(vec2(a, i.y + 1.0)), m3h(vec2(b, i.y + 1.0)), f.x), f.y); }`;
const M3_GRAIN = `float m3g(float k){ vec3 q = fract(vec3(gl_FragCoord.xyx + fract(k * 91.7) * 97.0) * 0.1031); q += dot(q, q.yzx + 33.33); return (fract((q.x + q.y) * q.z) - 0.5) / 255.0; }`;
const M3RGB = new Map();
const m3Rgb = hex => { let c = M3RGB.get(hex); if (!c){ const v = rgbOf(hex); c = [v[0] / 255, v[1] / 255, v[2] / 255]; M3RGB.set(hex, c); } return c; };
// if the page was closed by the phone while the 3D was up, the next visits draw it lighter (and after three times, flat)
const m3Mem = { get: k => { try { return +localStorage.getItem(k) || 0; } catch { return 0; } }, set: (k, v) => { try { if (v) localStorage.setItem(k, String(v)); else localStorage.removeItem(k); } catch {} } };
// the closures counted before the fix of the labels (v254) are forgotten once
if (!m3Mem.get('stl-3d-fix1')){ m3Mem.set('stl-3d-crash', 0); m3Mem.set('stl-3d-run', 0); m3Mem.set('stl-3d-fix1', 1); }
// the closures counted while the app was only in the background (iOS ends it there, it's not the 3D) are forgotten once too
if (!m3Mem.get('stl-3d-fix2')){ m3Mem.set('stl-3d-crash', 0); m3Mem.set('stl-3d-run', 0); m3Mem.set('stl-3d-fix2', 1); }
if (m3Mem.get('stl-3d-run')){ m3Mem.set('stl-3d-crash', m3Mem.get('stl-3d-crash') + 1); m3Mem.set('stl-3d-run', 0); }
M3.lite = Math.min(3, m3Mem.get('stl-3d-crash'));
addEventListener('pagehide', () => m3Mem.set('stl-3d-run', 0));
// only a closure with the 3D on screen counts: in the background (or under the Mondo 616) the multiverse is not to blame
const m3Live = () => MV.on && MV.d3 && !window.__w6on && !document.hidden;
function m3Mark(){ m3Mem.set('stl-3d-run', m3Live() ? 1 : 0); }
// a visit of the 3D that ended well takes one closure off the count, so a lighter 3D comes back to full by itself
function m3Held(){ if (!M3.held || performance.now() - M3.held < 15000) return; M3.held = 0; m3Mem.set('stl-3d-crash', Math.max(0, m3Mem.get('stl-3d-crash') - 1)); }
document.addEventListener('visibilitychange', () => { if (document.hidden && m3Live()) m3Held(); m3Mark(); });
// while the 3D is up on a phone, the flat map gives its pictures back (they are painted again on the way out)
function m3FreeMap(){
  if (!COARSE) return;
  try { for (const [k, tl] of [...tiles.entries()]){ if (tl.pin) continue; if (tl.bmp && tl.bmp.close) tl.bmp.close(); tl.bmp = null; tiles.delete(k); } } catch (e){}
}
const v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  lerp: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] };
const bez = (p0, p1, p2, p3, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [p0[0] * a + p1[0] * b + p2[0] * c + p3[0] * d, p0[1] * a + p1[1] * b + p2[1] * c + p3[1] * d, p0[2] * a + p1[2] * b + p2[2] * c + p3[2] * d]; };

/* ---- the tree: where every universe hangs ---- */
const M3_H = 1500, M3_K = 0.06, M3_KP = 0.11, M3_KS = 0.042;
function m3Layout(S){
  const sys = S.systems, TH = 640, CY = 1060, RX = 1180, RY = 560;
  const rnd = mvRng(hashStr('yggdrasil-v2'));
  const order = PAL.map(p => p[0]), fams = new Map();
  for (const s of sys){ if (s.isSL) continue; const g = s.U.grp || 'unk'; let f = fams.get(g); if (!f) fams.set(g, f = { g, list: [] }); f.list.push(s); }
  const F = [...fams.values()].sort((a, b) => order.indexOf(a.g) - order.indexOf(b.g));
  const wsum = F.reduce((a, f) => a + Math.sqrt(f.list.length) + 0.7, 0); let acc = rnd() * 6.2832;
  const L = { H: TH, CY, RX, RY, fams: F, sys: [], byKey: new Map(), limbs: [], twigs: [] };
  // the trunk opens into one great bough per family; each bough owns a slice of the crown
  for (const f of F){
    const w = (Math.sqrt(f.list.length) + 0.7) / wsum * 6.2832; f.a0 = acc; f.a1 = acc + w; f.am = acc + w / 2; acc += w;
    const pal = PAL.find(p => p[0] === f.g); f.name = pal ? pal[1] : f.g; f.col = paletteFor({ grp: f.g, uc: '', u: '' });
    const out = [Math.cos(f.am), 0, Math.sin(f.am)], lift = 0.8 + rnd() * 0.4;
    f.p0 = [out[0] * 20, TH - 100, out[2] * 20];
    f.fork = [out[0] * 440, TH + 300 * lift, out[2] * 440];
    f.p1 = v3.add(f.p0, v3.add(v3.mul(out, 50), [0, 235, 0]));
    f.p2 = v3.sub(f.fork, v3.add(v3.mul(out, 170), [0, 30, 0]));
    f.n = f.list.reduce((a, s) => a + s.n, 0);
  }
  // the systems fill the crown: a wide dome, each in its family's slice, pushed apart until none overlaps
  const P = [];
  for (const f of F){
    f.list.forEach(s => {
      const th = f.a0 + (f.a1 - f.a0) * (0.08 + rnd() * 0.84), R3 = s.R * M3_K;
      const rr = 0.42 + 0.58 * Math.sqrt(rnd()), cz = rnd() * 1.2 - 0.25, hz = Math.sqrt(Math.max(0, 1 - Math.min(1, cz * cz)));
      const o = { s, f, R3, rs3: s.rs * M3_KS, tgt: [Math.cos(th) * RX * rr * hz, CY + RY * rr * cz, Math.sin(th) * RX * rr * hz] }; o.p = o.tgt.slice(); P.push(o);
    });
  }
  // the Sacred Timeline glows in the heart of the crown, where the trunk opens
  const sl = sys.find(s => s.isSL);
  const top = sl ? { s: sl, f: null, R3: sl.R * M3_K, rs3: sl.rs * M3_KS, p: [90, CY + RY * 0.66, -70], fixed: true } : null;
  const all = top ? P.concat([top]) : P;
  for (let it = 0; it < 220; it++){
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++){
      const a = all[i], b = all[j], d = v3.sub(b.p, a.p), dd = v3.len(d) || 1, m = a.R3 + b.R3 + 46;
      if (dd >= m) continue;
      const push = (m - dd) / 2, u = v3.mul(d, 1 / dd);
      if (!a.fixed) a.p = v3.sub(a.p, v3.mul(u, b.fixed ? push * 2 : push));
      if (!b.fixed) b.p = v3.add(b.p, v3.mul(u, a.fixed ? push * 2 : push));
    }
    for (const o of P){
      o.p = v3.lerp(o.p, o.tgt, 0.02);
      const rho = Math.hypot(o.p[0], o.p[2]), minR = 240 + o.R3;
      if (rho < minR){ const k = minR / (rho || 1); o.p[0] *= k; o.p[2] *= k; }
    }
  }
  // twigs: from a point on the outer half of the family's limb to the star
  for (const o of P){
    const f = o.f, k = 0.55 + rnd() * 0.45, a = bez(f.p0, f.p1, f.p2, f.fork, k);
    const out = v3.norm([o.p[0], 0, o.p[2]]), toS = v3.sub(o.p, a), Ls = v3.len(toS);
    const q1 = v3.add(a, v3.add(v3.mul(out, Ls * 0.28), [0, 25, 0]));
    const q2 = v3.sub(o.p, v3.add(v3.mul(v3.norm(toS), Ls * 0.32), [0, -Ls * 0.12, 0]));
    const end = v3.sub(o.p, v3.mul(v3.norm(v3.sub(o.p, q2)), o.rs3 * 1.02));
    o.twig = { p0: a, p1: q1, p2: q2, p3: end, ka: k, len: Ls };
  }
  if (top){
    // its own golden bough, straight up through the heart of the crown
    const q2 = [150, top.p[1] - 330, -110];
    top.f = { g0: 0.3, dist: 0, col: '#ffd9a8', name: '' };
    top.twig = { p0: [0, TH - 10, 0], p1: [-90, TH + 260, 60], p2: q2, p3: v3.sub(top.p, v3.mul(v3.norm(v3.sub(top.p, q2)), top.rs3 * 1.02)), ka: 0, len: top.p[1] - TH };
  }
  for (const o of all){ L.sys.push(o); L.byKey.set(o.s.key, o); }
  return L;
}

/* ---- building the scene ---- */
function m3Tube(B, pts, rad, seg, col, grow, dist0, opt){
  // a tube along pts (parallel-transported frames), into the shared buffers of the tree. opt: w = 1 wood / 0 a thread of light, gn = how gnarled
  const n = pts.length, base = B.pos.length / 3, w = opt && opt.w != null ? opt.w : 1, gn = opt && opt.gn || 0, ph = base * 0.37, r0 = rad(0.3), K = Math.max(3, Math.round(6.2832 * r0 / (opt && opt.cell || 3.6))), cell = 6.2832 * r0 / K;
  let prevN = null, dist = dist0;
  for (let i = 0; i < n; i++){
    const p = pts[i], tg = v3.norm(v3.sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]));
    let nr;
    if (!prevN){ const ref = Math.abs(tg[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; nr = v3.norm(v3.cross(v3.cross(tg, ref), tg)); }
    else { nr = v3.norm(v3.sub(prevN, v3.mul(tg, v3.dot(prevN, tg)))); }
    prevN = nr; const bn = v3.cross(tg, nr);
    if (i) dist += v3.len(v3.sub(p, pts[i - 1]));
    const f = i / (n - 1), r1 = rad(f), g = grow(f);
    for (let j = 0; j <= seg; j++){ // the last point is the first again, so the bark closes on itself
      const a = (j % seg) / seg * 6.2832, c = Math.cos(a), s = Math.sin(a), nx = nr[0] * c + bn[0] * s, ny = nr[1] * c + bn[1] * s, nz = nr[2] * c + bn[2] * s;
      const r = gn ? r1 * (1 + gn * (0.6 * Math.sin(2 * a + dist * 0.021 + ph) + 0.5 * Math.sin(3 * a - dist * 0.034 + ph * 2) + 0.45 * Math.sin(dist * 0.052 + ph * 3 + Math.cos(a)))) : r1;
      B.pos.push(p[0] + nx * r, p[1] + ny * r, p[2] + nz * r); B.nrm.push(nx, ny, nz); B.col.push(col[0], col[1], col[2]); B.grow.push(g); B.dist.push(dist);
      B.bk.push(j / seg * K, dist / (cell * 4.6), K, w, cell);
    }
  }
  const m = seg + 1;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++){
    const a = base + i * m + j, b = a + 1, c2 = a + m, d = b + m;
    B.idx.push(a, b, c2, b, d, c2); // seen from outside
  }
  return dist;
}
const bezPts = (c, n) => Array.from({ length: n }, (_, i) => bez(c.p0, c.p1, c.p2, c.p3, i / (n - 1)));
function m3Build(){
  const T = M3.T, S = mvBuild(), key = MV.key;
  if (M3.W && M3.key === key) return M3.W;
  if (M3.W) m3Dispose();
  const L = m3Layout(S), W = { L, objs: [], mats: [] };
  const scene = M3.scene;
  const mat = (o) => { const m = new T.ShaderMaterial(o); W.mats.push(m); return m; };
  const add = o => { scene.add(o); W.objs.push(o); return o; };
  const common = { uT: { value: 0 }, uSw: { value: 1 }, uFog: { value: 1 / (4300 * 4300) }, uFogC: { value: new T.Color(0.01, 0.045, 0.06) }, uGrow: { value: 1 }, uDead: { value: 0 }, uBeat: { value: 9 }, uBl: { value: 0 }, uPx: { value: 1 }, uFo: { value: new T.Vector4(0, 0, 0, 1) }, uFoK: { value: 0 } };
  W.u = common;
  /* the tree: trunk of braided time, roots with the six Stones, limbs, twigs, rings of the years */
  const B = { pos: [], nrm: [], col: [], grow: [], dist: [], bk: [], idx: [] }, H = L.H, full = !(COARSE && M3.lite), LIGHT = { w: 0 }, late = [];
  const tip = (f, a, b) => Math.sqrt(clamp(f / a, 0, 1)) * Math.sqrt(clamp((1 - f) / b, 0, 1)); // both ends of a strand close to a point
  const gold = [0.2, 0.62, 0.5], white = [0.72, 1, 0.5], orange = [0.1, 0.4, 0.42], teal = [0.12, 0.5, 0.55];
  const trunkPts = j => { const pts = []; for (let y = -190; y <= H + 70; y += full ? 11 : 14){ const dn = Math.max(0, -y - 10), flare = 1 + 1.4 * Math.exp(-Math.max(0, y) / 110); const a = j * 6.2832 / 7 + y * 0.0085, r = (44 + 10 * Math.sin(y * 0.017 + j * 1.7)) * flare * (1 - 0.3 * Math.max(0, y) / H) + dn * 1.15 + dn * dn * 0.006; pts.push([Math.cos(a) * r, y + dn * 0.35, Math.sin(a) * r]); } return pts; };
  for (let j = 0; j < 7; j++) m3Tube(B, trunkPts(j), f => (17 - 5.5 * f) * tip(f, 0.2, 0.12), full ? 16 : 7, j % 2 ? gold : orange, f => 0.34 * f, 0, { gn: 0.13, cell: 4 });
  m3Tube(B, [[0, -24, 0], [0, H / 2, 0], [0, H + 50, 0]].flatMap((p, i, a) => i ? Array.from({ length: 24 }, (_, k) => v3.lerp(a[i - 1], p, (k + 1) / 24)) : [p]), f => (30 - 10 * f) * tip(f, 0.1, 0.1), full ? 16 : 10, white, f => 0.34 * f, 0, LIGHT);
  // the six Stones at the roots, as at the very beginning of the map
  const stones = (typeof STONES !== 'undefined' ? STONES : [['', '#3d8bff'], ['', '#ffd23a'], ['', '#ff2d45'], ['', '#a35bff'], ['', '#2fe383'], ['', '#ff8c24']]);
  W.gems = stones.map((st, i) => {
    const a = i * 6.2832 / 6 + 0.26, out = [Math.cos(a), 0, Math.sin(a)], gem = [out[0] * 420, -210, out[2] * 420], sd = [-out[2], 0, out[0]];
    const c = { p0: [out[0] * 50, 20, out[2] * 50], p1: [out[0] * 150 + sd[0] * 60, -30, out[2] * 150 + sd[2] * 60], p2: [out[0] * 300 - sd[0] * 50, -120, out[2] * 300 - sd[2] * 50], p3: gem };
    m3Tube(B, bezPts(c, full ? 34 : 26), f => 22 - 18 * f, full ? 12 : 6, v3.lerp(gold, m3Rgb(st[1]), 0.6), f => 0.06 * f, 0, { gn: 0.12 });
    return { p: gem, col: st[1] };
  });
  // the years: a thin ring around the trunk every ten years
  W.rings = [];
  // more roots between the Stones, long and winding
  { const rr = mvRng(hashStr('roots')); for (let i = 0; i < 9; i++){ const a = i * 6.2832 / 9 + 0.6 + rr() * 0.3, out = [Math.cos(a), 0, Math.sin(a)], sd = [-out[2], 0, out[0]], Lr = 420 + rr() * 380, w1 = (rr() - 0.5) * 220, w2 = (rr() - 0.5) * 260;
    m3Tube(B, bezPts({ p0: [out[0] * 48, 14, out[2] * 48], p1: [out[0] * Lr * 0.3 + sd[0] * w1, -20, out[2] * Lr * 0.3 + sd[2] * w1], p2: [out[0] * Lr * 0.7 + sd[0] * w2, -90, out[2] * Lr * 0.7 + sd[2] * w2], p3: [out[0] * Lr, -150 - rr() * 80, out[2] * Lr] }, full ? 36 : 26), f => 17 - 15.5 * f, full ? 11 : 6, orange, f => 0.06 * f, 0, { gn: 0.14 });
    // rootlets branching off, thinner and thinner
    if (full) for (let k = 0; k < 4; k++){ const b = { p0: [out[0] * 48, 14, out[2] * 48], p1: [out[0] * Lr * 0.3 + sd[0] * w1, -20, out[2] * Lr * 0.3 + sd[2] * w1], p2: [out[0] * Lr * 0.7 + sd[0] * w2, -90, out[2] * Lr * 0.7 + sd[2] * w2], p3: [out[0] * Lr, -190, out[2] * Lr] }, q = 0.3 + k * 0.15, o = bez(b.p0, b.p1, b.p2, b.p3, q), z = k % 2 ? 1 : -1, l = 130 + 60 * Math.sin(i * 3.1 + k * 1.9);
      m3Tube(B, bezPts({ p0: o, p1: [o[0] + (out[0] + sd[0] * z * 0.5) * l * 0.35, o[1] - 12, o[2] + (out[2] + sd[2] * z * 0.5) * l * 0.35], p2: [o[0] + (out[0] + sd[0] * z) * l * 0.6, o[1] - 50, o[2] + (out[2] + sd[2] * z) * l * 0.6], p3: [o[0] + (out[0] * 0.8 + sd[0] * z * 1.3) * l, o[1] - 80 - l * 0.4, o[2] + (out[2] * 0.8 + sd[2] * z * 1.3) * l] }, 14), f => (17 - 15.5 * q) * 0.5 * (1 - 0.92 * f), 7, orange, f => 0.06 * (q + (1 - q) * f), 0, { gn: 0.1 }); } } }
  const clear = (q, k) => { for (const o of L.sys){ const dx = q[0] - o.p[0], dy = q[1] - o.p[1], dz = q[2] - o.p[2], R = o.R3 * k + 14; if (dx * dx + dy * dy + dz * dz < R * R) return false; } return true; }; W.clear = clear;
  // limbs and twigs
  for (const f of L.fams){
    const c = { p0: f.p0, p1: f.p1, p2: f.p2, p3: f.fork }, g0 = 0.34 * f.p0[1] / H, cf = m3Rgb(f.col), rr = 9 + Math.sqrt(f.n) * 0.9;
    f.g0 = g0; f.dist = m3Tube(B, bezPts(c, full ? 44 : 30), t => rr * (1 - 0.6 * t) * tip(t, 0.26, 0.04), full ? 13 : 7, v3.lerp([0.05, 0.2, 0.26], cf, 0.22), t => g0 + 0.2 * t, 0, { gn: 0.12 });
  }
  for (const o of L.sys){
    if (!o.twig) continue;
    const f = o.f, tw = o.twig, gA = f.g0 + 0.2 * tw.ka, cs = m3Rgb(o.s.col.length === 7 ? o.s.col : '#ffd9a8'), rr = o.fixed ? 13 : 1.4 + Math.sqrt(o.s.n) * 0.42;
    o.g = Math.min(0.98, gA + 0.32);
    m3Tube(B, bezPts(tw, full ? 34 : 26), t => rr * (1 - 0.35 * t) * (full ? 1 + 0.5 * Math.exp(-t * 14) : 1), full ? (o.fixed ? 14 : 8) : 6, v3.lerp([0.06, 0.24, 0.3], cs, o.fixed ? 0.7 : 0.38), t => gA + (o.g - gA) * t, f.dist * tw.ka, { gn: o.fixed ? 0.12 : 0.16, cell: o.fixed ? 3.6 : 2 });
    // sprigs: small side branches inside the crown, each ending in a tuft of blossoms
    const sr2 = mvRng(hashStr('sprig|' + o.s.key)), dk = [0.05, 0.2, 0.26]; o.tips = []; o.sprigs = [];
    for (let k = 0, nk = full ? 7 : 4; k < nk; k++){
      const a0 = bez(tw.p0, tw.p1, tw.p2, tw.p3, 0.3 + sr2() * 0.62), dir = v3.norm([sr2() - 0.5, sr2() * 0.9 - 0.15, sr2() - 0.5]), len = 70 + sr2() * 130, bend = [(sr2() - 0.5) * 50, 20 + sr2() * 30, (sr2() - 0.5) * 50];
      const tp = v3.add(a0, v3.mul(dir, len)), c = { p0: a0, p1: v3.add(a0, v3.mul(dir, len * 0.35)), p2: v3.add(v3.add(a0, v3.mul(dir, len * 0.7)), bend), p3: tp }, r1 = 0.7 + rr * 0.3;
      if (full && !(clear(tp, 1.15) && clear(bez(c.p0, c.p1, c.p2, c.p3, 0.6), 1.15))) continue;
      const fd = f.dist; late.push(() => m3Tube(B, bezPts(c, 9), t => r1 * (1 - 0.8 * t), full ? 5 : 4, dk, () => o.g, fd));
      o.tips.push(tp); o.sprigs.push(c);
      // and from each sprig two thinner ones
      if (full) for (let h = 0; h < 2; h++){ const q = 0.35 + 0.3 * h + sr2() * 0.12, b0 = bez(c.p0, c.p1, c.p2, c.p3, q), d2 = v3.norm(v3.add(dir, [(sr2() - 0.5) * 2.2, (sr2() - 0.3) * 1.4, (sr2() - 0.5) * 2.2])), l2 = len * (0.3 + sr2() * 0.28), c2 = { p0: b0, p1: v3.add(b0, v3.mul(d2, l2 * 0.4)), p2: v3.add(b0, v3.add(v3.mul(d2, l2 * 0.75), [0, 8, 0])), p3: v3.add(b0, v3.mul(d2, l2)) };
        late.push(() => m3Tube(B, bezPts(c2, 5), t => r1 * 0.55 * (1 - 0.75 * t), 3, dk, () => o.g, fd)); o.sprigs.push(c2); }
    }
  }
  W.extra = []; W.marks = [];
  { const xr = mvRng(hashStr('theme'));
    // pruned branches: timelines cut away, dark stumps with an ember still glowing at the cut
    L.fams.forEach((f, i) => { if (i % 2) return; const a0 = bez(f.p0, f.p1, f.p2, f.fork, 0.35 + xr() * 0.3), out = [Math.cos(f.am + 0.9), -0.25 - xr() * 0.3, Math.sin(f.am + 0.9)], len = 150 + xr() * 120, tip = v3.add(a0, v3.mul(out, len));
      m3Tube(B, bezPts({ p0: a0, p1: v3.add(a0, v3.mul(out, len * 0.3)), p2: v3.add(a0, v3.add(v3.mul(out, len * 0.7), [0, 20, 0])), p3: tip }, 10), t => 6.5 - 2.5 * t, full ? 10 : 6, [0.07, 0.075, 0.09], () => f.g0 + 0.2, 900, { gn: 0.12 });
      W.extra.push({ p: tip, s: 46, c: [1, 0.32, 0.12], a: 0.75, f: 2.3 + i }); });
    // the TVA: an amber spindle outside time, tied to the trunk by threads of light
    const tv = [1750, 520, -900], amber = [1, 0.62, 0.22], ring = (r, y, w) => m3Tube(B, Array.from({ length: 41 }, (_, k) => [tv[0] + Math.cos(k / 40 * 6.2832) * r, tv[1] + y, tv[2] + Math.sin(k / 40 * 6.2832) * r]), () => w, 5, amber, () => 0.9, 0, LIGHT);
    ring(150, 0, 5); ring(105, 46, 4); ring(105, -46, 4); ring(55, 96, 3); ring(55, -96, 3);
    m3Tube(B, [[tv[0], tv[1] - 170, tv[2]], [tv[0], tv[1], tv[2]], [tv[0], tv[1] + 170, tv[2]]], t => 9 - 14 * Math.abs(t - 0.5), 6, amber, () => 0.9, 0, LIGHT);
    for (let k = 0; k < 3; k++){ const y = 120 + k * 190; m3Tube(B, bezPts({ p0: [20, y, -10], p1: [600, y + 260 - k * 60, -200], p2: [1200, 380 + k * 80, -760], p3: [tv[0] - 140, tv[1] + (k - 1) * 40, tv[2] + 60] }, 34), () => 1.5, 4, amber, () => 0.9, k * 300, LIGHT); }
    W.extra.push({ p: tv, s: 520, c: amber, a: 0.3, f: 0.6 }); W.marks.push({ p: [tv[0], tv[1] + 200, tv[2]], name: 'TVA', col: '#ffb060' });
    // the Void under the roots, and the cloud that prowls it
    W.alioth = Array.from({ length: 6 }, (_, k) => ({ k, r: 60 + xr() * 190, s: 420 + xr() * 420, ph: xr() * 6.28 }));
    W.marks.push({ p: [0, -470, 0], name: 'IL VUOTO', col: '#b98cff' });
  }
  W.nTrunk = B.idx.length; for (const f of late) f();
  const tg = new T.BufferGeometry();
  tg.setAttribute('position', new T.Float32BufferAttribute(B.pos, 3)); tg.setAttribute('normal', new T.Float32BufferAttribute(B.nrm, 3));
  tg.setAttribute('aCol', new T.Float32BufferAttribute(B.col, 3)); tg.setAttribute('aGrow', new T.Float32BufferAttribute(B.grow, 1)); tg.setAttribute('aDist', new T.Float32BufferAttribute(B.dist, 1));
  { const bk = new Float32Array(B.bk), q = new T.InterleavedBuffer(bk, 5); tg.setAttribute('aBk', new T.InterleavedBufferAttribute(q, 4, 0)); tg.setAttribute('aCe', new T.InterleavedBufferAttribute(q, 1, 4)); }
  tg.setIndex(B.idx);
  const tree = add(new T.Mesh(tg, mat({ uniforms: common, defines: full ? { BARK: 1 } : {}, extensions: { derivatives: true }, vertexShader: `${M3_SW}${M3_FOG}
    attribute vec3 aCol; attribute float aGrow; attribute float aDist; attribute vec4 aBk; attribute float aCe; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vCol; varying float vGrow; varying float vDist; varying float vFog; varying vec4 vBk; varying float vCe;
    void main(){ vec3 p = position + sway(position); vec4 mv = modelViewMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; vP = p; vCol = aCol; vGrow = aGrow; vDist = aDist; vBk = aBk; vCe = aCe;
      float fd = length(mv.xyz); vFog = 1.0 - exp(-fd * fd * uFog); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${M3_FOG}${M3_NOISE} uniform float uT; uniform float uGrow; uniform float uDead; uniform float uBeat; uniform float uBl; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vCol; varying float vGrow; varying float vDist; varying float vFog; varying vec4 vBk; varying float vCe;
    // the height of the bark: long plates split by winding cracks, with finer grain on them (it closes around the branch: k cells)
    vec2 bark(vec2 p, float k, float fw){ float w = vnp(p * vec2(1.0, 0.8) + 11.0, k); vec2 q = p + vec2((w - 0.5) * 1.1, 0.0);
      float a = abs(vnp(vec2(q.x, q.y * 0.42), k) * 2.0 - 1.0), b = abs(vnp(vec2(q.x * 2.0, q.y * 1.5) + 5.0, k * 2.0) * 2.0 - 1.0), d = vnp(vec2(q.x * 3.0, q.y * 2.2) + 9.0, k * 3.0);
      float plate = smoothstep(0.03, 0.36 + fw * 1.6, a), cut = mix(smoothstep(0.0, 0.22, b), 0.75, smoothstep(0.07, 0.2, fw)); d = mix(d, 0.5, smoothstep(0.05, 0.15, fw)); return vec2(plate * (0.46 + 0.24 * cut + 0.36 * d), 1.0 - smoothstep(0.0, 0.14 + fw * 0.8, a)); }
    void main(){ if (vGrow > uGrow) discard; vec3 n = normalize(vN), v = normalize(vV); float wood = vBk.w;
      float sap = pow(max(0.0, sin(vDist * 0.016 - uT * 1.6)), 28.0);
      float front = (1.0 - smoothstep(0.0, 0.025, uGrow - vGrow)) * step(uGrow, 0.995);
      float dd = uDead * 1.14 - 0.07, dead = smoothstep(vGrow - 0.06, vGrow + 0.06, dd), edge = dead * (1.0 - dead) * 4.0;
      vec3 beat = (vCol * 0.9 + vec3(0.1, 0.55, 0.28)) * exp(-pow((vGrow - uBeat) * 13.0, 2.0)) * (1.0 - dead) * 0.9;
      vec3 c, em;
    #ifdef BARK
      if (wood > 0.5){
        vec2 fw2 = fwidth(vBk.xy); float fw = max(fw2.x, fw2.y), det = 1.0 - smoothstep(0.16, 0.6, fw); vec2 h = vec2(0.62, 0.3);
        if (det > 0.01 && uBl < 0.5){
          float kc = floor(vBk.z + 0.5); vec2 u0 = vBk.xy, ux = dFdx(u0), uy = dFdy(u0); h = bark(u0, kc, fw); vec2 sl = vec2(bark(u0 + ux, kc, fw).x, bark(u0 + uy, kc, fw).x) - h.x; h = mix(vec2(0.62, 0.3), h, det);
          float gr = vnp(u0 * vec2(5.0, 14.0), kc * 5.0) - 0.5; h.x = clamp(h.x + gr * 0.16 * det * (1.0 - smoothstep(0.02, 0.07, fw)), 0.0, 1.0);
          // the relief bends the light: the slope of the height on screen, brought back on the surface
          vec3 px = dFdx(-vV), py = dFdy(-vV), r1 = cross(py, n), r2 = cross(n, px); float dt = dot(px, r1), hh = vCe * 0.42 * det;
          n = normalize(abs(dt) * n - sign(dt) * (sl.x * r1 + sl.y * r2) * hh);
        }
        float rim = pow(1.0 - abs(dot(n, v)), 3.0);
        vec3 nw = normalize((vec4(n, 0.0) * viewMatrix).xyz), sn = normalize((vec4(normalize(vN), 0.0) * viewMatrix).xyz);
        float rho = length(vP.xz); vec3 out2 = vec3(vP.x, 0.0, vP.z) / max(rho, 1.0);
        // light: the crown glows blue above, the Void and the roots send green up, the moon of the Nexus from one side, the heart of the crown near the boughs
        vec3 hemi = mix(vec3(0.05, 0.2, 0.17), vec3(0.3, 0.38, 0.62), nw.y * 0.5 + 0.5);
        float moon = max(dot(nw, normalize(vec3(0.62, 0.55, 0.56))), 0.0), back = max(dot(nw, normalize(vec3(-0.7, 0.2, -0.6))), 0.0);
        vec3 tl = vec3(0.0, 1150.0, 0.0) - vP; float ld = length(tl); float heart = max(dot(nw, tl / ld) * 0.75 + 0.25, 0.0) / (1.0 + ld * ld / 360000.0);
        vec3 light = hemi + vec3(0.95, 1.0, 1.1) * moon * 0.85 + vec3(0.45, 0.3, 0.75) * back * 0.4 + vec3(0.65, 1.0, 0.85) * heart * 0.6;
        // between the strands of the trunk it is dark, lit only by the white sap behind them
        float inn = (1.0 - smoothstep(-0.7, 0.1, dot(sn, out2))) * (1.0 - smoothstep(60.0, 130.0, rho)) * step(-40.0, vP.y) * (1.0 - smoothstep(600.0, 700.0, vP.y));
        vec3 alb = mix(mix(vec3(0.17, 0.125, 0.1), vec3(0.34, 0.27, 0.22), h.x), vCol * (0.4 + 0.7 * h.x), 0.42);
        float moss = smoothstep(0.35, 0.95, sn.y + (h.x - 0.5) * 0.5) * smoothstep(0.35, 0.7, vnp(vBk.xy * vec2(1.0, 0.8) + 7.0, floor(vBk.z + 0.5))) * 0.65; alb = mix(alb, vec3(0.07, 0.42, 0.3) * (0.6 + 0.6 * h.x), moss);
        float ao = mix(0.22, 1.0, smoothstep(0.0, 0.7, h.x)) * (1.0 - 0.55 * inn);
        c = alb * light * ao * 1.15 + vCol * rim * 0.42;
        // the sap runs in the cracks: a breath of light everywhere, strong where the pulse goes by
        float cr = mix(0.2, h.y, det), soft = 0.3 + 0.7 * h.x;
        em = vCol * cr * (0.46 + 0.2 * sin(uT * 0.7 + vDist * 0.01)) + (vCol * 1.5 + 0.1) * sap * (cr * 1.5 + 0.16) + vec3(0.72, 1.0, 0.5) * inn * 0.3;
        c += em; em += beat * 0.6; c += beat * soft;
        vec3 dc = vec3(0.3, 0.265, 0.25) * (0.25 + 0.75 * h.x) * (hemi * 0.8 + vec3(0.75, 0.62, 0.55) * moon + 0.08) * ao + vec3(0.2, 0.175, 0.165) * rim * 0.7;
        vec3 ember = vec3(1.0, 0.3, 0.07) * (pow(max(0.0, sin(vDist * 0.023 + uT * 0.5)), 24.0) * cr * 1.5 + cr * 0.05);
        c = mix(c, dc + ember, dead); em = mix(em, ember, dead);
      } else
    #endif
      { float rim = pow(1.0 - abs(dot(n, v)), 2.0);
        c = vCol * (0.26 + 0.95 * rim) + vCol * sap * 0.85 + beat; em = vCol * 0.2 + vCol * sap * 0.4 + beat * 0.6;
      #ifdef BARK
        c = vCol * (0.6 + 0.35 * rim) * (0.86 + 0.14 * sin(vDist * 0.05 - uT * 1.1)) + vCol * sap * 0.6 + beat;
      #endif
       
        c = mix(c, vec3(0.2, 0.175, 0.165) * (0.4 + 1.25 * rim), dead); em *= 1.0 - dead;
        c += vec3(0.9, 0.2, 0.05) * dead * pow(max(0.0, sin(vDist * 0.023 + uT * 0.5)), 60.0) * 0.5; }
      vec3 hot = vec3(1.0, 0.95, 0.85) * front * 1.6 + vec3(1.0, 0.38, 0.1) * edge * (0.75 + 0.25 * sin(vDist * 0.09 + uT * 5.0));
      if (uBl > 0.5){ gl_FragColor = vec4((em + hot) * (1.0 - vFog * 0.8), 1.0); return; }
      gl_FragColor = vec4(mix(c + hot, uFogC, vFog * 0.8), 1.0); }` })));
  tree.layers.enable(1); W.tree = tree;
  tree.frustumCulled = false;
  /* stars: instanced spheres + camera-facing glows */
  const nS = L.sys.length;
  if (full) m3Suns(W, L, { T, mat, add, common }); else {
  const sg = new T.IcosahedronGeometry(1, 2);
  const stars = add(new T.InstancedMesh(sg, mat({ uniforms: common, vertexShader: `${M3_FOG} attribute vec3 aCol; varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vFog;
    void main(){ vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); vV = -mv.xyz; vCol = aCol; float fd = length(mv.xyz); vFog = 1.0 - exp(-fd * fd * uFog); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${M3_FOG} uniform float uBl; varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vFog;
    void main(){ if (uBl > 0.5){ gl_FragColor = vec4((vCol * 0.9 + 0.2) * (1.0 - vFog * 0.5), 1.0); return; } float d = abs(dot(normalize(vN), normalize(vV))); vec3 c = mix(vCol * 1.2, vec3(1.0, 0.99, 0.95), pow(d, 1.6)); gl_FragColor = vec4(mix(c, uFogC, vFog * 0.5), 1.0); }` }), nS));
  stars.geometry.setAttribute('aCol', new T.InstancedBufferAttribute(new Float32Array(L.sys.flatMap(o => m3Rgb(o.s.col.length === 7 ? o.s.col : '#ffd9a8'))), 3));
  stars.frustumCulled = false; stars.layers.enable(1); W.stars = stars; }
  const bb = (n, frag, blend = T.AdditiveBlending) => {
    const q = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.getAttribute('position')); g.setAttribute('uv', q.getAttribute('uv'));
    g.setAttribute('aC', new T.InstancedBufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(n), 1));
    g.setAttribute('aCol', new T.InstancedBufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(n), 1)); g.setAttribute('aZ', new T.InstancedBufferAttribute(new Float32Array(n), 1)); g.instanceCount = n;
    const m = add(new T.Mesh(g, mat({ uniforms: common, transparent: true, depthWrite: false, blending: blend, vertexShader: `${M3_FOG} attribute vec3 aC; attribute float aS; attribute vec3 aCol; attribute float aA; attribute float aZ; varying vec2 vUv; varying vec3 vCol; varying float vA;
      void main(){ vec4 mv = viewMatrix * vec4(aC, 1.0); mv.xy += position.xy * aS; vUv = uv; vCol = aCol; float fd = length(mv.xyz); vA = aA * smoothstep(0.05, 0.8, -mv.z / aS) * (1.0 - (1.0 - exp(-fd * fd * uFog)) * 0.7); gl_Position = projectionMatrix * mv; if (aZ > 0.0 && mv.z < -aZ - 70.0){ vec4 q = projectionMatrix * (mv + vec4(0.0, 0.0, aZ, 0.0)); gl_Position.z = q.z / q.w * gl_Position.w; } }`, fragmentShader: frag })));
    m.frustumCulled = false; return m;
  };
  const NBL = COARSE ? [100, 100, 60, 40][M3.lite] : 260;
  W.glows = bb(nS + 16 + 14 + NBL + 24, `${M3_GRAIN} varying vec2 vUv; varying vec3 vCol; varying float vA; void main(){ float r = length(vUv - 0.5) * 2.0; float g = exp(-r * r * 5.0) * 0.85 + exp(-r * 18.0) * 0.6; gl_FragColor = vec4(vCol * g * vA + m3g(vA + vCol.r), 1.0); }`);
  if (full) W.glows.geometry.attributes.aZ.array.fill(130, 0, nS);
  // the crown in bloom: a cloud of blue light with clusters of pink, tufts on every sprig and blossoms drifting all through it
  { const br = mvRng(hashStr('bloom2')), BLUE = [[0.16, 0.34, 1], [0.12, 0.5, 0.95], [0.3, 0.3, 0.95], [0.1, 0.62, 0.85]], PINK = [[1, 0.36, 0.78], [0.95, 0.5, 0.95], [1, 0.55, 0.7]];
    const inDome = () => { const a = br() * 6.2832, rr = 0.15 + 0.9 * Math.sqrt(br()), cz = br() * 1.25 - 0.3, hz = Math.sqrt(Math.max(0, 1 - Math.min(1, cz * cz))); return [Math.cos(a) * L.RX * rr * hz, L.CY + L.RY * rr * cz, Math.sin(a) * L.RX * rr * hz]; };
    const pinkC = Array.from({ length: 16 }, inDome), nearPink = q => pinkC.some(c => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) < 300);
    const colOf = q => { const pk = nearPink(q) && br() < 0.8; const s = pk ? PINK : BLUE; return s[Math.floor(br() * s.length)]; };
    W.blooms = Array.from({ length: NBL }, () => { const q = inDome(); return { p: q, s: 320 + br() * 420, c: colOf(q) }; });
    const LP = [], LC = [], LA = [];
    const leaf = (q, sp, g, big) => { LP.push(q[0] + (br() - 0.5) * sp, q[1] + (br() - 0.5) * sp, q[2] + (br() - 0.5) * sp); const c = colOf(q); LC.push(c[0], c[1], c[2]); LA.push((1 + br() * 2.4) * big, br() * 6.28, g); };
    for (const o of L.sys){ if (!o.twig) continue;
      const n = 14 + Math.round(Math.sqrt(o.s.n) * 5); for (let k = 0; k < n; k++) leaf(bez(o.twig.p0, o.twig.p1, o.twig.p2, o.twig.p3, 0.3 + br() * 0.7), 22 + br() * 60, o.g, 1);
      for (const tip of o.tips || []) for (let k = 0; k < (COARSE ? 16 : 28); k++) leaf(tip, 70, o.g, 1.25); }
    for (let k = 0, n = COARSE ? [3000, 3000, 1500, 800][M3.lite] : 8000; k < n; k++) leaf(inDome(), 40, 0.78, 1);
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(LP, 3)); lg.setAttribute('aCol', new T.Float32BufferAttribute(LC, 3)); lg.setAttribute('aA', new T.Float32BufferAttribute(LA, 3));
    const leaves = add(new T.Points(lg, mat({ uniforms: common, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `${M3_SW}${M3_FOG} uniform float uGrow; uniform float uDead; uniform float uPx; attribute vec3 aCol; attribute vec3 aA; varying vec3 vCol; varying float vA;
        void main(){ float dd = smoothstep(aA.z - 0.14, aA.z + 0.22, uDead * 1.3 - 0.1 - fract(aA.y * 3.7) * 0.08); vec3 p = position + sway(position) + vec3(sin(aA.y * 9.0 + dd * 5.0) * 130.0, -dd * (500.0 + 900.0 * fract(aA.y * 1.9)), cos(aA.y * 7.0 + dd * 4.0) * 130.0) * dd + 6.0 * vec3(sin(uT * 0.4 + aA.y * 3.0), cos(uT * 0.33 + aA.y * 5.0), sin(uT * 0.27 + aA.y * 7.0)); vec4 mv = viewMatrix * vec4(p, 1.0); float fd = length(mv.xyz); vA = (0.55 + 0.45 * sin(uT * (0.5 + fract(aA.y) * 1.2) + aA.y * 5.0)) * smoothstep(aA.z - 0.1, aA.z + 0.05, uGrow) * exp(-fd * fd * uFog) * (1.0 - smoothstep(0.55, 1.0, dd)); vCol = mix(aCol, vec3(0.5, 1.0, 0.62), dd * 0.8); gl_PointSize = clamp(aA.x * 640.0 / -mv.z, 1.2, 14.0) * uPx; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uBl; varying vec3 vCol; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float g = exp(-r * r * 3.0); gl_FragColor = vec4((vCol + 0.15) * g * vA * (1.0 - 0.75 * uBl), 1.0); }` })));
    leaves.frustumCulled = false; leaves.layers.enable(1);
    if (full) m3Foliage(W, L, { T, mat, add, common, nearPink, PINK }); }
  /* planets, moons and rings */
  const PL = [], MO = [], RI = [];
  for (const o of L.sys){
    const r = mvRng(hashStr('plane|' + o.s.key)), tau = (o.fixed ? 0.08 : 0.15 + r() * 0.55), phi = r() * 6.2832;
    o.nrm = [Math.sin(tau) * Math.cos(phi), Math.cos(tau), Math.sin(tau) * Math.sin(phi)];
    o.e1 = v3.norm(v3.cross(o.nrm, [0.31, 0.07, 0.95])); o.e2 = v3.cross(o.nrm, o.e1);
    o.pl = o.s.planets.map(P => {
      const inc = (r() - 0.5) * 0.24, c = Math.cos(inc), s = Math.sin(inc), e2 = v3.add(v3.mul(o.e2, c), v3.mul(o.nrm, s));
      const p = { P, e1: o.e1, e2, n: v3.cross(o.e1, e2), orb: P.orb * M3_K, r3: Math.max(0.9, P.r * M3_KP), i: PL.length, o };
      PL.push(p); if (P.ring) RI.push(p);
      p.moons = P.moons.map(m => { const q = { m, d: m.d * M3_KP, r3: Math.max(0.35, m.r * M3_KP), i: MO.length, p }; MO.push(q); return q; });
      return p;
    });
  }
  W.PL = PL; W.MO = MO; W.RI = RI;
  if (full){ m3Bodies(W, L, { T, mat, add, common, PL, MO, RI }); W.sunMat.uniforms.uMp.value = W.relief.texture; } else {
  const sph = new T.SphereGeometry(1, 18, 12);
  const planetMat = mat({ uniforms: common, vertexShader: `${M3_FOG} attribute vec3 aC0; attribute vec3 aC1; attribute vec3 aC2; attribute float aBand; attribute vec3 aStar;
    varying vec3 vN; varying vec3 vW; varying vec3 vV; varying vec3 vC0; varying vec3 vC1; varying vec3 vC2; varying float vBand; varying vec3 vL; varying vec3 vStar; varying float vFog;
    void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); vec4 mv = viewMatrix * w; vV = cameraPosition - w.xyz;
      vC0 = aC0; vC1 = aC1; vC2 = aC2; vBand = aBand; vL = position; vStar = aStar; float fd = length(mv.xyz); vFog = 1.0 - exp(-fd * fd * uFog); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${M3_FOG} uniform float uBl; varying vec3 vN; varying vec3 vW; varying vec3 vV; varying vec3 vC0; varying vec3 vC1; varying vec3 vC2; varying float vBand; varying vec3 vL; varying vec3 vStar; varying float vFog;
    void main(){ vec3 n = normalize(vN), L = normalize(vStar - vW), v = normalize(vV); float d = dot(n, L);
      vec3 base = mix(vC1, vC0, smoothstep(-0.35, 0.55, d)); base = mix(base, vC2, pow(max(d, 0.0), 5.0) * 0.55);
      if (vBand > 0.5) base *= 1.0 - 0.2 * smoothstep(0.35, 0.5, abs(fract(vL.y * vBand * 0.9 + 0.25) - 0.5) * 2.0);
      float lit = smoothstep(-0.3, 0.85, d); vec3 c = base * (0.3 + 0.9 * lit) + vC2 * pow(1.0 - max(dot(n, v), 0.0), 2.5) * 0.45;
      gl_FragColor = vec4(mix(c, uFogC, vFog * 0.75) * (1.0 - uBl), 1.0); }` });
  const planets = add(new T.InstancedMesh(sph, planetMat, Math.max(1, PL.length)));
  const inst = (mesh, name, n, fn) => { const a = new Float32Array(n * 3); fn(a); mesh.geometry.setAttribute(name, new T.InstancedBufferAttribute(a, 3)); };
  inst(planets, 'aC0', PL.length, a => PL.forEach((p, i) => a.set(m3Rgb(p.P.col[0]), i * 3)));
  inst(planets, 'aC1', PL.length, a => PL.forEach((p, i) => a.set(m3Rgb(p.P.col[1]), i * 3)));
  inst(planets, 'aC2', PL.length, a => PL.forEach((p, i) => a.set(m3Rgb(p.P.col[2]), i * 3)));
  planets.geometry.setAttribute('aBand', new T.InstancedBufferAttribute(new Float32Array(PL.map(p => p.P.bands || 0)), 1));
  planets.geometry.setAttribute('aStar', new T.InstancedBufferAttribute(new Float32Array(PL.length * 3), 3));
  planets.frustumCulled = false; planets.layers.enable(1); W.planets = planets;
  const moonsG = new T.SphereGeometry(1, 12, 8);
  const moons = add(new T.InstancedMesh(moonsG, planetMat, Math.max(1, MO.length)));
  inst(moons, 'aC0', MO.length, a => MO.forEach((q, i) => a.set([0.81, 0.78, 0.75], i * 3)));
  inst(moons, 'aC1', MO.length, a => MO.forEach((q, i) => a.set([0.25, 0.24, 0.23], i * 3)));
  inst(moons, 'aC2', MO.length, a => MO.forEach((q, i) => a.set([0.95, 0.93, 0.9], i * 3)));
  moons.geometry.setAttribute('aBand', new T.InstancedBufferAttribute(new Float32Array(MO.length), 1));
  moons.geometry.setAttribute('aStar', new T.InstancedBufferAttribute(new Float32Array(MO.length * 3), 3));
  moons.frustumCulled = false; W.moons = moons;
  const ringG = new T.RingGeometry(1.5, 2.35, 48);
  const rings = add(new T.InstancedMesh(ringG, mat({ uniforms: common, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `${M3_FOG} attribute vec3 aC; varying vec3 vC; varying float vR; varying float vFog; void main(){ vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vC = aC; vR = length(position.xy); float fd = length(mv.xyz); vFog = 1.0 - exp(-fd * fd * uFog); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${M3_FOG} varying vec3 vC; varying float vR; varying float vFog; void main(){ float a = 0.55 * (0.6 + 0.4 * sin(vR * 22.0)); gl_FragColor = vec4(mix(vC, uFogC, vFog), a * (1.0 - vFog)); }` }), Math.max(1, RI.length)));
  inst(rings, 'aC', RI.length, a => RI.forEach((p, i) => a.set(m3Rgb(p.P.col[2]), i * 3)));
  rings.frustumCulled = false; W.rings3 = rings; }
  /* orbits: drawn once around each system's resting centre; the shader moves them with the wind */
  const OP = [], OC = [], OG = [];
  for (const o of L.sys) for (const p of o.pl){
    const P = p.P, seg = 72;
    for (let i = 0; i < seg; i++){
      for (const k of [i, i + 1]){
        const th = k / seg * 6.2832, rr = p.orb * (1 - P.e * P.e) / (1 + P.e * Math.cos(th - P.om)), off = v3.add(v3.mul(p.e1, Math.cos(th) * rr), v3.mul(p.e2, Math.sin(th) * rr));
        OP.push(off[0], off[1], off[2]); OC.push(o.p[0], o.p[1], o.p[2]); OG.push(o.g || 0);
      }
    }
  }
  const og = new T.BufferGeometry(); og.setAttribute('position', new T.Float32BufferAttribute(OP, 3)); og.setAttribute('aCen', new T.Float32BufferAttribute(OC, 3)); og.setAttribute('aG', new T.Float32BufferAttribute(OG, 1));
  const orbits = add(new T.LineSegments(og, mat({ uniforms: common, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `${M3_SW}${M3_FOG} uniform float uGrow; attribute vec3 aCen; attribute float aG; varying float vA; void main(){ vec3 c = aCen + sway(aCen); vec4 mv = viewMatrix * vec4(c + position, 1.0); float fd = length(mv.xyz); vA = 0.16 * smoothstep(aG, aG + 0.1, uGrow) * exp(-fd * fd * uFog * 1.6); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(vec3(0.85, 0.9, 1.0) * vA, 1.0); }` })));
  orbits.frustumCulled = false;
  /* asteroid belts, turning in the shader */
  const BA = { c: [], e1: [], e2: [], p: [], g: [] };
  for (const o of L.sys){
    const b = o.s.belt; if (!b) continue;
    for (const pt of b.pts){ BA.c.push(...o.p); BA.e1.push(...o.e1); BA.e2.push(...o.e2); BA.p.push(pt[0], b.r * M3_K + pt[1] * M3_K, (pt[2] - 1.4) * 1.6, 0.6 + pt[3]); BA.g.push(o.g || 0); }
  }
  if (BA.g.length){
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(BA.c, 3)); g.setAttribute('aE1', new T.Float32BufferAttribute(BA.e1, 3)); g.setAttribute('aE2', new T.Float32BufferAttribute(BA.e2, 3));
    g.setAttribute('aP', new T.Float32BufferAttribute(BA.p, 4)); g.setAttribute('aG', new T.Float32BufferAttribute(BA.g, 1));
    const belts = full ? add(new T.Points(g, mat({ uniforms: common, transparent: true, depthWrite: false,
      vertexShader: `${M3_SW}${M3_FOG} uniform float uGrow; uniform float uPx; attribute vec3 aE1; attribute vec3 aE2; attribute vec4 aP; attribute float aG; varying float vA; varying vec3 vL; varying float vS;
        void main(){ vec3 c = position + sway(position); float a = aP.x + uT * 0.035; vec3 nrm = cross(aE1, aE2); vec3 p = c + (cos(a) * aE1 + sin(a) * aE2) * aP.y + nrm * aP.z;
          vec4 mv = viewMatrix * vec4(p, 1.0); float fd = length(mv.xyz); vA = smoothstep(aG + 0.04, aG + 0.14, uGrow) * exp(-fd * fd * uFog * 1.3); vL = normalize((viewMatrix * vec4(c - p, 0.0)).xyz); vS = fract(aP.x * 7.31);
          gl_PointSize = clamp((190.0 + 620.0 * vS * vS * vS) * (0.5 + 0.5 * aP.w) / -mv.z, 1.2, 22.0) * uPx; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vA; varying vec3 vL; varying float vS; void main(){ vec2 q = (gl_PointCoord - 0.5) * vec2(2.0, -2.0); float an = atan(q.y, q.x) + vS * 30.0, R = 0.78 + 0.13 * sin(an * 2.0 + vS * 9.0) + 0.08 * sin(an * 5.0), r = length(q) / R; float a = 1.0 - smoothstep(0.82, 1.0, r); if (a < 0.02) discard;
        vec3 n = normalize(vec3(q / R + 0.16 * vec2(sin(q.y * 9.0 + vS * 20.0), cos(q.x * 8.0 + vS * 33.0)), sqrt(max(0.05, 1.0 - r * r)))); gl_FragColor = vec4(mix(vec3(0.5, 0.45, 0.41), vec3(0.72, 0.64, 0.54), vS) * (0.26 + 1.15 * max(dot(n, vL), 0.0)), a * vA); }` }))) : add(new T.Points(g, mat({ uniforms: common, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `${M3_SW}${M3_FOG} uniform float uGrow; uniform float uPx; attribute vec3 aE1; attribute vec3 aE2; attribute vec4 aP; attribute float aG; varying float vA;
        void main(){ vec3 c = position + sway(position); float a = aP.x + uT * 0.035; vec3 nrm = cross(aE1, aE2); vec3 p = c + (cos(a) * aE1 + sin(a) * aE2) * aP.y + nrm * aP.z;
          vec4 mv = viewMatrix * vec4(p, 1.0); float fd = length(mv.xyz); float k = smoothstep(aG + 0.04, aG + 0.14, uGrow); vA = 0.55 * aP.w * k * exp(-fd * fd * uFog * 1.3);
          gl_PointSize = clamp(260.0 / -mv.z, 1.0, 3.5) * uPx; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(vec3(0.84, 0.78, 0.72) * vA, 1.0); }` })));
    belts.frustumCulled = false;
  }
  /* the sap of time: motes of light running up the trunk and out along every limb and twig */
  const MT = { a: [], b: [], c: [], d: [], s: [], col: [], g: [] };
  const mote = (cv, n, col, g, spd) => { for (let i = 0; i < n; i++){ MT.a.push(...cv.p0); MT.b.push(...cv.p1); MT.c.push(...cv.p2); MT.d.push(...cv.p3); MT.s.push(spd * (0.7 + Math.random() * 0.6), Math.random(), 1.2 + Math.random() * 1.6); MT.col.push(...col); MT.g.push(g); } };
  for (let j = 0; j < 7; j++){ const a = j * 6.2832 / 7; mote({ p0: [Math.cos(a) * 22, -20, Math.sin(a) * 22], p1: [Math.cos(a + 1) * 26, H * 0.33, Math.sin(a + 1) * 26], p2: [Math.cos(a + 2) * 26, H * 0.66, Math.sin(a + 2) * 26], p3: [Math.cos(a + 3) * 20, H + 20, Math.sin(a + 3) * 20] }, 14, gold, 0.34, 0.035); }
  for (const f of L.fams) mote({ p0: f.p0, p1: f.p1, p2: f.p2, p3: f.fork }, 6 + Math.round(Math.sqrt(f.n)), v3.lerp(gold, m3Rgb(f.col), 0.4), f.g0 + 0.2, 0.09);
  for (const o of L.sys) if (o.twig) mote(o.twig, 2 + Math.round(Math.sqrt(o.s.n) / 2), m3Rgb(o.s.col.length === 7 ? o.s.col : '#ffd9a8'), o.g, 0.12);
  const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.Float32BufferAttribute(MT.a, 3)); mg.setAttribute('aB', new T.Float32BufferAttribute(MT.b, 3)); mg.setAttribute('aCc', new T.Float32BufferAttribute(MT.c, 3)); mg.setAttribute('aD', new T.Float32BufferAttribute(MT.d, 3));
  mg.setAttribute('aS', new T.Float32BufferAttribute(MT.s, 3)); mg.setAttribute('aCol', new T.Float32BufferAttribute(MT.col, 3)); mg.setAttribute('aG', new T.Float32BufferAttribute(MT.g, 1));
  const motes = add(new T.Points(mg, mat({ uniforms: common, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `${M3_SW}${M3_FOG} uniform float uGrow; attribute vec3 aB; attribute vec3 aCc; attribute vec3 aD; attribute vec3 aS; attribute vec3 aCol; attribute float aG; uniform float uDead; uniform float uPx; varying vec3 vCol; varying float vA;
      void main(){ float t = fract(uT * aS.x + aS.y), u = 1.0 - t; vec3 p = position * u * u * u + aB * 3.0 * u * u * t + aCc * 3.0 * u * t * t + aD * t * t * t; p += sway(p);
        vec4 mv = viewMatrix * vec4(p, 1.0); float fd = length(mv.xyz); vA = sin(3.1416 * t) * smoothstep(aG, aG + 0.08, uGrow) * exp(-fd * fd * uFog) * (1.0 - smoothstep(aG * 0.6, aG * 0.6 + 0.15, uDead)); vCol = aCol;
        gl_PointSize = clamp(aS.z * 420.0 / -mv.z, 1.0, 9.0) * uPx; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vCol; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float g = exp(-r * r * 3.5); gl_FragColor = vec4((vCol + 0.35) * g * vA, 1.0); }` })));
  motes.frustumCulled = false; motes.layers.enable(1);
  /* bridges of light: curves rebuilt every frame between the moving systems */
  const BR = (S.bridges || []).map(E => ({ a: L.byKey.get(E.a.key), b: L.byKey.get(E.b.key), n: E.n })).filter(E => E.a && E.b);
  const NB = 28, brPos = new Float32Array(Math.max(1, BR.length) * NB * 2 * 3), brU = new Float32Array(Math.max(1, BR.length) * NB * 2 * 3);
  BR.forEach((E, i) => { for (let k = 0; k < NB; k++){ const o = (i * NB + k) * 6; brU[o] = k / NB; brU[o + 1] = E.n; brU[o + 2] = i; brU[o + 3] = (k + 1) / NB; brU[o + 4] = E.n; brU[o + 5] = i; } });
  const brg = new T.BufferGeometry(); brg.setAttribute('position', new T.BufferAttribute(brPos, 3)); brg.setAttribute('aU', new T.BufferAttribute(brU, 3));
  const bridges = add(new T.LineSegments(brg, mat({ uniforms: { ...common, uBr: { value: 1 }, uNx: { value: -1 }, uNxA: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `${M3_FOG} uniform float uT; uniform float uBr; uniform float uNx; uniform float uNxA; attribute vec3 aU; varying float vA; varying float vN; void main(){ vN = uNxA * (1.0 - step(0.5, abs(aU.z - uNx))); vec4 mv = modelViewMatrix * vec4(position, 1.0); float fd = length(mv.xyz);
      float pulse = pow(max(0.0, sin(aU.x * 14.0 - uT * 2.4)), 10.0); vA = (min(0.5, 0.12 + aU.y * 0.03) * 0.55 + pulse * 0.6) * step(aU.x, uBr) * exp(-fd * fd * uFog * 0.8) + vN * 0.9; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; varying float vN; void main(){ gl_FragColor = vec4(mix(vec3(0.63, 0.75, 1.0), vec3(1.0, 0.16, 0.12), min(1.0, vN * 1.5)) * vA, 1.0); }` })));
  bridges.frustumCulled = false; W.BR = BR; W.NB = NB; W.brPos = brPos; W.bridges = bridges;
  /* free comets on long paths through the whole tree */
  W.comets = Array.from({ length: 7 }, (_, i) => { const r = mvRng(hashStr('comet3|' + i)); return { c: [(r() - 0.5) * 600, 300 + r() * 1000, (r() - 0.5) * 600], ax: 900 + r() * 900, ay: 250 + r() * 400, az: 900 + r() * 900, fa: 1 + Math.floor(r() * 2), fb: 1 + Math.floor(r() * 3), w: 2 * Math.PI / (70 + r() * 90), p1: r() * 6.28, p2: r() * 6.28, p3: r() * 6.28, col: ['#cfe8ff', '#ffe7c4', '#d9ccff'][i % 3] }; });
  const NC = 24, cmPos = new Float32Array(W.comets.length * NC * 2 * 3), cmA = new Float32Array(W.comets.length * NC * 2);
  const cmg = new T.BufferGeometry(); cmg.setAttribute('position', new T.BufferAttribute(cmPos, 3)); cmg.setAttribute('aA', new T.BufferAttribute(cmA, 1));
  W.cometTail = add(new T.LineSegments(cmg, mat({ uniforms: common, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute float aA; varying float vA; void main(){ vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(vec3(0.86, 0.93, 1.0) * vA, 1.0); }` })));
  W.cometTail.frustumCulled = false; W.NC = NC; W.cmPos = cmPos; W.cmA = cmA;
  /* the sky: the map's own painted Milky Way around everything, far stars and soft nebulae */
  const skyU = { ...common, uMap: { value: null }, uHas: { value: 0 }, uSky: { value: 1 }, uV0: { value: 0 }, uV1: { value: 1 } };
  if (SKY.im && SKY.d && !(COARSE && M3.lite > 1)){ const tx = new T.Texture(SKY.im); tx.wrapS = T.RepeatWrapping; tx.generateMipmaps = false; tx.minFilter = T.LinearFilter; tx.needsUpdate = true; skyU.uMap.value = tx; skyU.uHas.value = 1; W.skyTex = tx; }
  const sky = add(new T.Mesh(new T.SphereGeometry(9000, 64, 32), mat({ uniforms: skyU, side: T.BackSide, depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${M3_GRAIN} uniform sampler2D uMap; uniform float uHas; uniform float uSky; varying vec2 vUv;
      void main(){ float dec = -90.0 + vUv.y * 180.0; float v = (62.5 - dec) / 150.0; vec3 c = vec3(0.01, 0.01, 0.025);
        if (uHas > 0.5 && v > 0.0 && v < 1.0){ vec3 t = texture2D(uMap, vec2(1.0 - vUv.x, 1.0 - v)).rgb; c = max(c, t * 0.85 * smoothstep(0.0, 0.06, v) * smoothstep(1.0, 0.94, v)); }
        gl_FragColor = vec4(c * uSky + m3g(0.0), 1.0); }` })));
  sky.renderOrder = -10; W.skyU = skyU; W.sky = sky;
  const NSt = 2600, stP = new Float32Array(NSt * 3), stA = new Float32Array(NSt * 2), sr = mvRng(616);
  for (let i = 0; i < NSt; i++){ const u = sr() * 2 - 1, a = sr() * 6.2832, q = Math.sqrt(1 - u * u); stP.set([Math.cos(a) * q * 7000, u * 7000, Math.sin(a) * q * 7000], i * 3); stA[i * 2] = 0.8 + sr() * 1.8; stA[i * 2 + 1] = sr() * 6.28; }
  const stg = new T.BufferGeometry(); stg.setAttribute('position', new T.BufferAttribute(stP, 3)); stg.setAttribute('aA', new T.BufferAttribute(stA, 2));
  const starsF = add(new T.Points(stg, mat({ uniforms: skyU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `uniform float uT; uniform float uSky; uniform float uPx; attribute vec2 aA; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vA = uSky * (0.55 + 0.45 * sin(uT * (0.6 + fract(aA.y) * 1.4) + aA.y * 7.0)); gl_PointSize = aA.x * uPx; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.98, 0.95) * vA * (1.0 - r), 1.0); }` })));
  starsF.renderOrder = -9; W.starsF = starsF;
  const NEB = ['#1f9e9a', '#2a6fd8', '#23b88f', '#3d8bff', '#1c7f8f', '#5a6fe0', '#2fb8a6', '#7a5bd8'], nr = mvRng(hashStr('nebula3'));
  W.nebs = Array.from({ length: 16 }, (_, i) => { const a = nr() * 6.2832, rr = 1500 + nr() * 2600; return { p: [Math.cos(a) * rr, -500 + nr() * 2400, Math.sin(a) * rr], s: 1800 + nr() * 2600, col: NEB[i % NEB.length], ph: nr() * 6.28 }; });
  for (let i = 0; i < 14; i++){ const a = nr() * 6.2832, rr = 500 + nr() * 1500; W.nebs.push({ p: [Math.cos(a) * rr, -350 + nr() * 500, Math.sin(a) * rr], s: 1300 + nr() * 1500, col: ['#12807a', '#0f6f86', '#1a8f70'][i % 3], ph: nr() * 6.28 }); }
  W.nebM = bb(W.nebs.length, `${M3_GRAIN} varying vec2 vUv; varying vec3 vCol; varying float vA; void main(){ vec2 q = vUv - 0.5; float r = length(q) * 2.0; float n = 0.75 + 0.25 * sin(q.x * 9.0 + q.y * 6.0) * sin(q.y * 11.0 - q.x * 4.0); float g = exp(-r * r * 3.2) * n; gl_FragColor = vec4(vCol * g * vA + m3g(vA + vCol.r), 1.0); }`);
  W.nebM.renderOrder = -8;
  /* the map you came from, as the ground the tree grows out of */
  const plU = { uMap: { value: null }, uA: { value: 0 } };
  const plane = add(new T.Mesh(new T.PlaneGeometry(1, 1), mat({ uniforms: plU, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uA; varying vec2 vUv; void main(){ vec3 c = texture2D(uMap, vUv).rgb; gl_FragColor = vec4(c, uA); }` })));
  plane.rotation.x = -Math.PI / 2; plane.visible = false; plane.renderOrder = 5; W.plane = plane; W.plU = plU;
  // scratch arrays for the per-frame update
  W.dummy = new T.Object3D(); W.mtx = new T.Matrix4();
  W.orbits = orbits; W.mat3 = mat; W.add3 = add; W.BA = BA; W.OG = OG;
  M3.W = W; M3.key = key;
  for (const f of M3_BUILT) f(W, T);
  return W;
}
/* ---- planets, moons and stars: perfect spheres drawn by the shader on a card that faces you, wearing a relief painted once on a cube of
   pictures: r = lands, g = craters, b = clouds, a = veins. Each title's kind of world comes from what it is ---- */
const M3_N3 = `float h3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float vn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 0.0)), h3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y), mix(mix(h3(i + vec3(0.0, 0.0, 1.0)), h3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 1.0)), h3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
  float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h3(vec3(i, 7.0, 3.0)), h3(vec3(i + 1.0, 7.0, 3.0)), f); }`;
const M3_RINGD = `float ringD(float q, float s, float fw){ float b = 0.3 + 0.7 * n1(q * 8.0 + s * 31.0); b *= mix(0.55 + 0.45 * n1(q * 37.0 + s * 57.0), 0.77, smoothstep(0.008, 0.03, fw)); float g = 1.86 + 0.16 * s; b *= 0.06 + 0.94 * smoothstep(0.02, 0.045 + fw, abs(q - g)); return b * smoothstep(1.3, 1.42, q) * (1.0 - smoothstep(2.28, 2.42, q)); }`;
function m3Relief(){
  const T = M3.T, R = M3.R, g = R.getContext(), hf = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
  const rt = new T.WebGLCubeRenderTarget(COARSE ? 384 : 512, { type: hf ? T.HalfFloatType : T.UnsignedByteType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const u = { uF: { value: 0 } }, m = new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: `varying vec2 vS; void main(){ vS = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `${M3_N3} uniform float uF; varying vec2 vS;
      const mat3 RM = mat3(0.0, 0.8, 0.6, -0.8, 0.36, -0.48, -0.6, -0.48, 0.64);
      vec3 h33(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
      float fb(vec3 p, int n){ float a = 0.5, s = 0.0, w = 0.0; for (int i = 0; i < 8; i++){ if (i >= n) break; s += a * vn3(p); w += a; p = RM * p * 2.03 + 3.7; a *= 0.52; } return s / w; }
      float rg(vec3 p, int n){ float a = 0.5, s = 0.0, w = 0.0; for (int i = 0; i < 8; i++){ if (i >= n) break; float v = 1.0 - abs(vn3(p) * 2.0 - 1.0); s += a * v * v; w += a; p = RM * p * 2.07 + 5.1; a *= 0.5; } return s / w; }
      float cr(vec3 d, float k, float q){ vec3 p = d * k + 40.0, i = floor(p), f = fract(p); float h = 0.0;
        for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++){ vec3 g = vec3(float(x), float(y), float(z)), o = h33(i + g + q); if (o.z < 0.35) continue; float R = 0.14 + 0.34 * o.x * o.x; vec3 c = g + 0.5 + (h33(i + g + q + 9.0) - 0.5) * 0.7 - f;
          float r = length(c) / R; if (r < 2.2) h += R * (r < 1.0 ? mix(-0.75, 0.55, smoothstep(0.35, 1.0, r * r)) : 0.55 * exp(-(r - 1.0) * 3.6)) * (1.0 - smoothstep(1.6, 2.2, r)); }
        return h; }
      void main(){ vec2 c = vS; vec3 d = uF < 0.5 ? vec3(1.0, -c.y, -c.x) : uF < 1.5 ? vec3(-1.0, -c.y, c.x) : uF < 2.5 ? vec3(c.x, 1.0, c.y) : uF < 3.5 ? vec3(c.x, -1.0, -c.y) : uF < 4.5 ? vec3(c.x, -c.y, 1.0) : vec3(-c.x, -c.y, -1.0); d = normalize(d);
        vec3 b = d + 20.0, w = vec3(fb(b * 1.9, 4), fb(b * 1.9 + 31.0, 4), fb(b * 1.9 + 57.0, 4)) - 0.5;
        float land = fb(b * 1.55 + w * 1.3, 8), mo = rg(b * 4.6 + w * 1.6, 6), L = smoothstep(0.28, 0.72, land); L = L * 0.8 + mo * 0.24 * smoothstep(0.42, 0.75, L);
        float C = 0.5 + cr(d, 2.6, 3.0) * 0.8 + cr(d, 5.5, 13.0) * 0.55 + cr(d, 11.0, 23.0) * 0.36 + cr(d, 23.0, 37.0) * 0.24;
        vec3 s = vec3(b.x, b.y * 1.5, b.z), v = vec3(fb(s * 2.1 + 11.0, 5), fb(s * 2.1 + 47.0, 5), fb(s * 2.1 + 83.0, 5)) - 0.5; float cl = fb(s * 2.6 + v * 2.9, 7); cl = smoothstep(0.24, 0.78, cl);
        float ve = 0.0, a = 0.62; vec3 q = b * 3.1 + w * 2.4; for (int i = 0; i < 4; i++){ float n = 1.0 - abs(vn3(q) * 2.0 - 1.0); ve = max(ve, pow(n, 7.0) * (a + 0.38)); q = RM * q * 2.1 + 7.3; a *= 0.62; }
        gl_FragColor = vec4(L, clamp(C, 0.0, 1.0), cl, ve); }` });
  const q = new T.Mesh(geo, m), sc = new T.Scene(), cam = new T.Camera(); q.frustumCulled = false; sc.add(q);
  for (let i = 0; i < 6; i++){ u.uF.value = i; R.setRenderTarget(rt, i); R.render(sc, cam); } R.setRenderTarget(null); geo.dispose(); m.dispose();
  return rt;
}
// what kind of world a title is: films are gas giants when they are crowded, else rock, lava, ice or a living world; series are living worlds;
// animation is painted like a comic; games are built of blocks; shorts and specials are small bodies full of craters
const M3_KIND = { gas: 0, rock: 1, life: 2, toon: 3, block: 4, moon: 5, lava: 6, ice: 7 };
function m3KindOf(P, r){
  const K = M3_KIND, x = r(), pal = (MV_PAL[P.ty] || MV_PAL.film).indexOf(P.col);
  if (P.ty === 'serie') return K.life; if (P.ty === 'anim') return K.toon; if (P.ty === 'gioco') return K.block; if (P.ty === 'corto' || P.ty === 'speciale') return K.moon;
  if (P.r > 44 || P.ring) return K.gas;
  if (pal === 2) return x < 0.55 ? K.ice : K.life; if (pal === 3) return x < 0.6 ? K.lava : K.rock; if (pal === 4) return x < 0.6 ? K.gas : K.rock;
  return x < 0.55 ? K.rock : x < 0.8 ? K.gas : x < 0.9 ? K.lava : K.life;
}
const M3_ATM = [0.5, 0.3, 1, 0.6, 0.35, 0, 0.45, 0.5];
// the card that holds a sphere, seen in perspective, and where the ray of each pixel meets it
const M3_CARD = `vec3 card(vec3 C, float r, float k){ vec3 f = C - cameraPosition; float D = length(f); if (D < r * 1.02) return C; f /= D; float s = r * k * D / sqrt(max(D * D - r * r, r * r * 0.02)) * 1.01 + D * 0.0016; vec3 X = normalize(cross(f, abs(f.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), Y = cross(X, f); return C + (X * position.x + Y * position.y) * 2.0 * s; }`;
const M3_HIT = `vec3 ro = cameraPosition, rd = normalize(vW - ro), oc = ro - vCt.xyz; float r = vCt.w, b = dot(oc, rd); vec3 q = oc - rd * b; float d1 = length(q) / r, cov = clamp((1.0 - d1) / max(fwidth(d1), 1e-5) + 0.5, 0.0, 1.0);
      float tr = -b - sqrt(max(r * r - dot(q, q), 0.0)); vec3 p = oc + rd * tr, n = normalize(p); float zv = min((viewMatrix * vec4(ro + rd * tr, 1.0)).z, -0.01); gl_FragDepth = clamp((vPz.x * zv + vPz.y) / -zv * 0.5 + 0.5, 0.0, 1.0);`;
function m3Bodies(W, L, k){
  const { T, mat, add, common, PL, MO, RI } = k, quad = () => new T.PlaneGeometry(1, 1), rt = W.relief = m3Relief(), uni = { ...common, uMp: { value: rt.texture } };
  const at = (geo, name, size, n, fn) => { const a = new Float32Array(Math.max(1, n) * size); for (let i = 0; i < n; i++) a.set(fn(i), i * size); const A = new T.InstancedBufferAttribute(a, size); geo.setAttribute(name, A); return A; };
  const sunOf = o => v3.lerp([1, 1, 1], m3Rgb(o.s.col.length === 7 ? o.s.col : '#ffd9a8'), 0.3);
  const m = mat({ uniforms: uni, extensions: { derivatives: true, fragDepth: true },
    vertexShader: `${M3_FOG} ${M3_CARD} uniform float uT; attribute vec3 aC0; attribute vec3 aC1; attribute vec3 aC2; attribute vec3 aStar; attribute vec3 aSun; attribute vec4 aK; attribute vec4 aAx; attribute vec4 aRn;
      varying vec3 vW; flat varying vec4 vCt; flat varying vec3 vC0; flat varying vec3 vC1; flat varying vec3 vC2; flat varying vec3 vStar; flat varying vec3 vSun; flat varying vec4 vK; flat varying vec4 vAx; flat varying vec3 vRx; flat varying vec3 vM0; flat varying vec3 vM1; flat varying vec4 vRn; flat varying vec3 vPz;
      void main(){ vec3 C = instanceMatrix[3].xyz; float r = length(instanceMatrix[0].xyz); vW = card(C, r, 1.0); vCt = vec4(C, r); vC0 = aC0; vC1 = aC1; vC2 = aC2; vStar = aStar; vSun = aSun; vK = aK; vAx = aAx; vRn = aRn;
        vec3 Y = aAx.xyz, X = normalize(cross(vec3(0.31, 0.07, 0.95), Y)), Z = cross(X, Y); float a = aK.y * 6.2832 + uT * aK.z, c = cos(a), s = sin(a); vec3 Rx = c * X + s * Z, Rz = c * Z - s * X; vRx = Rx;
        float b1 = aK.y * 17.0, b2 = aK.y * 29.0, cb = cos(b1), sb = sin(b1), cg = cos(b2), sg = sin(b2); vec3 A = cb * Y - sb * Rz, B = sb * Y + cb * Rz; vM0 = cg * Rx - sg * A; vM1 = sg * Rx + cg * A;
        float fd = length(C - cameraPosition); vPz = vec3(projectionMatrix[2][2], projectionMatrix[3][2], 1.0 - exp(-fd * fd * uFog)); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
    fragmentShader: `${M3_FOG} ${M3_N3} ${M3_RINGD} uniform samplerCube uMp; uniform float uT; uniform float uBl;
      varying vec3 vW; flat varying vec4 vCt; flat varying vec3 vC0; flat varying vec3 vC1; flat varying vec3 vC2; flat varying vec3 vStar; flat varying vec3 vSun; flat varying vec4 vK; flat varying vec4 vAx; flat varying vec3 vRx; flat varying vec3 vM0; flat varying vec3 vM1; flat varying vec4 vRn; flat varying vec3 vPz;
      vec3 M2; vec3 td(vec3 n){ return vec3(dot(vM0, n), dot(vM1, n), dot(M2, n)); }
      vec3 turn(vec3 n, float a){ vec3 x = vAx.xyz; float c = cos(a), s = sin(a); return n * c + cross(x, n) * s + x * dot(x, n) * (1.0 - c); }
      void main(){ ${M3_HIT} if (cov < (uBl > 0.5 ? 0.5 : 0.06)) discard;
        M2 = cross(vM0, vM1); float kd = floor(vK.x + 0.5), sd = vK.y, lat = dot(n, vAx.xyz), al = abs(lat); vec3 t = td(n); float fp = length(fwidth(t)); vec4 x = textureCube(uMp, t);
        vec3 Ld = normalize(vStar - vCt.xyz - p); float d0 = dot(n, Ld), night = 1.0 - smoothstep(-0.22, 0.08, d0); vec3 C0 = vC0, C1 = vC1, C2 = vC2, alb = C0, em = vec3(0.0), nb = n; vec4 wt = vec4(0.0); float amp = 0.0, gloss = 0.0, cloud = 0.0, toon = 0.0, atm = vAx.w;
        if (kd < 0.5){ // a giant of gas: bands pulled by the wind, finer and finer, and one great storm
          vec3 s1 = td(normalize(n + vAx.xyz * lat * 2.6)), s2 = td(normalize(n + vAx.xyz * lat * 8.0)); vec4 a = textureCube(uMp, s1), c = textureCube(uMp, s2);
          float y = lat * (2.6 + vK.w * 0.9) + (a.b - 0.5) * 0.42 + (c.r - 0.5) * 0.2 + sd * 20.0, b1 = n1(y * 2.2), b2 = n1(y * 6.1 + 4.0);
          alb = mix(C1, C0, smoothstep(0.26, 0.62, b1)); alb = mix(alb, C2, smoothstep(0.5, 0.92, b1 * 0.6 + b2 * 0.5) * 0.85); alb *= 0.8 + 0.42 * c.b * (0.6 + 0.4 * a.r); alb = mix(alb, C1 * 0.8, smoothstep(0.5, 0.9, c.a) * 0.35);
          float la = -0.42 + 0.3 * fract(sd * 7.3); vec3 sc = normalize(vRx * cos(la) + vAx.xyz * sin(la)), ea = normalize(cross(vAx.xyz, sc)), no = cross(sc, ea); float ex = dot(n, ea) / (0.2 + 0.16 * fract(sd * 3.1)), ey = dot(n, no) - 0.0, er = length(vec2(ex, (ey) / 0.13)); 
          float st = (1.0 - smoothstep(0.75, 1.05, er + (x.b - 0.5) * 0.25)) * step(0.0, dot(n, sc)); alb = mix(alb, mix(C2, mix(C1, vec3(0.75, 0.3, 0.2), 0.4), 0.5 + 0.5 * sin(er * 8.0 + (c.b - 0.5) * 5.0 - 1.0)), st * 0.9);
          alb *= 1.0 - 0.4 * smoothstep(0.62, 1.0, al); wt = vec4(0.0, 0.0, 0.5, 0.0); amp = 0.02; }
        else if (kd < 1.5){ // rock: lowlands, highlands, canyons, old craters, frost at the poles
          alb = mix(C1 * 0.6, C0 * 0.92, smoothstep(0.12, 0.5, x.r)); alb = mix(alb, C2 * 0.95, smoothstep(0.55, 0.95, x.r) * 0.75); alb *= (1.0 - 0.5 * smoothstep(0.45, 0.95, x.a)) * (0.72 + 0.56 * x.g) * (0.86 + 0.28 * x.b);
          float fr = smoothstep(0.82, 0.9, al + (x.r - 0.5) * 0.16) * step(0.45, sd); alb = mix(alb, vec3(0.93, 0.95, 0.98), fr * 0.9); wt = vec4(0.8, 0.75, 0.12, -0.07); amp = 0.09; cloud = smoothstep(0.72, 0.95, x.b) * 0.25; }
        else if (kd < 2.5){ // a living world: seas, coasts, deserts, forests, snow, clouds, and cities lit in the night
          float sea = 0.5 + 0.14 * (fract(sd * 5.7) - 0.4), h = x.r - sea, wet = 1.0 - smoothstep(-0.004, 0.008 + fp, h);
          vec3 oc2 = mix(C1 * vec3(0.4, 0.55, 0.75), C0 * vec3(0.55, 0.8, 0.9), smoothstep(-0.16, 0.0, h)); float m1 = al + (x.b - 0.5) * 0.35;
          vec3 ld = mix(vec3(0.68, 0.55, 0.35), vec3(0.2, 0.36, 0.15), smoothstep(0.14, 0.34, m1)); ld = mix(ld, vec3(0.12, 0.26, 0.11), (1.0 - smoothstep(0.1, 0.3, al)) * smoothstep(0.35, 0.7, x.a + 0.3 * x.b)); ld = mix(ld, vec3(0.4, 0.38, 0.3), smoothstep(0.55, 0.72, m1)); ld = mix(ld, C0, 0.14);
          ld = mix(ld, vec3(0.42, 0.37, 0.32), smoothstep(0.2, 0.36, h)); ld = mix(ld, vec3(0.78, 0.69, 0.5), (1.0 - smoothstep(0.0, 0.025, h)) * 0.7); ld = mix(ld, vec3(0.95), smoothstep(0.4, 0.5, h + al * 0.14)); alb = mix(ld, oc2, wet);
          float ic = smoothstep(0.8, 0.86, al + (x.r - 0.5) * 0.22); alb = mix(alb, vec3(0.92, 0.95, 0.98), ic); gloss = wet * (1.0 - ic); wt = vec4(0.6, 0.0, 0.0, 0.0) * (1.0 - wet); amp = 0.11;
          float ci = smoothstep(0.0, 0.012, h) * (1.0 - smoothstep(0.08, 0.2, h)) * (1.0 - ic) * smoothstep(0.42, 0.75, x.a + 0.3 * vn3(t * 9.0)); ci *= mix(smoothstep(0.5, 0.72, vn3(t * 85.0)) * 1.5, 0.45, smoothstep(0.004, 0.016, fp));
          float c1 = textureCube(uMp, td(turn(n, uT * 0.006 + 2.0))).b, c2 = textureCube(uMp, td(turn(normalize(n + Ld * 0.018), uT * 0.006 + 2.0))).b; cloud = smoothstep(0.52, 0.86, c1) * 0.94; alb *= 1.0 - 0.45 * smoothstep(0.52, 0.86, c2) * (1.0 - cloud); em = vec3(1.0, 0.7, 0.36) * ci * night * (1.0 - cloud * 0.8) * 1.5; }
        else if (kd < 3.5){ // animation: painted like a comic, flat colours with an ink line between them
          float hh = x.r * 0.75 + x.b * 0.3, f = hh * 5.5 + sd * 3.0, i = floor(f), g = fract(f), w = clamp(fp * 26.0, 0.02, 0.5), ln = smoothstep(0.0, 0.05 + w, min(g, 1.0 - g)); float q1 = mod(i, 4.0);
          alb = q1 < 0.5 ? C1 * 1.1 : q1 < 1.5 ? C0 : q1 < 2.5 ? C2 : mix(C0, C1, 0.45); alb = mix(alb, C1 * 0.35, (1.0 - ln) * 0.85 * (1.0 - smoothstep(0.02, 0.06, fp)));
          float c1 = textureCube(uMp, td(turn(n, uT * 0.008 + 1.0))).b; cloud = smoothstep(0.66, 0.68 + fp * 2.0, c1); toon = 1.0; em = C0 * (1.0 - ln) * night * 0.5; }
        else if (kd < 4.5){ // a game: a world of blocks, with its circuits lit
          vec3 a = abs(t); vec2 u2; vec3 ax; float mx; if (a.x >= a.y && a.x >= a.z){ mx = a.x; u2 = t.yz / mx; ax = vec3(sign(t.x), 0.0, 0.0); } else if (a.y >= a.z){ mx = a.y; u2 = t.xz / mx; ax = vec3(0.0, sign(t.y), 0.0); } else { mx = a.z; u2 = t.xy / mx; ax = vec3(0.0, 0.0, sign(t.z)); }
          u2 = atan(u2) * 1.27324; float N = 9.0 + floor(sd * 4.0); vec2 g = u2 * N, i = floor(g) + 0.5, f = fract(g) - 0.5; vec2 cc = tan(i / N / 1.27324); vec3 dc = ax + (a.x >= a.y && a.x >= a.z ? vec3(0.0, cc) : a.y >= a.z ? vec3(cc.x, 0.0, cc.y) : vec3(cc, 0.0));
          bool ex = a.x >= a.y && a.x >= a.z, ey = !ex && a.y >= a.z; vec2 sg = abs(f.x) > abs(f.y) ? vec2(sign(f.x), 0.0) : vec2(0.0, sign(f.y)), c2 = tan((i + sg) / N / 1.27324); vec3 d2 = ax + (ex ? vec3(0.0, c2) : ey ? vec3(c2.x, 0.0, c2.y) : vec3(c2, 0.0));
          float st = 6.0, hq = floor(textureCubeLodEXT(uMp, dc, 3.5).r * st + 0.5) / st, h2 = floor(textureCubeLodEXT(uMp, d2, 3.5).r * st + 0.5) / st, rnd = h3(vec3(i, dot(ax, vec3(3.0, 5.0, 7.0)) + floor(sd * 50.0))), px = clamp(fp * N * 1.3, 0.0, 1.0), det = 1.0 - smoothstep(0.3, 0.95, px);
          float sea = step(hq, 0.34); hq = max(hq, 0.334); h2 = max(h2, 0.334); alb = sea > 0.5 ? mix(C1 * 0.62, C0 * 0.5, 0.25 + 0.25 * sin(uT * 0.8 + rnd * 20.0)) : hq < 0.55 ? mix(C1, C0, 0.55) : hq < 0.72 ? C0 : mix(C2, vec3(1.0), 0.25); alb *= 0.93 + 0.14 * rnd;
          float ed = max(abs(f.x), abs(f.y)), dh = h2 - hq, up = step(0.01, dh), dn = step(dh, -0.01), nearE = smoothstep(0.12, 0.5, ed), rim = smoothstep(0.4 - px * 0.5, 0.47, ed);
          alb *= 1.0 - det * (up * nearE * 0.55 + (1.0 - up) * (1.0 - dn) * rim * 0.16 * (1.0 - sea)); alb = mix(alb, C2, dn * rim * det * 0.4); vec3 tv = ex ? vec3(0.0, sg) : ey ? vec3(sg.x, 0.0, sg.y) : vec3(sg, 0.0); nb = normalize(n + (vM0 * tv.x + vM1 * tv.y + M2 * tv.z) * rim * det * (dn - up) * 0.9);
          float on = step(0.86, rnd) * (1.0 - sea) * (1.0 - smoothstep(0.26, 0.3, ed)); em = mix(C0, vec3(1.0), 0.2) * (on * det + (1.0 - det) * 0.12 * (1.0 - sea)) * (0.75 + 0.25 * sin(uT * 1.3 + rnd * 40.0)) * (0.12 + 0.88 * night) + C0 * dn * rim * det * night * 0.55; gloss = sea * 0.6; }
        else if (kd < 5.5){ // a small body: craters on craters, dark seas of old lava
          alb = mix(C1, C0, 0.45 + 0.55 * smoothstep(0.2, 0.8, x.r)); alb *= mix(0.62, 1.0, smoothstep(0.3, 0.62, x.r)) * (0.6 + 0.8 * x.g); alb = mix(alb, C2, smoothstep(0.62, 0.8, x.g) * 0.5); wt = vec4(0.18, 1.35, 0.0, 0.0); amp = 0.1; }
        else if (kd < 6.5){ // lava: black crust, rivers of fire
          float cr = smoothstep(0.38, 0.85, x.a + (0.45 - x.r) * 0.35), po = 1.0 - smoothstep(0.0, 0.09, x.r + (x.b - 0.5) * 0.12); alb = mix(vec3(0.1, 0.075, 0.07), C1 * 0.5, smoothstep(0.3, 0.9, x.r)) * (0.7 + 0.6 * x.g); float f = clamp(cr + po, 0.0, 1.0);
          float ho = f * (0.55 + 0.45 * smoothstep(0.3, 0.8, textureCube(uMp, td(turn(n, 1.3 + uT * 0.004))).b)); em = mix(vec3(0.85, 0.1, 0.01), mix(vec3(1.0, 0.4, 0.06), vec3(1.0, 0.82, 0.36), smoothstep(0.78, 1.0, ho)), smoothstep(0.25, 0.75, ho)) * f * (0.85 + 0.15 * sin(uT * 0.9 + x.b * 12.0)); alb *= 1.0 - f; wt = vec4(0.6, 0.6, 0.0, -0.16); amp = 0.1; cloud = smoothstep(0.7, 1.0, x.b) * 0.12; }
        else { // ice: a pale shell, long coloured cracks
          alb = mix(C0 * 0.9, vec3(0.88, 0.94, 0.98), smoothstep(0.15, 0.6, x.r)); alb = mix(alb, mix(C1, vec3(0.5, 0.3, 0.25), 0.35), smoothstep(0.5, 0.95, x.a) * 0.7); alb *= 0.84 + 0.3 * x.g; wt = vec4(0.55, 0.45, 0.0, -0.05); amp = 0.07; gloss = 0.35; }
        // the relief bends the light; up close, finer grain than the picture holds
        if (amp > 0.0 && uBl < 0.5){ float nr = 1.0 - smoothstep(0.0016, 0.006, fp), e = max(0.005, fp * 1.2); vec3 T1 = normalize(cross(t, vec3(0.31, 0.91, 0.27))), T2 = cross(t, T1); float h0 = dot(x, wt), hx = dot(textureCube(uMp, t + T1 * e), wt) - h0, hy = dot(textureCube(uMp, t + T2 * e), wt) - h0; vec3 g = (T1 * hx + T2 * hy) / e;
          if (nr > 0.01 && wt.x + wt.y > 0.1){ float k = 190.0, g0 = vn3(t * k), ee = 0.0016; g += (T1 * (vn3((t + T1 * ee) * k) - g0) + T2 * (vn3((t + T2 * ee) * k) - g0)) / ee * 0.012 * nr; alb *= 1.0 + (vn3(t * 340.0) * 0.6 + g0 * 0.4 - 0.5) * 0.3 * nr; }
          vec3 nt = normalize(t - g * amp); nb = vM0 * nt.x + vM1 * nt.y + M2 * nt.z; }
        float w = atm * 0.14, lt = clamp((dot(nb, Ld) + w) / (1.0 + w), 0.0, 1.0) * smoothstep(-0.1 - w, 0.16, d0); if (toon > 0.5) lt = mix(lt, floor(lt * 3.0 + 0.6) / 3.0, 0.8); float lc = clamp((d0 + 0.16) / 1.16, 0.0, 1.0);
        float sh = 1.0; if (vRn.w > 0.5){ float den = dot(Ld, vRn.xyz), tt = -dot(p, vRn.xyz) / (abs(den) < 0.02 ? 0.02 : den); if (tt > 0.0) sh = 1.0 - 0.82 * ringD(length(p + Ld * tt) / r, sd, 0.02); } lt *= sh; lc *= sh;
        vec3 amb = vec3(0.055, 0.065, 0.095) * (1.0 + 0.4 * n.y), c; float fill = max(dot(nb, -rd), 0.0); amb += vec3(0.36, 0.375, 0.41) * fill * fill + vec3(0.1, 0.105, 0.12) * fill; c = alb * (vSun * lt * 1.5 + amb); c = mix(c, (toon > 0.5 ? mix(C2, vec3(1.0), 0.6) : vec3(0.97, 0.98, 1.0)) * (vSun * lc * (0.98 + 0.3 * x.r * (1.0 - toon)) + amb), cloud);
        vec3 H = normalize(Ld - rd); c += vSun * gloss * (1.0 - cloud) * lt * (pow(max(dot(n, H), 0.0), 90.0) * 0.9 + pow(max(dot(n, H), 0.0), 14.0) * 0.12); c = c / (1.0 + 0.2 * c * c); c += em;
        float mu = max(dot(n, -rd), 0.0), fr = pow(1.0 - mu, 2.6); vec3 ac = kd > 1.5 && kd < 2.5 ? vec3(0.4, 0.66, 1.0) : mix(C0, C2, 0.55); c = mix(c, ac * vSun * (0.06 + 1.05 * smoothstep(-0.25, 0.6, d0)), fr * atm * 0.8); c += vec3(1.0, 0.42, 0.16) * atm * 0.16 * smoothstep(-0.2, 0.02, d0) * (1.0 - smoothstep(0.02, 0.26, d0));
        if (uBl > 0.5){ gl_FragColor = vec4(em * 0.8 * (1.0 - vPz.z), 1.0); return; }
        gl_FragColor = vec4(mix(c, uFogC, vPz.z * 0.75), cov); }` });
  m.alphaToCoverage = true;
  const seed = p => { const r = p.rr; return r(); };
  for (const p of PL){ p.rr = mvRng(hashStr('pianeta|' + p.o.s.key + '|' + p.P.title)); p.kd = m3KindOf(p.P, p.rr); p.rn = v3.norm(v3.add(p.n, v3.mul(p.e1, p.P.tilt || 0))); const r = p.rr, a = r() * 6.2832, q = 0.06 + r() * 0.42; p.ax = p.P.ring ? p.rn : v3.norm(v3.add(p.n, [Math.cos(a) * q, 0, Math.sin(a) * q])); p.sd = r(); p.sp = (p.kd === 0 ? 0.1 + r() * 0.08 : 0.035 + r() * 0.05); }
  const planets = add(new T.InstancedMesh(quad(), m, Math.max(1, PL.length))), G = planets.geometry, n = PL.length;
  at(G, 'aC0', 3, n, i => m3Rgb(PL[i].P.col[0])); at(G, 'aC1', 3, n, i => m3Rgb(PL[i].P.col[1])); at(G, 'aC2', 3, n, i => m3Rgb(PL[i].P.col[2])); at(G, 'aSun', 3, n, i => sunOf(PL[i].o));
  at(G, 'aK', 4, n, i => [PL[i].kd, PL[i].sd, PL[i].sp, PL[i].P.bands || 3]); at(G, 'aAx', 4, n, i => [...PL[i].ax, M3_ATM[PL[i].kd]]); at(G, 'aRn', 4, n, i => [...PL[i].rn, PL[i].P.ring ? 1 : 0]); const aS = at(G, 'aStar', 3, n, () => [0, 0, 0]);
  planets.frustumCulled = false; planets.layers.enable(1); W.planets = planets;
  // moons: rock and craters, some of ice, each a little different
  const moons = add(new T.InstancedMesh(quad(), m, Math.max(1, MO.length))), N = MO.length, TI = [[0.8, 0.77, 0.73], [0.74, 0.66, 0.57], [0.7, 0.74, 0.78], [0.83, 0.75, 0.6], [0.62, 0.58, 0.56]];
  for (const q of MO){ const r = mvRng(hashStr('luna|' + q.p.P.title + '|' + q.i)); q.sd = r(); q.kd = r() < 0.2 ? 7 : 5; q.t = TI[Math.floor(r() * TI.length)]; const a = r() * 6.28; q.ax = v3.norm([Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3]); }
  at(moons.geometry, 'aC0', 3, N, i => MO[i].t); at(moons.geometry, 'aC1', 3, N, i => v3.mul(MO[i].t, 0.42)); at(moons.geometry, 'aC2', 3, N, i => v3.lerp(MO[i].t, [1, 1, 1], 0.6)); at(moons.geometry, 'aSun', 3, N, i => sunOf(MO[i].p.o));
  at(moons.geometry, 'aK', 4, N, i => [MO[i].kd, MO[i].sd, 0.05, 0]); at(moons.geometry, 'aAx', 4, N, i => [...MO[i].ax, 0]); at(moons.geometry, 'aRn', 4, N, () => [0, 1, 0, 0]); at(moons.geometry, 'aStar', 3, N, () => [0, 0, 0]);
  moons.frustumCulled = false; W.moons = moons;
  // the air around them, lit on the side of the star
  const hg = quad(); hg.setAttribute('aStar', aS); at(hg, 'aAt', 4, n, i => { const k = PL[i].kd, c = k === 2 ? [0.36, 0.62, 1] : v3.lerp(m3Rgb(PL[i].P.col[0]), m3Rgb(PL[i].P.col[2]), 0.45); return [...c, M3_ATM[k]]; });
  const halo = add(new T.InstancedMesh(hg, mat({ uniforms: common, transparent: true, depthWrite: false, blending: T.AdditiveBlending, extensions: { derivatives: true },
    vertexShader: `${M3_FOG} ${M3_CARD} attribute vec3 aStar; attribute vec4 aAt; varying vec3 vW; flat varying vec4 vCt; flat varying vec3 vStar; flat varying vec4 vAt; void main(){ vec3 C = instanceMatrix[3].xyz; float r = length(instanceMatrix[0].xyz); vW = card(C, r, 1.36); vCt = vec4(C, r); vStar = aStar; float fd = length(C - cameraPosition); vAt = vec4(aAt.rgb, aAt.a * exp(-fd * fd * uFog)); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
    fragmentShader: `varying vec3 vW; flat varying vec4 vCt; flat varying vec3 vStar; flat varying vec4 vAt; void main(){ vec3 ro = cameraPosition, rd = normalize(vW - ro), oc = ro - vCt.xyz; vec3 q = oc - rd * dot(oc, rd); float l = length(q), d1 = l / vCt.w, fw = fwidth(d1); if (d1 < 0.97) discard;
      float g = (exp(-(d1 - 1.0) * 26.0) * 0.62 + exp(-(d1 - 1.0) * 8.0) * 0.2) * smoothstep(0.985 - fw, 1.0 + fw, d1) * (1.0 - smoothstep(1.18, 1.34, d1)); float s = smoothstep(-0.45, 0.75, dot(q / l, normalize(vStar - vCt.xyz))); gl_FragColor = vec4(vAt.rgb * g * vAt.a * (0.08 + 0.92 * s), 1.0); }` }), Math.max(1, n)));
  halo.instanceMatrix = planets.instanceMatrix; halo.frustumCulled = false; W.halo = halo;
  // rings: hundreds of thin bands with their gap, lit by the star, cut by the shadow of the planet
  const rings = add(new T.InstancedMesh(new T.RingGeometry(1.3, 2.43, 112), mat({ uniforms: common, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true },
    vertexShader: `${M3_FOG} attribute vec3 aC; attribute vec3 aD; attribute vec3 aStar; attribute vec4 aRn; varying vec3 vP; varying float vR; varying float vFog; flat varying vec3 vC; flat varying vec3 vD; flat varying vec3 vS; flat varying vec4 vN; flat varying float vr; void main(){ vec4 w = instanceMatrix * vec4(position, 1.0); vec3 C = instanceMatrix[3].xyz; vr = length(instanceMatrix[0].xyz); vP = w.xyz - C; vS = aStar - C; vC = aC; vD = aD; vN = aRn; vR = length(position.xy); vec4 mv = viewMatrix * w; float fd = length(mv.xyz); vFog = 1.0 - exp(-fd * fd * uFog); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${M3_FOG} ${M3_N3} ${M3_RINGD} varying vec3 vP; varying float vR; varying float vFog; flat varying vec3 vC; flat varying vec3 vD; flat varying vec3 vS; flat varying vec4 vN; flat varying float vr;
      void main(){ float fw = fwidth(vR), d = ringD(vR, vN.w, fw); if (d < 0.004) discard; vec3 L = normalize(vS - vP); float al = dot(vP, L); vec3 o = vP - L * al; float sh = al < 0.0 ? smoothstep(0.93, 1.03, length(o) / vr) : 1.0;
        float li = 0.3 + 0.8 * sqrt(abs(dot(vN.xyz, L))); vec3 c = mix(vD, vC, 0.25 + 0.75 * n1(vR * 6.0 + vN.w * 13.0)) * (0.16 + 1.2 * li * sh); gl_FragColor = vec4(mix(c, uFogC, vFog * 0.8), d * 0.9 * (1.0 - vFog * 0.6)); }` }), Math.max(1, RI.length)));
  at(rings.geometry, 'aC', 3, RI.length, i => m3Rgb(RI[i].P.col[2])); at(rings.geometry, 'aD', 3, RI.length, i => v3.lerp(m3Rgb(RI[i].P.col[0]), [0.5, 0.45, 0.42], 0.35)); at(rings.geometry, 'aRn', 4, RI.length, i => [...RI[i].rn, RI[i].sd]); W.rS = at(rings.geometry, 'aStar', 3, RI.length, () => [0, 0, 0]);
  rings.frustumCulled = false; W.rings3 = rings;
}
// the star: a skin that boils, brighter in the middle, with darker cells and bright filaments
function m3Suns(W, L, k){
  const { T, mat, add, common } = k, n = L.sys.length;
  const m = mat({ uniforms: { ...common, uMp: { value: null } }, extensions: { derivatives: true, fragDepth: true }, vertexShader: `${M3_FOG} ${M3_CARD} attribute vec4 aCol; varying vec3 vW; flat varying vec4 vCt; flat varying vec4 vCol; flat varying vec3 vPz; void main(){ vec3 C = instanceMatrix[3].xyz; float r = length(instanceMatrix[0].xyz); vW = card(C, r, 1.0); vCt = vec4(C, r); vCol = aCol; float fd = length(C - cameraPosition); vPz = vec3(projectionMatrix[2][2], projectionMatrix[3][2], 1.0 - exp(-fd * fd * uFog)); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
    fragmentShader: `${M3_FOG} uniform samplerCube uMp; uniform float uT; uniform float uBl; varying vec3 vW; flat varying vec4 vCt; flat varying vec4 vCol; flat varying vec3 vPz;
      vec3 ry(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(c * v.x + s * v.z, v.y, c * v.z - s * v.x); } vec3 rx(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); }
      void main(){ ${M3_HIT} if (cov < (uBl > 0.5 ? 0.5 : 0.06)) discard; if (uBl > 0.5){ gl_FragColor = vec4((vCol.rgb * 0.9 + 0.2) * (1.0 - vPz.z * 0.5), 1.0); return; }
        float s = vCol.a * 40.0, mu = max(dot(n, -rd), 0.0); vec4 a = textureCube(uMp, ry(rx(n, s), uT * 0.021 + s)), b1 = textureCube(uMp, rx(ry(n, s * 1.7), -uT * 0.027)), g = textureCube(uMp, ry(rx(n * 1.0, s + 1.3 + uT * 0.013), -uT * 0.017));
        float f = a.b * 0.5 + b1.r * 0.3 + g.b * 0.32, v = max(a.a * b1.b, g.a * a.r); vec3 col = vCol.rgb, hot = mix(vec3(1.0, 0.985, 0.93), col, 0.18), c = mix(col * col * 0.62, col * 1.06, smoothstep(0.22, 0.52, f)); c = mix(c, hot, smoothstep(0.5, 0.86, f) * 0.72); c += hot * v * 0.36; c *= 0.72 + 0.32 * mu; c += col * pow(1.0 - mu, 3.0) * 0.55;
        gl_FragColor = vec4(mix(c, uFogC, vPz.z * 0.5), cov); }` });
  m.alphaToCoverage = true; W.sunMat = m;
  const stars = add(new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, n)); stars.geometry.setAttribute('aCol', new T.InstancedBufferAttribute(new Float32Array(L.sys.flatMap((o, i) => [...m3Rgb(o.s.col.length === 7 ? o.s.col : '#ffd9a8'), (i * 0.618) % 1])), 4));
  stars.frustumCulled = false; stars.layers.enable(1); W.stars = stars;
}
/* ---- the foliage: the leaves of an ash on every sprig (a stalk with its leaflets, drawn by the shader on a folded card), and
   flowers where the crown turns pink. They hang on the same wind as the branches, open when the branch arrives and fall when the tree dies ---- */
function m3Foliage(W, L, k){
  const { T, mat, add, common, nearPink, PINK } = k, r = mvRng(hashStr('foliage1')), all = [];
  const GREEN = [[0.05, 0.5, 0.36], [0.06, 0.42, 0.5], [0.1, 0.56, 0.3], [0.08, 0.34, 0.6], [0.04, 0.46, 0.42]], DEN = COARSE ? 0.68 : 1.2;
  const put = (o, at, tg, big) => {
    const pk = nearPink(at), fl = pk && r() < 0.5, d = v3.norm(v3.add(v3.mul(tg, 0.75), [(r() - 0.5) * 1.8, (r() - 0.42) * 1.4, (r() - 0.5) * 1.8]));
    // its frame: the stalk along d, the upper side turned to the sky
    const x = v3.norm(v3.cross(d, v3.norm([(r() - 0.5) * 1.1, 1, (r() - 0.5) * 1.1]))), z = v3.cross(x, d), m = W.mF || (W.mF = new T.Matrix4()), q = W.qF || (W.qF = new T.Quaternion());
    m.set(x[0], d[0], z[0], 0, x[1], d[1], z[1], 0, x[2], d[2], z[2], 0, 0, 0, 0, 1); q.setFromRotationMatrix(m);
    const to = v3.sub(o.p, at), ds = v3.len(to), li = 1.5 / (1 + Math.pow(ds / (o.R3 + 60), 2)), b = fl ? PINK[Math.floor(r() * PINK.length)] : v3.lerp(GREEN[Math.floor(r() * GREEN.length)], pk ? [0.55, 0.16, 0.6] : m3Rgb(o.s.col.length === 7 ? o.s.col : '#ffd9a8'), pk ? 0.5 : 0.14);
    if (!W.clear(at, 1.2)) return; // never over the planets
    all.push([fl ? 0 : 1, [...at], [q.x, q.y, q.z, q.w], [b[0], b[1], b[2], fl ? 1 : 0], [o.g, r() * 6.28, (fl ? 12 + r() * 8 : 22 + r() * 17) * big], [to[0] / ds, to[1] / ds, to[2] / ds, li]]);
  };
  const along = (o, c, n, a, b, big) => { for (let i = 0; i < n; i++){ const t = a + (b - a) * (i + r() * 0.9) / n, p = bez(c.p0, c.p1, c.p2, c.p3, t), q = bez(c.p0, c.p1, c.p2, c.p3, Math.min(1, t + 0.04)); put(o, p, v3.norm(v3.sub(q, p)), big); } };
  for (const o of L.sys){ if (!o.twig) continue;
    along(o, o.twig, Math.round((o.fixed ? 40 : 12) * DEN), 0.28, 0.97, o.fixed ? 1.2 : 0.9);
    for (const c of o.sprigs || []){ const l = v3.len(v3.sub(c.p3, c.p0)); along(o, c, Math.round((3 + l / 17) * DEN), 0.15, 1, 1); for (let i = 0; i < (COARSE ? 2 : 3); i++) put(o, c.p3, v3.norm(v3.sub(c.p3, c.p2)), 1.15); } }
  all.sort((a, b) => a[0] - b[0]); const n = all.length, g = new T.InstancedBufferGeometry(); g.instanceCount = n; W.nFlower = all.filter(a => !a[0]).length;
  g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0.12, 0, 0, 0, 0.5, 0, 0.12, -0.5, 1, 0.08, 0, 1, -0.06, 0.5, 1, 0.08], 3)); g.setIndex([0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4]);
  const at = (name, a, k2) => g.setAttribute(name, new T.InstancedBufferAttribute(new Float32Array(all.flatMap(q => q[a])), k2)); at('aP', 1, 3); at('aQ', 2, 4); at('aC', 3, 4); at('aG', 4, 3); at('aS', 5, 4);
  const m = mat({ uniforms: common, side: T.DoubleSide, extensions: { derivatives: true }, vertexShader: `${M3_SW}${M3_FOG} uniform float uGrow; uniform float uDead; uniform vec4 uFo; uniform float uFoK; attribute vec3 aP; attribute vec4 aQ; attribute vec4 aC; attribute vec3 aG; attribute vec4 aS;
    varying vec2 vU; varying vec4 vC; varying vec3 vN; varying vec3 vV; varying vec4 vS; varying float vD; varying float vF; varying float vK; varying float vNr;
    vec3 tq(vec3 v){ return v + 2.0 * cross(aQ.xyz, cross(aQ.xyz, v) + aQ.w * v); }
    void main(){ float f1 = fract(aG.y * 3.7), dd = smoothstep(aG.x - 0.14, aG.x + 0.22, uDead * 1.3 - 0.1 - f1 * 0.08), fa = max(0.0, dd - 0.25) / 0.75;
      float s = aG.z * smoothstep(aG.x - 0.05, aG.x + 0.07 + f1 * 0.05, uGrow) * (1.0 - smoothstep(0.6, 1.0, dd));
      vec3 rp = aP + sway(aP), ax = uFo.xyz - cameraPosition; float tt = clamp(dot(rp - cameraPosition, ax) / max(dot(ax, ax), 1.0), 0.0, 1.0), ray = length(rp - cameraPosition - ax * tt);
      s *= 1.0 - uFoK * (1.0 - smoothstep(uFo.w * (0.35 + 0.85 * tt), uFo.w * (0.6 + 1.1 * tt), ray)); vNr = smoothstep(30.0, 95.0, distance(rp, cameraPosition));
      float w = (sin(uT * (0.8 + f1) + aG.y * 9.0) * 0.2 + sin(uT * 2.3 + aG.y * 5.0) * 0.06) * uSw + fa * (5.0 + f1 * 6.0), cw = cos(w), sw = sin(w);
      vec3 l = position, nl = normalize(vec3(-position.x * 0.9, 0.12, 1.0)); l.xz = mat2(cw, sw, -sw, cw) * l.xz; nl.xz = mat2(cw, sw, -sw, cw) * nl.xz;
      vec3 p = rp + tq(l) * s + fa * vec3(sin(aG.y * 9.0 + fa * 5.0) * 150.0, -(400.0 + 900.0 * fract(aG.y * 1.9)) * fa, cos(aG.y * 7.0 + fa * 4.0) * 150.0);
      vec4 mv = viewMatrix * vec4(p, 1.0); vU = vec2(position.x * 2.0, position.y); vC = aC; vN = tq(nl); vV = cameraPosition - p; vS = aS; vD = dd; vK = f1; float fd = length(mv.xyz); vF = 1.0 - exp(-fd * fd * uFog); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${M3_FOG} uniform float uT; uniform float uBl; varying vec2 vU; varying vec4 vC; varying vec3 vN; varying vec3 vV; varying vec4 vS; varying float vD; varying float vF; varying float vK; varying float vNr; uniform float uFoK;
    // one leaflet from o along d: positive inside, and how near its middle vein
    vec3 lf(vec2 p, vec2 o, vec2 d, float l){ vec2 q = p - o; float a = dot(q, d) / l, b = abs(q.x * d.y - q.y * d.x) / l; return vec3(min(a * (1.04 - a) * (1.25 - a * 0.5) * 0.86 - b, a), b, a); }
    void main(){ vec2 p = vec2(abs(vU.x) * 0.5, vU.y); float px = fwidth(vU.y) + fwidth(vU.x) * 0.5; vec3 base = vC.rgb, c, glow; float m, vein = 0.0, rib = 0.0;
      if (vC.a > 0.5){ vec2 q = vec2(vU.x * 0.5, vU.y - 0.5); float r = length(q), an = atan(q.y, q.x), pe = 0.5 + 0.5 * cos(an * 5.0); m = 0.22 + 0.27 * pow(pe, 0.6) - r; base = mix(base, vec3(1.0, 0.93, 0.98), smoothstep(0.1, 0.46, r) * 0.45) * (0.72 + 0.28 * pe); base = mix(vec3(1.0, 0.86, 0.45), base, smoothstep(0.05, 0.1, r)); }
      else { vec3 A = lf(p, vec2(0.0, 0.66), vec2(0.0, 1.0), 0.34), b; float st = min(0.014 - p.x, 0.8 - p.y);
        b = lf(p, vec2(0.0, 0.6), vec2(0.72, 0.69), 0.4); if (b.x > A.x) A = b; b = lf(p, vec2(0.0, 0.38), vec2(0.82, 0.57), 0.48); if (b.x > A.x) A = b; b = lf(p, vec2(0.0, 0.17), vec2(0.88, 0.47), 0.44); if (b.x > A.x) A = b;
        m = max(A.x * 0.42, st); vein = exp(-A.y * 42.0); rib = (1.0 - smoothstep(0.02, 0.06, px)) * smoothstep(0.3, 0.48, abs(fract(A.z * 7.0 - A.y * 8.0) - 0.5)); base *= (0.7 + 0.45 * A.z) * (1.0 + 0.9 * A.y) * (1.0 - 0.16 * rib); }
      // too small to see the leaflets: a soft oval of the same weight
      vec2 e = vec2(vU.x, (vU.y - 0.52) * 2.0); m = mix(m, (0.62 - dot(e, e)) * 0.3, smoothstep(0.07, 0.2, px));
      float a = clamp(m / max(px * 0.7, 0.002) + 0.5, 0.0, 1.0) * vNr; if (a < (uBl > 0.5 ? 0.5 : 0.06)) discard;
      vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.0) n = -n;
      float ds = dot(n, vS.xyz), dm = dot(n, vec3(0.62, 0.55, 0.56));
      // lit by its own star and by the moon; with the light behind, the leaf glows through
      vec3 li = mix(vec3(0.1, 0.26, 0.22), vec3(0.34, 0.42, 0.66), n.y * 0.5 + 0.5) + vec3(0.9, 0.96, 1.0) * max(dm, 0.0) * 0.75 + vec3(1.0, 0.97, 0.9) * max(ds, 0.0) * vS.w;
      vec3 tr = vec3(0.75, 1.15, 0.7) * (max(-ds, 0.0) * vS.w + max(-dm, 0.0) * 0.5);
      c = base * (li * (0.85 + 0.3 * vK) + tr * 0.9) * (1.0 + vein * 0.7);
      glow = base * (vC.a > 0.5 ? 0.2 : 0.1 + 0.28 * vein) * (0.75 + 0.25 * sin(uT * (0.5 + vK) + vK * 30.0));
      c += glow; vec3 dry = mix(vec3(0.5, 0.24, 0.09), vec3(0.3, 0.2, 0.14), vK) * li; float k = smoothstep(0.0, 0.3, vD); c = mix(c, dry, k); glow *= 1.0 - k; c *= 1.0 - 0.6 * uFoK; glow *= 1.0 - 0.7 * uFoK;
      if (uBl > 0.5){ gl_FragColor = vec4(glow * 0.9 * (1.0 - vF), 1.0); return; }
      gl_FragColor = vec4(mix(c, uFogC, vF * 0.8), a); }` });
  m.alphaToCoverage = true;
  const o = add(new T.Mesh(g, m)); o.frustumCulled = false; o.renderOrder = 1; o.layers.enable(1); W.foliage = o; W.nLeaf = n;
}
/* ---- the glow: what shines (sap, stars, flowers, motes) drawn small on its own, spread wide and laid softly over the picture ---- */
const M3_FS = `varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
function m3GlowMake(){
  const T = M3.T, R = M3.R, g = R.getContext(), hf = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')), geo = new T.BufferGeometry(), sc = new T.Scene(), cam = new T.Camera();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const u = { uTex: { value: null }, uLow: { value: null }, uPx: { value: new T.Vector2() }, uK: { value: 1 } }, mk = (f, o) => new T.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: M3_FS, fragmentShader: f, depthTest: false, depthWrite: false }, o));
  const down = mk(`uniform sampler2D uTex; uniform vec2 uPx; varying vec2 vUv; void main(){ vec3 c = min(texture2D(uTex, vUv).rgb, 6.0) * 4.0; c += min(texture2D(uTex, vUv - uPx).rgb, 6.0) + min(texture2D(uTex, vUv + uPx).rgb, 6.0) + min(texture2D(uTex, vUv + vec2(uPx.x, -uPx.y)).rgb, 6.0) + min(texture2D(uTex, vUv - vec2(uPx.x, -uPx.y)).rgb, 6.0); gl_FragColor = vec4(c / 8.0, 1.0); }`);
  const up = mk(`uniform sampler2D uTex; uniform sampler2D uLow; uniform vec2 uPx; uniform float uK; varying vec2 vUv; void main(){ vec2 h = uPx * 0.5; vec3 c = texture2D(uLow, vUv + vec2(-uPx.x, 0.0)).rgb + texture2D(uLow, vUv + vec2(uPx.x, 0.0)).rgb + texture2D(uLow, vUv + vec2(0.0, uPx.y)).rgb + texture2D(uLow, vUv - vec2(0.0, uPx.y)).rgb
    + 2.0 * (texture2D(uLow, vUv + vec2(-h.x, h.y)).rgb + texture2D(uLow, vUv + h).rgb + texture2D(uLow, vUv + vec2(h.x, -h.y)).rgb + texture2D(uLow, vUv - h).rgb); gl_FragColor = vec4(texture2D(uTex, vUv).rgb + c / 12.0 * uK, 1.0); }`);
  const out = mk(`${M3_GRAIN} uniform sampler2D uTex; uniform float uK; varying vec2 vUv; void main(){ vec3 c = texture2D(uTex, vUv).rgb * uK; gl_FragColor = vec4(1.0 - exp(-c) + m3g(0.3), 1.0); }`, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor, blendEquation: T.AddEquation });
  const q = new T.Mesh(geo, out); q.frustumCulled = false; sc.add(q);
  return { T, u, down, up, out, q, sc, cam, geo, hf, sz: '', A: [], B: [], k: 1 };
}
function m3GlowSize(G){
  const s = M3.sz, w = Math.max(8, Math.round(s[0] * 0.5)), h = Math.max(8, Math.round(s[1] * 0.5)), key = w + 'x' + h; if (G.sz === key) return;
  m3GlowDrop(G); G.sz = key; const T = G.T, rt = (i, d) => new T.WebGLRenderTarget(Math.max(2, w >> i), Math.max(2, h >> i), { type: G.hf ? T.HalfFloatType : T.UnsignedByteType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, depthBuffer: !!d });
  for (let i = 0; i < 6; i++){ G.A.push(rt(i, i === 0)); G.B.push(i < 5 ? rt(i) : null); }
}
function m3GlowDrop(G){ for (const t of [...G.A, ...G.B]) t && t.dispose(); G.A = []; G.B = []; G.sz = ''; }
function m3GlowFree(){ const G = M3.G; M3.G = null; if (!G || G === 'no') return; try { m3GlowDrop(G); G.geo.dispose(); G.down.dispose(); G.up.dispose(); G.out.dispose(); } catch {} }
// the scene as it was before the glow was drawn
function m3GlowBack(){ const W = M3.W; W.u.uBl.value = 0; M3.cam.layers.set(0); W.tree.geometry.setDrawRange(0, Infinity); if (W.foliage) W.foliage.geometry.instanceCount = W.nLeaf; }
function m3Glow(){
  if (M3.G === 'no' || (COARSE && M3.lite) || M3.slow > 1) return;
  const R = M3.R, W = M3.W, cam = M3.cam;
  try {
    const G = M3.G || (M3.G = m3GlowMake()), u = G.u; m3GlowSize(G);
    const pass = (m, tex, low, to, k) => { G.q.material = m; u.uTex.value = tex && tex.texture; u.uLow.value = low && low.texture; const s = low || tex; u.uPx.value.set(1 / s.width, 1 / s.height); u.uK.value = k; R.setRenderTarget(to); R.render(G.sc, G.cam); };
    const tg = W.tree.geometry, fg = W.foliage && W.foliage.geometry;
    W.u.uBl.value = 1; cam.layers.set(1); tg.setDrawRange(0, W.nTrunk); if (fg) fg.instanceCount = W.nFlower;
    R.setClearColor(0, 1); R.setRenderTarget(G.A[0]); R.render(M3.scene, cam); m3GlowBack(); R.setClearColor(0x030308, 1);
    for (let i = 1; i < 6; i++) pass(G.down, G.A[i - 1], null, G.A[i], 1);
    let low = G.A[5]; for (let i = 4; i >= 0; i--){ pass(G.up, G.A[i], low, G.B[i], [0.8, 0.85, 0.9, 0.95, 1][i]); low = G.B[i]; }
    const ac = R.autoClear; R.autoClear = false; pass(G.out, G.B[0], null, null, 0.3); R.autoClear = ac;
  } catch (e){ console.error(e); m3GlowFree(); M3.G = 'no'; m3GlowBack(); R.setRenderTarget(null); R.autoClear = true; R.setClearColor(0x030308, 1); BB('3d-bagliore-no', String(e && e.message || e).slice(0, 90)); }
}
function m3Dispose(){
  const W = M3.W; if (!W) return;
  for (const o of W.objs){ M3.scene.remove(o); o.geometry && o.geometry.dispose(); }
  for (const m of W.mats) m.dispose();
  if (W.skyTex) W.skyTex.dispose(); if (W.plTex) W.plTex.dispose(); if (W.relief) W.relief.dispose();
  M3.W = null; M3.key = '';
}
function m3Ensure(){
  const T = M3.T; if (!T) return false;
  try {
    if (M3.lost) m3Release();
    if (!M3.R){
      const cv = document.createElement('canvas'); cv.id = 'mv3C'; cv.setAttribute('aria-label', 'Multiverso in 3D'); mvC.insertAdjacentElement('beforebegin', cv);
      const R = new T.WebGLRenderer({ canvas: cv, antialias: dprNow < 1.8 || !(COARSE && M3.lite), alpha: false, powerPreference: COARSE ? 'default' : 'high-performance' });
      R.setClearColor(0x030308, 1);
      try { const g = R.getContext(), dbg = g.getExtension('WEBGL_debug_renderer_info'); BB('gl-creato', { tex: g.getParameter(g.MAX_TEXTURE_SIZE), gpu: dbg ? g.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '?', gl2: R.capabilities.isWebGL2, aa: g.getContextAttributes().antialias }); } catch (e) { BB('gl-creato', '?'); } M3.R = R; M3.cv = cv; M3.scene = new T.Scene(); M3.cam = new T.PerspectiveCamera(55, 1, 1, 20000); M3.cam.rotation.order = 'YXZ'; M3.sz = null; M3.lost = false;
      // the graphics card took the drawing back (memory, another app): leave cleanly, it will be rebuilt next time
      // the graphics card took the drawing back (memory, the app in the background, the Mondo 616 over it): it is built again where you were
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (cv !== M3.cv) return; BB('gl-perso'); M3.lost = true; if (MV.on && MV.d3){ if (MV.anim || M3.morph) mvFail(new Error('webgl context lost')); else mvKick(); } });
      m3Input(cv);
    }
    BB('scena-inizio'); m3Build(); m3Size(); try { BB('scena-pronta', { px: M3.cv.width + 'x' + M3.cv.height, dpr: M3.sz && M3.sz[2], lite: M3.lite, ogg: M3.W.objs.length }); } catch (e) {}
    return true;
  } catch (e){ console.error(e); M3.broken = true; try { m3Release(); } catch {} return false; }
}
// give everything back: scene, textures, the graphics context and its canvas (phones do it each time they leave)
function m3Release(){
  try { if (M3.W) m3Dispose(); } catch {}
  m3GlowFree();
  // forgotten first, so the "context lost" of the old canvas is not taken for a new loss
  const R = M3.R, cv = M3.cv;
  M3.R = null; M3.cv = null; M3.scene = null; M3.sz = null; M3.lastF = 0;
  if (R){ try { R.dispose(); R.forceContextLoss(); } catch {} }
  if (cv){ cv.remove(); }
}
// the Mondo 616 is over it: on a phone the tree keeps its things but not its big picture, until you are back (m3Size gives it back)
function m3Nap(){ if (!COARSE || !M3.R || M3.lost) return; m3GlowFree(); try { M3.R.setSize(2, 2, false); } catch {} M3.sz = null; }
// the multiverse in 3D built again after the graphics card took it back, with the camera where it was
function m3Revive(now){
  M3.revs = (M3.revs || []).filter(t => now - t < 20000);
  if (M3.revs.length >= 2) throw new Error('webgl context lost'); // it keeps being taken back: back to the map, the 3D comes again next time
  M3.revs.push(now); BB('3d-rifatto');
  const oc = M3.cam, pos = oc && oc.position.clone(), q = oc && oc.quaternion.clone();
  if (!m3Ensure()) throw new Error('webgl context lost');
  if (pos){ M3.cam.position.copy(pos); M3.cam.quaternion.copy(q); M3.cam.updateMatrixWorld(); }
  M3.cv.classList.add('on'); m3Mark();
}
function m3DropGround(){ const W = M3.W; if (W && W.plTex){ W.plTex.dispose(); W.plTex = null; W.plU.uMap.value = null; W.plane.visible = false; } }
function m3Size(){
  const W = stageRect.width, H = stageRect.height, d = Math.min(dprNow, COARSE ? (M3.up === 1 ? 2 : M3_Q[M3.lite]) : 2) * (M3.slow > 1 ? 0.6 : M3.slow ? 0.8 : 1);
  if (M3.sz && M3.sz[0] === W && M3.sz[1] === H && M3.sz[2] === d) return;
  M3.sz = [W, H, d]; M3.R.setPixelRatio(d); M3.R.setSize(W, H, false); M3.cv.style.width = W + 'px'; M3.cv.style.height = H + 'px';
  M3.cam.aspect = W / Math.max(1, H); M3.cam.updateProjectionMatrix(); if (M3.W) M3.W.u.uPx.value = COARSE ? d / 1.25 : 1;
}

/* ---- where things are right now ---- */
function m3Time(now){ return reduced() ? 0 : (now - M3.t0) / 1000; }
function m3Pos(o, t){ const sw = reduced() ? 0 : 1, d = m3Sway(o.p[0], o.p[1], o.p[2], t, sw); return [o.p[0] + d[0], o.p[1] + d[1], o.p[2] + d[2]]; }
function m3Planet(p, c, t){
  const P = p.P, th = P.ph + P.w * t, rr = p.orb * (1 - P.e * P.e) / (1 + P.e * Math.cos(th - P.om));
  return [c[0] + (p.e1[0] * Math.cos(th) + p.e2[0] * Math.sin(th)) * rr, c[1] + (p.e1[1] * Math.cos(th) + p.e2[1] * Math.sin(th)) * rr, c[2] + (p.e1[2] * Math.cos(th) + p.e2[2] * Math.sin(th)) * rr];
}
function m3Moon(q, pp, t){ const m = q.m, a = m.ph + m.w * t, p = q.p; return [pp[0] + (p.e1[0] * Math.cos(a) + p.e2[0] * Math.sin(a)) * q.d, pp[1] + (p.e1[1] * Math.cos(a) + p.e2[1] * Math.sin(a)) * q.d + Math.sin(a * 2) * q.d * 0.2, pp[2] + (p.e1[2] * Math.cos(a) + p.e2[2] * Math.sin(a)) * q.d]; }
// the nearest thing to a point: the step of every move and of the zoom is a share of it, so you slow down near what you look at
function m3Near(p){
  const W = M3.W; if (!W) return 100;
  let d = Math.max(Math.hypot(p[0], p[2]) - 30, p[1] > W.L.H + 60 ? p[1] - W.L.H - 60 : p[1] < -220 ? -220 - p[1] : 0);
  for (const o of W.L.sys){ const c = o.c || o.p; d = Math.min(d, Math.max(v3.len(v3.sub(p, c)) - o.R3 * 0.7, (o.rs3 || 4) * 0.6)); }
  return Math.max(3, d);
}

/* ---- camera: free flight, or riding along with the system you picked ---- */
const M3_FOV = 55;
function m3Home(){
  const W0 = stageRect.width, H0 = stageRect.height, asp = W0 / Math.max(1, H0), vt = Math.tan(M3_FOV * Math.PI / 360), ht = vt * asp;
  const D = Math.max(1250 / vt, (COARSE && M3.lite ? 1560 : 1360) / ht), tgt = [0, M3_H * 0.43, 0], yaw = 0.35, pos = [tgt[0] + Math.sin(yaw) * D, tgt[1] + D * 0.16, tgt[2] + Math.cos(yaw) * D];
  return m3Pose(pos, tgt);
}
function m3Pose(pos, tgt){ const d = v3.norm(v3.sub(tgt, pos)); return { pos, yaw: Math.atan2(-d[0], -d[2]), pitch: Math.asin(clamp(d[1], -1, 1)) }; }
function m3Apply(pose){ const c = M3.cam; c.position.set(pose.pos[0], pose.pos[1], pose.pos[2]); if (pose.look){ c.up.set(pose.up[0], pose.up[1], pose.up[2]); c.lookAt(pose.look[0], pose.look[1], pose.look[2]); c.up.set(0, 1, 0); } else if (pose.q) c.quaternion.copy(pose.q); else c.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ'); c.updateMatrixWorld(); }
function m3Quat(pose){ const T = M3.T; if (pose.q) return pose.q.clone(); return new T.Quaternion().setFromEuler(new T.Euler(pose.pitch, pose.yaw, 0, 'YXZ')); }
// fly smoothly to a pose (or into an orbit around a system), pulling back a little on long trips
function m3FlyTo(pose, ms, then){
  const c = M3.cam, T = M3.T;
  M3.ctl.fly = { t0: performance.now(), ms: reduced() ? 1 : ms, a: [c.position.x, c.position.y, c.position.z], qa: c.quaternion.clone(), b: pose, qb: m3Quat(pose), then };
}
function m3StepFly(now){
  const F = M3.ctl.fly; if (!F) return false;
  const k = clamp((now - F.t0) / F.ms, 0, 1), e = ease.io3(k), b = typeof F.b === 'function' ? F.b() : F.b;
  const dist = v3.len(v3.sub(b.pos, F.a)), lift = Math.sin(Math.PI * e) * Math.min(dist * 0.18, 600);
  const pos = v3.lerp(F.a, b.pos, e), back = v3.norm(v3.sub(F.a, b.pos));
  M3.cam.position.set(pos[0] + back[0] * lift, pos[1] + back[1] * lift + lift * 0.3, pos[2] + back[2] * lift);
  M3.cam.quaternion.copy(F.qa).slerp(typeof F.b === 'function' ? m3Quat(b) : F.qb, e); M3.cam.updateMatrixWorld();
  if (k >= 1){ M3.ctl.fly = null; m3SyncAngles(); F.then && F.then(); }
  return true;
}
function m3SyncAngles(){ const e = new M3.T.Euler().setFromQuaternion(M3.cam.quaternion, 'YXZ'); M3.ctl.yaw = e.y; M3.ctl.pitch = e.x; M3.ctl.yaw0 = e.y; M3.ctl.bank = 0; }
function m3OrbitPose(o, t, R, yaw, pitch){ const c = m3Pos(o, t); const pos = [c[0] + Math.sin(yaw) * Math.cos(pitch) * R, c[1] + Math.sin(pitch) * R, c[2] + Math.cos(yaw) * Math.cos(pitch) * R]; return m3Pose(pos, c); }
function m3Focus(s){
  const W = M3.W; if (!W) return; const o = W.L.byKey.get(s.key); if (!o) return;
  const t = m3Time(performance.now()), c = m3Pos(o, t), cp = M3.cam.position, dir = v3.norm(v3.sub([cp.x, cp.y, cp.z], c));
  const ctl = M3.ctl, R = Math.max(o.R3 * 2, o.rs3 * 8), yaw = Math.atan2(dir[0], dir[2]), pitch = clamp(Math.asin(clamp(dir[1], -1, 1)), -0.5, 0.9);
  ctl.orbit = null; ctl.vel = [0, 0, 0];
  m3FlyTo(() => m3OrbitPose(o, m3Time(performance.now()), R, yaw, Math.max(pitch, 0.25)), 1500, () => { ctl.orbit = o; ctl.oR = R; ctl.oYaw = yaw; ctl.oPitch = Math.max(pitch, 0.25); });
}
function m3Controls(now, dt){
  const ctl = M3.ctl, c = M3.cam, T = M3.T;
  if (m3StepFly(now)) return;
  // the panel was closed: back to free flight from where you are
  if (ctl.orbit && MV.sel !== ctl.orbit.s){ ctl.orbit = null; m3SyncAngles(); }
  const p = [c.position.x, c.position.y, c.position.z], near = m3Near(p), sp = clamp(near * 1.2, 45, 2600) * (ctl.keys.has('shift') ? 3 : 1);
  // keys: fly
  let mx = 0, my = 0, mz = 0;
  if (ctl.keys.has('w')) mz -= 1; if (ctl.keys.has('s')) mz += 1; if (ctl.keys.has('a')) mx -= 1; if (ctl.keys.has('d')) mx += 1; if (ctl.keys.has('e')) my += 1; if (ctl.keys.has('q')) my -= 1;
  if (ctl.stick){ mx += ctl.stick[0]; mz -= ctl.stick[1]; }
  if ((mx || my || mz) && ctl.orbit){ ctl.orbit = null; m3SyncAngles(); }
  if (ctl.orbit){
    const o = ctl.orbit, t = m3Time(now);
    ctl.oYaw += ctl.look[0]; ctl.oPitch = clamp(ctl.oPitch + ctl.look[1], -1.45, 1.45); ctl.look = [ctl.look[0] * 0.8, ctl.look[1] * 0.8];
    if (ctl.zoom){ ctl.oR = clamp(ctl.oR * Math.exp(ctl.zoom * 0.9), o.rs3 * 2.2, o.R3 * 12); ctl.zoom *= 0.8; if (Math.abs(ctl.zoom) < 1e-4) ctl.zoom = 0; }
    m3Apply(m3OrbitPose(o, t, ctl.oR, ctl.oYaw, ctl.oPitch));
    return;
  }
  ctl.yaw += ctl.look[0]; ctl.pitch = clamp(ctl.pitch + ctl.look[1], -1.5, 1.5); ctl.look = [ctl.look[0] * 0.8, ctl.look[1] * 0.8];
  // the ship leans into its turns and its side-slips
  const yr = dt > 0 ? (ctl.yaw - (ctl.yaw0 == null ? ctl.yaw : ctl.yaw0)) / dt : 0; ctl.yaw0 = ctl.yaw;
  ctl.bank = (ctl.bank || 0) + (clamp(yr * 0.22 - mx * 0.16, -0.5, 0.5) - (ctl.bank || 0)) * (1 - Math.exp(-dt * 4));
  c.rotation.set(ctl.pitch, ctl.yaw, reduced() ? 0 : ctl.bank, 'YXZ'); c.updateMatrixWorld();
  const fw = new T.Vector3(0, 0, -1).applyQuaternion(c.quaternion), rt = new T.Vector3(1, 0, 0).applyQuaternion(c.quaternion);
  const acc = [(rt.x * mx - fw.x * mz) * sp + (my ? 0 : 0), (rt.y * mx - fw.y * mz) * sp + my * sp, (rt.z * mx - fw.z * mz) * sp];
  const v = ctl.vel, k = 1 - Math.exp(-dt * 3.2);
  v[0] += (acc[0] - v[0]) * k; v[1] += (acc[1] - v[1]) * k; v[2] += (acc[2] - v[2]) * k;
  // the wheel and the pinch push along the ray under the finger
  if (ctl.push){ const q = ctl.push, step = q.amt * clamp(near, 6, 3000); v[0] += q.dir[0] * step * 6; v[1] += q.dir[1] * step * 6; v[2] += q.dir[2] * step * 6; ctl.push = null; }
  if (ctl.pan){ const q = ctl.pan, up = new T.Vector3(0, 1, 0).applyQuaternion(c.quaternion), s = clamp(near, 6, 3000) * 0.0028; c.position.addScaledVector(rt, -q[0] * s).addScaledVector(up, q[1] * s); ctl.pan = null; }
  c.position.x += v[0] * dt; c.position.y += v[1] * dt; c.position.z += v[2] * dt;
  if (!(mx || my || mz)){ const dmp = Math.exp(-dt * 1.5); v[0] *= dmp; v[1] *= dmp; v[2] *= dmp; }
  // never too far out
  const L = v3.len([c.position.x, c.position.y - M3_H / 2, c.position.z]); if (L > 7000){ const s2 = 7000 / L; c.position.set(c.position.x * s2, (c.position.y - M3_H / 2) * s2 + M3_H / 2, c.position.z * s2); }
  c.updateMatrixWorld();
}
function m3Ray(px, py){
  const T = M3.T, v = new T.Vector3((px / stageRect.width) * 2 - 1, -(py / stageRect.height) * 2 + 1, 0.5).unproject(M3.cam);
  const c = M3.cam.position; return v3.norm([v.x - c.x, v.y - c.y, v.z - c.z]);
}
function m3Input(cv){
  const ctl = M3.ctl;
  const pt = e => { const r = stageRect; return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  let down = null, lastTap = 0;
  cv.addEventListener('pointerdown', e => {
    if (!MV.on || !MV.d3) return;
    stageRect = stage.getBoundingClientRect();
    try { cv.setPointerCapture(e.pointerId); } catch {}
    const p = pt(e); ctl.ptrs.set(e.pointerId, p);
    if (ctl.ptrs.size === 1){ down = { x: p.x, y: p.y, t: performance.now(), btn: e.button, moved: false, shift: e.shiftKey }; ctl.look = [0, 0]; }
    if (ctl.ptrs.size === 2){ const [a, b] = [...ctl.ptrs.values()]; ctl.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), m: [(a.x + b.x) / 2, (a.y + b.y) / 2] }; if (down) down.moved = true; }
    cv.classList.add('drag'); e.preventDefault();
  });
  cv.addEventListener('pointermove', e => {
    if (!MV.on || !MV.d3) return;
    const p = pt(e);
    if (!ctl.ptrs.has(e.pointerId)){ if (e.pointerType === 'mouse'){ M3.mouse = p; m3Hover(p); } return; }
    const q = ctl.ptrs.get(e.pointerId), dx = p.x - q.x, dy = p.y - q.y; ctl.ptrs.set(e.pointerId, p);
    if (MV.anim || ctl.fly) return;
    if (ctl.ptrs.size === 2 && ctl.pinch){
      const [a, b] = [...ctl.ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), m = [(a.x + b.x) / 2, (a.y + b.y) / 2], k = Math.log(d / Math.max(1, ctl.pinch.d));
      if (ctl.orbit) ctl.zoom = (ctl.zoom || 0) - k * 1.4; else ctl.push = { dir: m3Ray(m[0], m[1]), amt: k * 1.6 };
      if (!ctl.orbit) ctl.pan = [m[0] - ctl.pinch.m[0], m[1] - ctl.pinch.m[1]];
      ctl.pinch = { d, m }; return;
    }
    if (down && Math.hypot(p.x - down.x, p.y - down.y) > 6) down.moved = true;
    if (down && (down.btn === 2 || down.shift)){ ctl.pan = [dx, dy]; return; }
    const s = ctl.orbit ? 0.0062 : 0.0042;
    ctl.look = [-dx * s, ctl.orbit ? dy * s : -dy * s];
    if (ctl.orbit){ ctl.oYaw += ctl.look[0]; ctl.oPitch = clamp(ctl.oPitch + ctl.look[1], -1.45, 1.45); }
    else { ctl.yaw += ctl.look[0]; ctl.pitch = clamp(ctl.pitch + ctl.look[1], -1.5, 1.5); }
    ctl.look = [ctl.look[0] * 0.15, ctl.look[1] * 0.15];
  });
  const up = e => {
    if (!ctl.ptrs.has(e.pointerId)) return;
    ctl.ptrs.delete(e.pointerId); if (ctl.ptrs.size < 2) ctl.pinch = null;
    if (ctl.ptrs.size) return;
    cv.classList.remove('drag');
    const d = down; down = null;
    if (!d || d.moved || performance.now() - d.t > 450 || MV.anim) return;
    const p = pt(e), now = performance.now();
    m3Tap(p, now - lastTap < 320); lastTap = now;
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerleave', () => { M3.mouse = null; MV.hover = null; stage.classList.remove('oncard'); });
  cv.addEventListener('wheel', e => {
    if (!MV.on || !MV.d3) return;
    e.preventDefault(); e.stopPropagation();
    if (MV.anim || ctl.fly) return;
    stageRect = stage.getBoundingClientRect();
    const p = pt(e), dy = clamp(e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY, -300, 300);
    if (ctl.orbit) ctl.zoom = (ctl.zoom || 0) + dy * 0.0011;
    else ctl.push = { dir: m3Ray(p.x, p.y), amt: (ctl.push ? ctl.push.amt : 0) - dy * 0.0016 };
  }, { passive: false });
  if (M3.winBound) return;
  M3.winBound = true;
  const keyOf = e => ({ w: 'w', arrowup: 'w', s: 's', arrowdown: 's', a: 'a', arrowleft: 'a', d: 'd', arrowright: 'd', q: 'q', e: 'e', pagedown: 'q', pageup: 'e', shift: 'shift' })[(e.key || '').toLowerCase()];
  window.addEventListener('keydown', e => {
    if (!MV.on || !MV.d3) return;
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable) || !$('#cardWrap').hidden || e.metaKey || e.ctrlKey) return;
    const k = keyOf(e);
    if (k){ ctl.keys.add(k); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (e.key === '+' || e.key === '='){ ctl.push = { dir: m3Ray(stageRect.width / 2, stageRect.height / 2), amt: 0.35 }; e.stopImmediatePropagation(); }
    else if (e.key === '-'){ ctl.push = { dir: m3Ray(stageRect.width / 2, stageRect.height / 2), amt: -0.35 }; e.stopImmediatePropagation(); }
    else if (e.key === '0' || e.key === 'Home'){ m3GoHome(); e.stopImmediatePropagation(); }
  }, true);
  window.addEventListener('keyup', e => { const k = keyOf(e); if (k) ctl.keys.delete(k); if (e.key === 'Shift') ctl.keys.delete('shift'); }, true);
  window.addEventListener('blur', () => ctl.keys.clear());
}
function m3GoHome(){ MV.sel = null; $('#mvP').hidden = true; M3.ctl.orbit = null; m3FlyTo(m3Home(), 1800); }

/* ---- touching things in 3D: everything is picked on screen, the front-most wins ---- */
function m3Project(p){ const v = new M3.T.Vector3(p[0], p[1], p[2]).applyMatrix4(M3.cam.matrixWorldInverse); if (v.z > -1) return null; const z = -v.z; v.applyMatrix4(M3.cam.projectionMatrix); return { x: (v.x + 1) / 2 * stageRect.width, y: (1 - v.y) / 2 * stageRect.height, z, f: stageRect.height / 2 / Math.tan(M3_FOV * Math.PI / 360) }; }
function m3Hit(p){
  const W = M3.W; if (!W || !W.cur) return null;
  let best = null, bz = Infinity;
  for (const o of W.L.sys){
    const c = W.cur.get(o); if (!c) continue;
    const q = m3Project(c); if (!q) continue;
    const r = Math.max(o.rs3 * q.f / q.z * 1.3, 14), d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d < r && q.z < bz){ bz = q.z; best = { o, s: o.s }; }
    if (o.R3 * q.f / q.z < 30) continue;
    for (const pl of o.pl){
      const pp = W.curP[pl.i]; if (!pp) continue; const qq = m3Project(pp); if (!qq) continue;
      const rr = Math.max(pl.r3 * qq.f / qq.z * 1.4, 10), dd = Math.hypot(qq.x - p.x, qq.y - p.y);
      if (dd < rr && qq.z < bz){ bz = qq.z; best = { o, s: o.s, P: pl.P, pi: pl.P.pis[pl.P.pis.length - 1] }; }
      for (const q2 of pl.moons){ const mp = W.curM[q2.i]; if (!mp) continue; const qm = m3Project(mp); if (!qm) continue; const dm = Math.hypot(qm.x - p.x, qm.y - p.y); if (dm < Math.max(q2.r3 * qm.f / qm.z * 1.6, 8) && qm.z < bz){ bz = qm.z; best = { o, s: o.s, P: pl.P, pi: q2.m.pi, moon: q2 }; } }
    }
  }
  return best;
}
const M3_TAP = []; // taps another part takes for itself
function m3Tap(p, dbl){
  for (const f of M3_TAP) if (f(p, dbl)) return;
  const h = m3Hit(p);
  if (!h){ if (MV.sel){ MV.sel = null; $('#mvP').hidden = true; } return; }
  if (h.P && !dbl){ openTitle(h.pi, true); return; }
  mvSelect(h.s, true);
}
function m3Hover(p){
  if (MV.anim) return;
  const h = m3Hit(p);
  stage.classList.toggle('oncard', !!h); M3.cv.style.cursor = h ? 'pointer' : '';
  if (!h){ MV.hover = null; return; }
  MV.hover = { s: h.s, P: h.P || null, label: h.P ? CARDS.prods[h.pi][1] : `${uniLabel(h.s.U.uc) || h.s.U.uc} · ${uniName(h.s.U)}`, sx: p.x, sy: p.y };
}

/* ---- one frame ---- */
// the haze is made for being inside the crown: from far away (a tall screen) it opens, or the whole tree would be lost in it
function m3Fog(){ const p = M3.cam.position, k = Math.max(4300, Math.hypot(p.x, p.y - 700, p.z) * 1.6); M3.W.u.uFog.value = 1 / (k * k); }
function m3Frame(now){
  const W = M3.W, T = M3.T; if (!W) return;
  m3Size();
  const dt = M3.lastF ? clamp((now - M3.lastF) / 1000, 0, 0.1) : 0.016, mo0 = M3.morph; M3.lastF = now;
  // a slow device draws fewer pixels
  if (!reduced() && !MV.anim){ M3.ft = (M3.ft || dt) * 0.95 + dt * 0.05; const since = now - (M3.slowT || 0);
    if (M3.ft > 0.04 && since > 3000 && (M3.up === 1 || M3.slow < 2)){ if (M3.up === 1) M3.up = -1; else M3.slow++; M3.slowT = now; }
    else if (COARSE && !M3.lite && !M3.up && !M3.slow && !mo0 && dprNow > 1.6){ if (M3.ft > 0.0195) M3.quick = now; else if (now - (M3.quick || (M3.quick = now)) > 5000){ M3.up = 1; M3.slowT = now; BB('3d-fine'); } } }
  const t = m3Time(now), u = MV.u, mo = M3.morph;
  W.u.uT.value = t; W.u.uSw.value = reduced() ? 0 : 1;
  m3Fog();
  { const o = M3.ctl.orbit, f = W.u.uFoK; if (o && o.c) W.u.uFo.value.set(o.c[0], o.c[1], o.c[2], o.R3 * 1.15 + 12); f.value += ((o && !mo ? 1 : 0) - f.value) * Math.min(1, dt * 3); }
  // the morph: the tree grows out of the map, or back into it
  let grow = 1, skyA = 1, brA = 1, plA = 0;
  if (mo){
    grow = clamp((u - 0.08) / 0.62, 0, 1); skyA = smooth(0.15, 0.7, u); brA = smooth(0.72, 0.97, u); plA = 1 - smooth(0.12, 0.5, u);
    const k = ease.ioS(u), pose = mo.path(k); m3Apply(pose);
  } else m3Controls(now, dt);
  if (window.__prova === 'B' && !mo && W.cur){ W.sky.position.copy(M3.cam.position); W.starsF.position.copy(M3.cam.position); M3.R.render(M3.scene, M3.cam); m3Overlay(now, t, u, grow); return; }
  W.u.uGrow.value = grow; W.skyU.uSky.value = skyA * 0.6; W.bridges.material.uniforms.uBr.value = brA;
  W.plane.visible = plA > 0.003 && !!W.plU.uMap.value; W.plU.uA.value = plA;
  // systems, stars and glows
  const cur = new Map(), ign = new Map(), d = W.dummy, gA = W.glows.geometry.attributes;
  W.L.sys.forEach((o, i) => {
    const c = m3Pos(o, t); o.c = c; cur.set(o, c);
    const k = smooth(o.g || 0, (o.g || 0) + 0.05, grow); ign.set(o, k);
    d.position.set(c[0], c[1], c[2]); const dk = o.dk || 0; d.scale.setScalar(Math.max(0.001, o.rs3 * k * (1 - dk))); d.updateMatrix(); W.stars.setMatrixAt(i, d.matrix);
    gA.aC.array.set(c, i * 3); gA.aS.array[i] = o.rs3 * (o.fixed ? 11 : 8) * (1 + 0.06 * Math.sin(t * 1.3 + i)) * (0.4 + 0.6 * k) * (1 + 3.4 * Math.sin(Math.PI * dk)); gA.aCol.array.set(dk > 0 ? v3.lerp(m3Rgb(o.s.col.length === 7 ? o.s.col : '#ffd9a8'), [1, 0.34, 0.1], Math.min(1, dk * 2)) : m3Rgb(o.s.col.length === 7 ? o.s.col : '#ffd9a8'), i * 3); gA.aA.array[i] = k * (W.relief ? 0.3 + 0.7 * smooth(6, 34, v3.len(v3.sub([M3.cam.position.x, M3.cam.position.y, M3.cam.position.z], c)) / o.rs3) : 1) * (1 + 0.8 * Math.sin(Math.PI * clamp((grow - (o.g || 0)) / 0.12, 0, 1))) * (1 - 0.72 * dk + 1.4 * Math.sin(Math.PI * dk));
  });
  W.stars.instanceMatrix.needsUpdate = true;
  // the six Stones and the comets' heads share the glows
  let gi = W.L.sys.length;
  W.gems.forEach((g, j) => { gA.aC.array.set(g.p, gi * 3); gA.aS.array[gi] = 70 * (1 + 0.15 * Math.sin(t * 1.7 + j)); gA.aCol.array.set(m3Rgb(g.col), gi * 3); gA.aA.array[gi] = 1.2 * smooth(0, 0.08, grow); gi++; });
  const NC = W.NC, cp = W.cmPos, ca = W.cmA;
  const cbl = Math.hypot(M3.cam.position.x, M3.cam.position.z) || 1, cbx = M3.cam.position.x / cbl, cbz = M3.cam.position.z / cbl;
  for (let j = 0; j < 14; j++){ const y = (j + 0.5) / 14 * W.L.H; gA.aC.array.set([-cbx * 110, y, -cbz * 110], gi * 3); gA.aS.array[gi] = (380 + 260 * y / W.L.H); gA.aCol.array.set([0.4, 1, 0.45], gi * 3); gA.aA.array[gi] = (0.2 + 0.24 * y / W.L.H) * (W.foliage ? 0.42 : 1) * (1 - 0.9 * smooth(0, 0.4, W.u.uDead.value)) * smooth(y / W.L.H * 0.34 - 0.02, y / W.L.H * 0.34 + 0.04, grow) * (0.85 + 0.15 * Math.sin(t * 0.8 + j)); gi++; }
  for (const x of W.extra){ gA.aC.array.set(x.p, gi * 3); gA.aS.array[gi] = x.s; gA.aCol.array.set(x.c, gi * 3); gA.aA.array[gi] = x.a * smooth(0.8, 1, grow) * (0.65 + 0.35 * Math.sin(t * x.f)); gi++; }
  { const ca = t * 0.11, cx = Math.cos(ca) * 430, cz = Math.sin(ca * 1.3) * 380; for (const q of W.alioth){ const a = t * 0.5 + q.ph; gA.aC.array.set([cx + Math.cos(a) * q.r, -430 + Math.sin(a * 0.7 + q.k) * 60, cz + Math.sin(a) * q.r], gi * 3); gA.aS.array[gi] = q.s; gA.aCol.array.set(q.k % 3 ? [0.5, 0.18, 0.85] : [0.85, 0.2, 0.6], gi * 3); gA.aA.array[gi] = 0.26 * smooth(0.6, 1, grow) * (0.75 + 0.25 * Math.sin(t * 1.9 + q.k * 2.0)) * (Math.sin(t * 7.0 + q.k) > 0.985 ? 2.2 : 1); gi++; } }
  W.blooms.forEach((bl, j) => { const sw = m3Sway(bl.p[0], bl.p[1], bl.p[2], t, reduced() ? 0 : 1); gA.aC.array.set([bl.p[0] + sw[0], bl.p[1] + sw[1], bl.p[2] + sw[2]], gi * 3); gA.aS.array[gi] = bl.s * (1 + 0.08 * Math.sin(t * 0.5 + j)); gA.aCol.array.set(bl.c, gi * 3); gA.aA.array[gi] = (COARSE ? 0.13 : 0.1) * (1 - 0.86 * smooth(0.35, 1, W.u.uDead.value)) * smooth(0.55, 0.95, grow) * (0.8 + 0.2 * Math.sin(t * 0.7 + j * 2.1)); gi++; });
  W.comets.forEach((k, j) => {
    const at = tt => { const a = k.w * tt; return [k.c[0] + k.ax * Math.sin(k.fa * a + k.p1), k.c[1] + k.ay * Math.sin(k.fb * a + k.p2), k.c[2] + k.az * Math.cos(k.fa * a + k.p3)]; };
    let prev = at(t);
    for (let s = 0; s < NC; s++){ const nx = at(t - (s + 1) * 0.22), o = (j * NC + s) * 6; cp.set(prev, o); cp.set(nx, o + 3); ca[(j * NC + s) * 2] = 0.55 * (1 - s / NC) * skyA; ca[(j * NC + s) * 2 + 1] = 0.55 * (1 - (s + 1) / NC) * skyA; prev = nx; }
    gA.aC.array.set(at(t), gi * 3); gA.aS.array[gi] = 26; gA.aCol.array.set(m3Rgb(k.col), gi * 3); gA.aA.array[gi] = skyA; gi++;
  });
  W.cometTail.geometry.attributes.position.needsUpdate = true; W.cometTail.geometry.attributes.aA.needsUpdate = true;
  for (const a of ['aC', 'aS', 'aCol', 'aA']) gA[a].needsUpdate = true;
  // nebulae drift
  const nA = W.nebM.geometry.attributes;
  W.nebs.forEach((n, i) => { nA.aC.array.set([n.p[0] + Math.sin(t * 0.03 + n.ph) * 160, n.p[1] + Math.cos(t * 0.025 + n.ph) * 90, n.p[2]], i * 3); nA.aS.array[i] = n.s * (0.95 + 0.05 * Math.sin(t * 0.2 + n.ph)); nA.aCol.array.set(v3.lerp(m3Rgb(n.col), [0.62, 0.1, 0.05], 0.85 * W.u.uDead.value), i * 3); nA.aA.array[i] = 0.15 * skyA; });
  for (const a of ['aC', 'aS', 'aCol', 'aA']) nA[a].needsUpdate = true;
  // planets, moons, rings (a title still flying in from the map is drawn by the overlay, then becomes its planet)
  const curP = W.curP || (W.curP = []), curM = W.curM || (W.curM = []), pS = W.planets.geometry.attributes.aStar, mS = W.moons.geometry.attributes.aStar;
  const fly = mo ? mo.k : null;
  for (const p of W.PL){
    const o = p.o, c = cur.get(o), pp = m3Planet(p, c, t); curP[p.i] = pp;
    const kf = fly ? fly(o) : 1, sc = p.r3 * smooth(0.55, 0.95, kf) * (ign.get(o) > 0 ? 1 : 0) * (1 - (o.dk || 0)); if (o.dk) for (let j = 0; j < 3; j++) pp[j] += (pp[j] - c[j]) * o.dk * 1.6;
    d.position.set(pp[0], pp[1], pp[2]); d.scale.setScalar(Math.max(0.0001, sc)); d.updateMatrix(); W.planets.setMatrixAt(p.i, d.matrix); pS.array.set(c, p.i * 3);
    for (const q of p.moons){ const mp = m3Moon(q, pp, t); curM[q.i] = mp; d.position.set(mp[0], mp[1], mp[2]); d.scale.setScalar(Math.max(0.0001, q.r3 * smooth(0.6, 1, kf) * (1 - (o.dk || 0)))); d.updateMatrix(); W.moons.setMatrixAt(q.i, d.matrix); mS.array.set(c, q.i * 3); }
  }
  W.RI.forEach((p, i) => {
    const pp = curP[p.i], kf = fly ? fly(p.o) : 1, m = W.mtx, sc = p.r3 * smooth(0.6, 1, kf) * (1 - (p.o.dk || 0));
    const n = v3.norm(v3.add(p.n, v3.mul(p.e1, p.P.tilt || 0))), e1 = v3.norm(v3.cross([0.2, 0.9, 0.1], n)), e2 = v3.cross(n, e1);
    m.set(e1[0] * sc, e2[0] * sc, n[0] * sc, pp[0], e1[1] * sc, e2[1] * sc, n[1] * sc, pp[1], e1[2] * sc, e2[2] * sc, n[2] * sc, pp[2], 0, 0, 0, 1);
    W.rings3.setMatrixAt(i, m); if (W.rS) W.rS.array.set(cur.get(p.o), i * 3);
  });
  W.planets.instanceMatrix.needsUpdate = true; W.moons.instanceMatrix.needsUpdate = true; W.rings3.instanceMatrix.needsUpdate = true; if (W.rS) W.rS.needsUpdate = true; pS.needsUpdate = true; mS.needsUpdate = true;
  W.cur = cur;
  // bridges between the moving systems
  const bp = W.brPos, NB = W.NB;
  W.BR.forEach((E, i) => {
    const a = cur.get(E.a), b = cur.get(E.b), mid = v3.lerp(a, b, 0.5), L2 = v3.len(v3.sub(b, a)), out = v3.norm([mid[0], 0, mid[2]]);
    const q = v3.add(mid, v3.add(v3.mul(out, L2 * 0.22), [0, L2 * 0.18, 0]));
    let prev = a;
    for (let k = 1; k <= NB; k++){ const s = k / NB, u2 = 1 - s, nx = [a[0] * u2 * u2 + q[0] * 2 * u2 * s + b[0] * s * s, a[1] * u2 * u2 + q[1] * 2 * u2 * s + b[1] * s * s, a[2] * u2 * u2 + q[2] * 2 * u2 * s + b[2] * s * s]; bp.set(prev, (i * NB + k - 1) * 6); bp.set(nx, (i * NB + k - 1) * 6 + 3); prev = nx; }
  });
  W.bridges.geometry.attributes.position.needsUpdate = true;
  // a Nexus event: now and then two universes touch and their bridge flares red
  { const bu = W.bridges.material.uniforms;
    if (!mo && W.BR.length && !reduced()){ if (!W.nx || now > W.nx.t0 + 2600 + W.nx.gap) W.nx = { i: Math.floor(Math.random() * W.BR.length), t0: now, gap: 7000 + Math.random() * 9000 }; const k = clamp((now - W.nx.t0) / 2600, 0, 1); bu.uNx.value = W.nx.i; bu.uNxA.value = Math.sin(Math.PI * k) * (0.7 + 0.3 * Math.sin(now * 0.03)); W.nx.a = Math.sin(Math.PI * k); }
    else { bu.uNxA.value = 0; if (W.nx) W.nx.a = 0; } }
  // with the universe's panel open, what you look at stays in the free part of the screen
  const pan = $('#mvP'); let ox = 0, oy = 0;
  if (!mo && !pan.hidden){ const r = pan.getBoundingClientRect(); if (stageRect.width > 640) ox = -Math.min(260, (r.right - stageRect.left) / 2); else oy = Math.min(stageRect.height * 0.3, (stageRect.bottom - r.top) / 2); }
  const kv = Math.min(1, dt * 5); M3.vo = M3.vo || [0, 0]; M3.vo[0] += (ox - M3.vo[0]) * kv; M3.vo[1] += (oy - M3.vo[1]) * kv;
  if (Math.abs(M3.vo[0]) > 0.5 || Math.abs(M3.vo[1]) > 0.5) M3.cam.setViewOffset(stageRect.width, stageRect.height, M3.vo[0], M3.vo[1], stageRect.width, stageRect.height); else if (M3.cam.view && M3.cam.view.enabled) M3.cam.clearViewOffset();
  const cpos = M3.cam.position; W.sky.position.copy(cpos); W.starsF.position.copy(cpos);
  if (!W.skyU.uHas.value && SKY.im && SKY.d && !(COARSE && M3.lite > 1)){ const tx = new T.Texture(SKY.im); tx.wrapS = T.RepeatWrapping; tx.generateMipmaps = false; tx.minFilter = T.LinearFilter; tx.needsUpdate = true; W.skyU.uMap.value = tx; W.skyU.uHas.value = 1; W.skyTex = tx; }
  for (const f of M3_PRE) f(now, t, dt, cur, mo, grow);
  if (!(window.__prova === 'C' && !mo)){ M3.R.render(M3.scene, M3.cam); m3Glow(); }
  // the name under the mouse follows what moves under it
  if (M3.mouse && !mo && now - (M3.hovT || 0) > 120){ M3.hovT = now; m3Hover(M3.mouse); }
  m3Overlay(now, t, u, grow);
  for (const f of M3_POST) f(now, t);
}
const s0dk = o => (o.dk || 0) > 0.5;
const M3_PRE = [], M3_POST = [], M3_BUILT = []; // other parts drawing in the 3D multiverse: before the picture is taken, after it, when the scene is built

/* ---- names and everything flat, drawn over the 3D view ---- */
function m3Overlay(now, t, u, grow){
  const W = M3.W, W0 = stageRect.width, H0 = stageRect.height, d = ovDpr(), cw = Math.max(1, Math.round(W0 * d)), ch = Math.max(1, Math.round(H0 * d));
  if (mvC.width !== cw || mvC.height !== ch){ mvC.width = cw; mvC.height = ch; mvC.style.width = W0 + 'px'; mvC.style.height = H0 + 'px'; }
  const c = mvx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, cw, ch);
  const mo = M3.morph; if (window.__prova === 'A' && !mo) return;
  // titles flying between the map and their planets
  if (mo && mo.items){
    for (const f of mo.items){
      const o = f.o, k = mo.k(o); if (k <= 0 && !mo.out) { /* still on the ground */ }
      const pp = f.moon ? W.curM[f.moon.i] : W.curP[f.p.i]; if (!pp) continue;
      const e = ease.io3(k), g = f.g, arc = Math.sin(Math.PI * e) * 160;
      const wp = [g[0] + (pp[0] - g[0]) * e, g[1] + (pp[1] - g[1]) * e + arc, g[2] + (pp[2] - g[2]) * e];
      const q = m3Project(wp); if (!q) continue;
      const wsz = f.w + ((f.moon ? f.moon.r3 : f.p.r3) * 2 - f.w) * e, sz = wsz * q.f / q.z * d, la = 1 - smooth(0.6, 0.95, k);
      if (la <= 0.01 || sz < 0.6) continue;
      const x = q.x * d, y = q.y * d, it = f.it;
      if (k > 0 && k < 1){ const gr = Math.max(5 * d, sz * 0.9); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 * Math.sin(Math.PI * k) * la; c.drawImage(chrGlow(), x - gr, y - gr, gr * 2, gr * 2); c.globalCompositeOperation = 'source-over'; }
      c.globalAlpha = la;
      const sp = chrSprite(it.f), ww = Math.max(sz, 3 * d), hh = ww * it.h / it.w;
      if (sp){ const [im, m] = sp; c.drawImage(im, m[0], m[1], m[2], m[3], x - ww / 2, y - hh / 2, ww, hh); }
    }
    c.globalAlpha = 1;
  }
  const lab = mo ? smooth(0.82, 1, u) : 1;
  if (lab > 0.01){
    const ldt = MV.lastLab ? clamp((now - MV.lastLab) / 1000, 0, 0.2) : 0.016, lk = 1 - Math.exp(-ldt * 7); MV.lastLab = now;
    const fadeTo = (o, f, on) => { const v = o[f] == null ? (on ? 1 : 0) : o[f] + ((on ? 1 : 0) - o[f]) * lk; o[f] = v; return v; };
    const placed = [], free = (x, y, w, h) => { for (const p of placed) if (x < p[0] + p[2] && x + w > p[0] && y < p[1] + p[3] && y + h > p[1]) return false; placed.push([x, y, w, h]); return true; };
    c.textAlign = 'center'; c.textBaseline = 'middle';
    // the systems, nearest first
    const list = [];
    for (const o of W.L.sys){ const cc = W.cur.get(o), q = cc && m3Project(cc); if (!q || q.x < -80 || q.x > W0 + 80 || q.y < -80 || q.y > H0 + 80){ o.la = o.na = 0; continue; } list.push([o, q]); }
    list.sort((a, b) => a[1].z - b[1].z);
    for (const [o, q] of (window.__prova === 'L' ? [] : list)){
      const s = o.s, rpx = o.rs3 * q.f / q.z, near = o.R3 * q.f / q.z, x = q.x * d, y = q.y * d;
      const code = uniLabel(s.U.uc) || s.U.uc, fs = Math.round(clamp(10 + rpx * 0.25, 10, 19)) * d, ph = Math.round(fs * 1.3);
      c.font = `700 ${fs}px "Big Shoulders Display","Arial Narrow",sans-serif`;
      const pw = c.measureText(code).width + 14 * d, py = y + Math.max(rpx * 1.5, 9) * d + 3 * d, fog = clamp(1.25 - q.z / 5200, 0.25, 1);
      const la = fadeTo(o, 'la', (rpx >= 3.2 || s.n >= 10 || o.fixed) && free(x - pw / 2 - 2 * d, py - 2 * d, pw + 4 * d, ph + 4 * d));
      if (la < 0.02){ o.na = 0; continue; }
      c.globalAlpha = lab * la * fog;
      pill(c, x - pw / 2, py, pw, ph, 'rgba(10,8,9,0.8)', hexA(s.col.length === 7 ? s.col : '#ffd9a8', 0.9), 1.2 * d);
      c.fillStyle = s0dk(o) ? '#a08a7d' : '#f4efea'; c.fillText(code, x, py + ph / 2 + 0.5 * d); if (s0dk(o)){ c.fillStyle = '#ff6a3a'; c.fillRect(x - pw / 2 + 6 * d, py + ph / 2 - 0.6 * d, pw - 12 * d, 1.3 * d); }
      const nm = uniName(s.U); c.font = `600 ${12 * d}px Barlow,sans-serif`; const nw = c.measureText(nm).width;
      const na = fadeTo(o, 'na', near > 70 && la > 0.5 && free(x - nw / 2 - 4 * d, py + ph + 2 * d, nw + 8 * d, 16 * d));
      if (na > 0.02){ c.globalAlpha = lab * la * na * fog; c.fillStyle = 'rgba(244,239,234,0.8)'; c.fillText(nm, x, py + ph + 10 * d); }
      // close up: the titles of its planets
      if (near > 160){
        c.font = `600 ${11 * d}px Barlow,sans-serif`;
        for (const pl of o.pl){
          const pp = W.curP[pl.i], qp = pp && m3Project(pp); if (!qp) continue;
          const pr = pl.r3 * qp.f / qp.z; if (pr < 4) continue;
          const tx = qp.x * d, ty = (qp.y + pr + 9) * d, tt = pl.P.title.length > 26 ? pl.P.title.slice(0, 25) + '…' : pl.P.title, tw = c.measureText(tt).width;
          const pa = fadeTo(pl, 'la', free(tx - tw / 2 - 3 * d, ty - 7 * d, tw + 6 * d, 14 * d)); if (pa < 0.02) continue;
          c.globalAlpha = lab * pa; c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(tx - tw / 2 - 3 * d, ty - 7 * d, tw + 6 * d, 14 * d);
          c.fillStyle = 'rgba(244,239,234,0.92)'; c.fillText(tt, tx, ty);
        }
      }
    }
    // places of the story around the tree, and the Nexus event while it lasts
    c.font = `700 ${11 * d}px Barlow,sans-serif`;
    for (const m of (window.__prova === 'M' ? [] : W.marks)){ const q = m3Project(m.p); if (!q || q.z > 5200) continue; c.globalAlpha = lab * clamp(1.3 - q.z / 5200, 0.3, 0.9); c.fillStyle = m.col; c.fillText(m.name, q.x * d, q.y * d); }
    if (W.nx && W.nx.a > 0.05 && window.__prova !== 'M'){ const E = W.BR[W.nx.i], a = W.cur.get(E.a), b = W.cur.get(E.b), q = a && b && m3Project([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + v3.len(v3.sub(b, a)) * 0.1, (a[2] + b[2]) / 2]); if (q && q.z < 3500){ c.globalAlpha = lab * W.nx.a * 0.9; c.fillStyle = '#ff6a5a'; c.fillText('EVENTO NEXUS', q.x * d, q.y * d); } }
    // the families on their limbs, the years on the trunk
    c.font = `700 ${11 * d}px Barlow,sans-serif`;
    for (const f of (window.__prova === 'M' ? [] : W.L.fams)){
      const sw = m3Sway(f.fork[0], f.fork[1], f.fork[2], t, reduced() ? 0 : 1), q = m3Project(v3.add(f.fork, sw)); if (!q || q.z > 4200) continue;
      const tx = f.name.toUpperCase(), x = q.x * d, y = q.y * d - 14 * d, tw = c.measureText(tx).width;
      const fa = fadeTo(f, 'la', free(x - tw / 2 - 4 * d, y - 8 * d, tw + 8 * d, 16 * d)); if (fa < 0.02) continue;
      c.globalAlpha = lab * fa * clamp(1.3 - q.z / 4200, 0.3, 0.85); c.fillStyle = hexA(f.col.length === 7 ? f.col : '#cdb9a8', 1); c.fillText(tx, x, y);
    }
    c.font = `600 ${10.5 * d}px Barlow,sans-serif`;
    for (const r of (window.__prova === 'M' ? [] : W.rings)){
      const q = m3Project([r.r + 6, r.h, 0]); if (!q || q.z > 3200) continue;
      const x = q.x * d + 6 * d, y = q.y * d, tw = c.measureText(String(r.y)).width;
      const ra = fadeTo(r, 'la', free(x - 2 * d, y - 7 * d, tw + 6 * d, 14 * d)); if (ra < 0.02) continue;
      c.globalAlpha = lab * ra * clamp(1.4 - q.z / 3200, 0.3, 0.9); c.textAlign = 'left'; c.fillStyle = 'rgba(255,217,168,0.9)'; c.fillText(String(r.y), x, y); c.textAlign = 'center';
    }
    c.globalAlpha = 1; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  }
  // now and then a shooting star
  if (!reduced() && MV.on && !MV.anim){
    if (!MV.shoot) MV.shoot = [];
    if (window.__prova === 'S' || window.__prova === 'M') MV.nextShoot = now + 1e9; else if (!MV.nextShoot || now > MV.nextShoot + 8000) MV.nextShoot = now + 1500;
    if (now >= MV.nextShoot){ const dir = Math.random() < 0.5 ? -1 : 1, ang = 0.25 + Math.random() * 0.35, v = (700 + Math.random() * 500) * d; MV.shoot.push({ t0: now, x: Math.random() * cw, y: Math.random() * ch * 0.6, vx: Math.cos(ang) * dir * v, vy: Math.sin(ang) * v, life: 550 + Math.random() * 450, len: (90 + Math.random() * 90) * d }); MV.nextShoot = now + 2000 + Math.random() * 4000; }
    MV.shoot = MV.shoot.filter(s => now - s.t0 < s.life);
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const s of MV.shoot){ const p = (now - s.t0) / s.life, hx = s.x + s.vx * (now - s.t0) / 1000, hy = s.y + s.vy * (now - s.t0) / 1000, vl = Math.hypot(s.vx, s.vy) || 1, ex = hx - s.vx / vl * s.len, ey = hy - s.vy / vl * s.len, g = c.createLinearGradient(hx, hy, ex, ey), al = Math.sin(Math.PI * p);
      g.addColorStop(0, `rgba(255,250,240,${0.85 * al})`); g.addColorStop(1, 'rgba(255,250,240,0)'); c.strokeStyle = g; c.lineWidth = 1.5 * d; c.beginPath(); c.moveTo(hx, hy); c.lineTo(ex, ey); c.stroke(); }
    c.globalCompositeOperation = 'source-over';
  }
  if (MV.hover && MV.hover.label && !mo){
    const hx = MV.hover.sx * d, hy = MV.hover.sy * d - 18 * d; c.font = `600 ${12.5 * d}px Barlow,sans-serif`; const tw = c.measureText(MV.hover.label).width + 16 * d;
    pill(c, clamp(hx - tw / 2, 4 * d, cw - tw - 4 * d), hy - 12 * d, tw, 24 * d, 'rgba(19,16,17,0.95)', 'rgba(237,115,46,0.7)', d);
    c.fillStyle = '#f4efea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(MV.hover.label, clamp(hx, 4 * d + tw / 2, cw - tw / 2 - 4 * d), hy + 0.5 * d); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  }
}

/* ---- in and out: the map lies flat as the ground, the camera rises, the tree grows out of it (and back) ---- */
// the ground: a picture of the map at view V, laid flat around the foot of the trunk; returns how map points land on it
function m3Ground(snap, V){
  const W = M3.W, T = M3.T, W0 = stageRect.width, H0 = stageRect.height, D0 = 3300, Hp = 2 * D0 * Math.tan(M3_FOV * Math.PI / 360), Wp = Hp * W0 / Math.max(1, H0);
  if (W.plTex){ W.plTex.dispose(); W.plTex = null; }
  W.plU.uMap.value = null;
  if (snap){ const tx = new T.CanvasTexture(snap.cv); tx.generateMipmaps = false; tx.minFilter = T.LinearFilter; W.plTex = tx; W.plU.uMap.value = tx; }
  W.plane.scale.set(Wp, Hp, 1); W.plane.position.set(0, 0, 0);
  const vw = W0 / V.z, cx = (W0 / 2 - V.tx) / V.z, cy = (H0 / 2 - V.ty) / V.z, sc = Wp / vw;
  const map = (x, y) => [(x - cx) * sc, 0, (y - cy) * sc];
  // looking straight down at it, it fills the screen exactly as the map did
  const D = (Hp / 2) / Math.tan(M3_FOV * Math.PI / 360), q = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0, 'YXZ'));
  return { map, sc, pose: { pos: [0, D, 0], q } };
}
function m3MorphItems(G){
  const W = M3.W, items = [];
  for (const o of W.L.sys) for (const p of o.pl) p.P.pis.forEach((pi, j) => {
    const lg = byId.get(CARDS.prods[pi][0]); if (!lg || lg.t !== 'img') return;
    const g = G.map(lg.x + lg.w / 2, lg.y + lg.h / 2);
    items.push({ o, p, moon: p.moons.length ? p.moons[j] : null, it: lg, g, w: lg.w * G.sc });
  });
  return items;
}
// how far a system's titles are on their way at morph time u
const m3Kof = u => o => clamp((u - (0.08 + 0.62 * (o.g || 0)) + 0.16) / 0.38, 0, 1);
// A is always the ground (looking straight down at the foot of the trunk), B the free end; lookB = what B looks at
function m3PathOf(A, B, lookB){
  // a curve through a point well outside the crown, on the side of the end that is not the ground
  const side = Math.hypot(A.pos[0], A.pos[2]) > Math.hypot(B.pos[0], B.pos[2]) ? A.pos : B.pos, out = v3.norm([side[0] || 0.3, 0, side[2] || 1]);
  const C = [out[0] * 3200, Math.max(A.pos[1], B.pos[1], 2600), out[2] * 3200];
  // the eyes stay on the tree all the way: from the foot of the trunk to what the free end looks at; "up" turns from the map's top to the sky
  return k => {
    const u = 1 - k, p = [A.pos[0] * u * u + C[0] * 2 * u * k + B.pos[0] * k * k, A.pos[1] * u * u + C[1] * 2 * u * k + B.pos[1] * k * k, A.pos[2] * u * u + C[2] * 2 * u * k + B.pos[2] * k * k];
    if (k >= 1) return B;
    const look = v3.lerp([0, 0, 0], lookB, smooth(0.15, 1, k)), up = v3.norm(v3.lerp([0, 0, -1], [0, 1, 0], smooth(0, 0.35, k)));
    if (k <= 0) return { pos: A.pos, q: A.q };
    return { pos: p, look, up };
  };
}
function m3Enter(){
  const W = M3.W;
  BB('3d-entra'); MV.snap = mapSnap(); MV.snapUse = !!MV.snap; try { BB('foto-mappa', MV.snap && MV.snap.cv ? MV.snap.cv.width + 'x' + MV.snap.cv.height : 'no'); } catch (e) {} MV.prevView = { z: view.z, tx: view.tx, ty: view.ty }; MV.prevSide = CHR.on ? 1 : 0;
  closeCard(); try { clearPath(); } catch {} try { hideTip(); } catch {} hideHint();
  const G = m3Ground(MV.snap, MV.prevView), home = m3Home();
  const path = m3PathOf(G.pose, home, [0, M3_H * 0.43, 0]);
  M3.morph = { path, items: m3MorphItems(G), k: null, out: false };
  M3.morph.k = o => m3Kof(MV.u)(o);
  MV.on = true; MV.d3 = true; MV.sel = null; MV.hover = null; $('#mvP').hidden = true; M3.ctl.orbit = null; M3.ctl.fly = null; M3.ctl.vel = [0, 0, 0]; M3.ctl.keys.clear();
  MV.u = 0; M3.lastF = 0; M3.held = performance.now(); M3.revs = [];
  stage.classList.add('mv-on', 'mv3', 'mv-morph'); mvC.classList.add('on'); mvC.classList.remove('out'); M3.cv.classList.remove('out'); M3.cv.classList.add('on'); m3Mark();
  m3Frame(performance.now()); BB('primo-fotogramma');
  chrUi(); mvUi();
  MV.anim = { from: 0, to: 1, t0: performance.now(), dur: reduced() ? 300 : 3600, done: () => {
    BB('volo-finito'); if (window.__prova === 'D'){ try { renderer.worker && renderer.worker.terminate(); BB('pittore-spento'); } catch (e) {} } stage.classList.remove('mv-morph'); M3.morph = null; MV.snapUse = false; m3DropGround(); m3FreeMap(); m3Apply(home); m3SyncAngles(); BB('3d-libero');
    if (typeof P1HINTS !== 'undefined' && !P1HINTS.mv3b) P1HINTS.mv3b = COARSE ? 'Sei una <b>navicella</b>: trascina per virare, la <b>levetta</b> per i motori, ▲▼ per salire e scendere, pizzico per lo scatto. Tocca una <b>stella</b> o un <b>pianeta</b>.' : 'Sei una <b>navicella</b>: trascina per virare, <b>W A S D</b> per i motori, Q/E per scendere e salire, Maiusc per il turbo, rotella per lo scatto. Clicca una <b>stella</b> o un <b>pianeta</b>.';
    p1Hint('mv3b');
  } };
  mvKick();
}
// the way back; target = where the map will look, snap = its picture when we have it
function m3Exit(target, snap, then){
  const G = m3Ground(snap, target), c = M3.cam;
  const start = { pos: [c.position.x, c.position.y, c.position.z], q: c.quaternion.clone() };
  const fw = new M3.T.Vector3(0, 0, -1).applyQuaternion(c.quaternion), oc = M3.ctl.orbit && M3.ctl.orbit.c;
  const lookB = oc ? oc.slice() : v3.add(start.pos, v3.mul([fw.x, fw.y, fw.z], 900));
  M3.ctl.orbit = null; M3.ctl.fly = null; M3.ctl.keys.clear();
  const path = m3PathOf(G.pose, start, lookB);
  M3.morph = { path, items: m3MorphItems(G), k: null, out: true };
  M3.morph.k = o => m3Kof(MV.u)(o);
  stage.classList.add('mv-morph');
  MV.anim = { from: MV.u, to: 0, t0: performance.now(), dur: reduced() ? 300 : 3200, done: () => {
    MV.on = false; MV.d3 = false; M3.morph = null; Object.assign(view, target); applyView();
    stage.classList.remove('mv-on', 'mv3', 'mv-morph'); chrUi(); mvUi(); schedule();
    const t0 = performance.now();
    const wait = () => {
      if (MV.on) return;
      const ok = renderer && renderer.ready && frameMiss === 0 && performance.now() - t0 > 250;
      if (!ok && performance.now() - t0 < 4000){ schedule(); requestAnimationFrame(wait); return; }
      if (M3.cv) M3.cv.classList.add('out'); mvC.classList.add('out');
      setTimeout(() => { if (MV.on || MV.anim) return; if (M3.cv) M3.cv.classList.remove('out', 'on'); mvC.classList.remove('on', 'out'); mvC.width = mvC.height = 1; MV.snapUse = false; m3DropGround(); if (COARSE) m3Release(); m3Mem.set('stl-3d-run', 0); M3.held = M3.held && 1; m3Held(); then && then(); }, 520);
    };
    requestAnimationFrame(wait);
  } };
  mvKick();
}
function m3Off(){
  M3.morph = null; MV.d3 = false; M3.ctl.orbit = null; M3.ctl.fly = null; M3.ctl.keys.clear();
  BB('3d-esce'); stage.classList.remove('mv3'); if (M3.cv) M3.cv.classList.remove('out', 'on'); m3Mem.set('stl-3d-run', 0); M3.held = 0;
  m3DropGround(); if (COARSE || M3.lost) m3Release();
}
// the zoom buttons in the corner work in 3D too
$('#zIn').addEventListener('click', e => { if (MV.on && MV.d3){ e.stopImmediatePropagation(); M3.ctl.push = { dir: m3Ray(stageRect.width / 2, stageRect.height / 2), amt: 0.5 }; if (M3.ctl.orbit) M3.ctl.zoom = -0.5; } }, true);
$('#zOut').addEventListener('click', e => { if (MV.on && MV.d3){ e.stopImmediatePropagation(); M3.ctl.push = { dir: m3Ray(stageRect.width / 2, stageRect.height / 2), amt: -0.5 }; if (M3.ctl.orbit) M3.ctl.zoom = 0.5; } }, true);
$('#zFit').addEventListener('click', e => { if (MV.on && MV.d3){ e.stopImmediatePropagation(); m3GoHome(); } }, true);

// the ship's stick (touch): forward/back and side-slip; two keys to climb and dive
stage.insertAdjacentHTML('beforeend', '<div class="m3stick" id="m3stick" aria-label="Motori della navicella"><i></i></div><div class="m3ud" id="m3ud"><button type="button" data-k="e" aria-label="Sali">▲</button><button type="button" data-k="q" aria-label="Scendi">▼</button></div>');
{ const st = $('#m3stick'), nub = st.firstChild, ctl = M3.ctl; let id = null;
  const set = e => { const r = st.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1){ x /= l; y /= l; } ctl.stick = [x, -y]; nub.style.transform = `translate(${x * R * 0.55}px,${y * R * 0.55}px)`; };
  const end = e => { if (e.pointerId !== id) return; id = null; ctl.stick = null; nub.style.transform = ''; };
  st.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); id = e.pointerId; try { st.setPointerCapture(id); } catch {} set(e); });
  st.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  for (const b of $('#m3ud').children){ const k = b.dataset.k, off = () => ctl.keys.delete(k);
    b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); ctl.keys.add(k); }); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off); }
}

/* ---- 92-w616.js ---- */
/* ================= Mondo 616: la Terra-616 come le Mappe del telefono. Una mappa sola, dal globo fino alla strada, ovunque:
   lontano la Terra vera (immagini NASA), scendendo la mappa di OpenStreetMap (tasselli vettoriali chiesti mentre ci si
   muove, sezione 95-m6), vicino i palazzi veri in 3D con la luce della sera, i modelli dei film (Avengers Tower, Sanctum)
   e i palazzi dei luoghi illuminati. Sopra, tutti i luoghi del catalogo nel loro punto. Gesti come in Mappe: trascina,
   pizzica, ruota, due dita su e giù per inclinare, doppio tocco, tocco lungo per segnare un punto; scheda in basso con la
   ricerca (luoghi, titoli, città). Sezione G6 (94-g616): camera, globo, gesti e schede. ================= */
const W6 = { on: false, busy: false, T: null, mode: 'globe', idx: null, places: null, R: null, cv: null, el: null, raf: 0, t0: performance.now(), lastF: 0, slow: 0, slowT: 0, ft: 0.016, sz: null,
  dirty: 3, chipT: 0, signT: 0, place: null, nb: { cur: null, cand: null, ct: 0, at: 0 }, z3k: null, cmap: null };
// the Earths: the same real map, each with its own places, colours and light; the others are in app/terre-<n>.js
const W6_WORLDS = { 616: { uc: '616', nome: 'Terra-616', sty: 0 } };
W6.uni = '616';
const w6U = () => W6_WORLDS[W6.uni] || W6_WORLDS[616], w6Has = u => !!W6_WORLDS[u];
const w6Hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const w6Ang = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
// a ring with its walls facing out: clockwise when x goes right and z goes up on paper
function w6Ring(r){
  const n = r.length / 2; let A = 0;
  for (let i = 0; i < n; i++){ const j = (i + 1) % n; A += r[2 * i] * r[2 * j + 1] - r[2 * j] * r[2 * i + 1]; }
  if (A <= 0) return r;
  const o = new Float32Array(r.length); for (let i = 0; i < n; i++){ o[2 * i] = r[2 * (n - 1 - i)]; o[2 * i + 1] = r[2 * (n - 1 - i) + 1]; } return o;
}
function w6Roof(T, r){
  const n = r.length / 2, v = []; for (let i = 0; i < n; i++) v.push(new T.Vector2(r[2 * i], r[2 * i + 1]));
  let f; try { f = T.ShapeUtils.triangulateShape(v, []); } catch { f = []; }
  const out = [];
  for (const t of f){ let a = t[0], b = t[1], c = t[2]; const ar = (r[2 * b] - r[2 * a]) * (r[2 * c + 1] - r[2 * a + 1]) - (r[2 * c] - r[2 * a]) * (r[2 * b + 1] - r[2 * a + 1]); if (ar > 0){ const s = b; b = c; c = s; } out.push(a, b, c); }
  return out;
}
const w6Acc = () => ({ p: [], c: [], e: [], i: [], n: 0 });
// a prism in one colour (the models)
function w6Prism(T, A, r, y0, y1, col, e){
  r = w6Ring(r); const n = r.length / 2, b = A.n;
  for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++){ A.p.push(r[2 * i], s ? y1 : y0, r[2 * i + 1]); A.c.push(col[0], col[1], col[2]); A.e.push(e); }
  for (let i = 0; i < n; i++){ const j = (i + 1) % n; A.i.push(b + i, b + j, b + n + j, b + i, b + n + j, b + n + i); }
  const rf = w6Roof(T, r); for (let q = 0; q < rf.length; q++) A.i.push(b + n + rf[q]);
  A.n += 2 * n;
}
// a box from its centre and three half-axes (any orientation)
function w6Box(A, c, ax, ay, az, col, e){
  const b = A.n;
  for (let k = 0; k < 8; k++){ const sx = k & 1 ? 1 : -1, sy = k & 2 ? 1 : -1, sz = k & 4 ? 1 : -1; A.p.push(c[0] + ax[0] * sx + ay[0] * sy + az[0] * sz, c[1] + ax[1] * sx + ay[1] * sy + az[1] * sz, c[2] + ax[2] * sx + ay[2] * sy + az[2] * sz); A.c.push(col[0], col[1], col[2]); A.e.push(e); }
  const F = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
  for (const f of F) A.i.push(b + f[0], b + f[1], b + f[2], b + f[0], b + f[2], b + f[3]);
  A.n += 8;
}
const w6Super = (cx, cz, a, b, ang, n = 28, p = 4) => { const o = new Float32Array(n * 2), ca = Math.cos(ang), sa = Math.sin(ang); for (let i = 0; i < n; i++){ const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), x = a * Math.sign(c) * Math.pow(Math.abs(c), 2 / p), z = b * Math.sign(s) * Math.pow(Math.abs(s), 2 / p); o[2 * i] = cx + x * ca - z * sa; o[2 * i + 1] = cz + x * sa + z * ca; } return o; };
const w6Pip = (r, x, z) => { let ins = false; const n = r.length / 2; for (let p = 0, q = n - 1; p < n; q = p++){ const xp = r[2 * p], zp = r[2 * p + 1], xq = r[2 * q], zq = r[2 * q + 1]; if ((zp > z) !== (zq > z) && x < (xq - xp) * (z - zp) / (zq - zp) + xp) ins = !ins; } return ins; };
// Avengers Tower, where the films put it: on the MetLife Building's plot at 200 Park Avenue (fp = that footprint, metres)
function w6Tower(T, S, fp){
  fp = w6Ring(fp); const n = fp.length / 2;
  let cx = 0, cz = 0; for (let i = 0; i < n; i++){ cx += fp[2 * i]; cz += fp[2 * i + 1]; } cx /= n; cz /= n;
  let best = 0, ang = 0;
  for (let i = 0; i < n; i++){ const j = (i + 1) % n, dx = fp[2 * j] - fp[2 * i], dz = fp[2 * j + 1] - fp[2 * i + 1], L = Math.hypot(dx, dz); if (L > best){ best = L; ang = Math.atan2(dz, dx); } }
  const ux = Math.cos(ang), uz = Math.sin(ang); let vx = -uz, vz = ux; if (vz < 0){ vx = -vx; vz = -vz; } // v looks south, towards Grand Central
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
  for (let i = 0; i < n; i++){ const dx = fp[2 * i] - cx, dz = fp[2 * i + 1] - cz, a = dx * ux + dz * uz, b = dx * vx + dz * vz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  const L = clamp(a1 - a0, 50, 110), W = clamp(b1 - b0, 30, 70), at = (a, b) => [cx + ux * a + vx * b, cz + uz * a + vz * b];
  const steel = [0.2, 0.25, 0.32], glass = [0.27, 0.38, 0.52], light = [0.6, 0.88, 1.0];
  w6Prism(T, S, fp, 0, 46, steel, 0);
  let c = at(0, -W * 0.04); w6Prism(T, S, w6Super(c[0], c[1], L * 0.36, W * 0.4, ang), 46, 200, glass, 0.06);
  c = at(0, -W * 0.12); w6Prism(T, S, w6Super(c[0], c[1], L * 0.29, W * 0.3, ang), 200, 240, glass, 0.1);
  c = at(0, -W * 0.16); w6Prism(T, S, w6Super(c[0], c[1], L * 0.17, W * 0.19, ang), 240, 262, steel, 0.05);
  w6Prism(T, S, w6Super(c[0], c[1], L * 0.18, W * 0.2, ang), 262, 263.2, light, 1);
  // the landing pad, out over Park Avenue
  const pc = at(-L * 0.08, W * 0.36 + 9); w6Prism(T, S, w6Super(pc[0], pc[1], 14, 14, 0, 24, 2), 233.5, 235.1, [0.32, 0.33, 0.36], 0); w6Prism(T, S, w6Super(pc[0], pc[1], 14.6, 14.6, 0, 24, 2), 235.1, 235.4, light, 1);
  // light seams up the front, and the A in its ring near the top
  for (const s of [-1, 1]){ const q = at(s * L * 0.3, W * 0.36); w6Box(S, [q[0], 123, q[1]], [0.7, 0, 0], [0, 77, 0], [0, 0, 0.7], light, 0.9); }
  const f = at(0, W * 0.3 - W * 0.12 + 0.8), Y = 216, R = 10.5, nrm = [vx, 0, vz], uu = [ux, 0, uz];
  const box = (p, d, l, w) => { const L2 = Math.hypot(d[0], d[1]) || 1, dir = [d[0] / L2, d[1] / L2]; const ax = [uu[0] * dir[0] * l, dir[1] * l, uu[2] * dir[0] * l], ay = [uu[0] * -dir[1] * w, dir[0] * w, uu[2] * -dir[1] * w]; w6Box(S, [f[0] + uu[0] * p[0] + nrm[0] * 0.6, Y + p[1], f[1] + uu[2] * p[0] + nrm[2] * 0.6], ax, ay, [nrm[0] * 0.6, 0, nrm[2] * 0.6], [0.85, 0.95, 1.0], 1); };
  box([-3.6, -0.5], [3.3, 17], 9, 1.2); box([3.6, -0.5], [-3.3, 17], 9, 1.2); box([0.6, -2.5], [1, 0], 4.2, 0.9);
  for (let i = 0; i < 26; i++){ const t = i / 26 * Math.PI * 2; box([Math.cos(t) * R, Math.sin(t) * R], [-Math.sin(t), Math.cos(t)], 1.45, 0.55); }
  return { top: 263 };
}
// the Sanctum: a Village townhouse with its great round window, at 177A Bleecker Street (fc = where its front looks)
function w6Sanctum(T, S, fp, fc){
  fp = w6Ring(fp); const n = fp.length / 2;
  let cx = 0, cz = 0; for (let i = 0; i < n; i++){ cx += fp[2 * i]; cz += fp[2 * i + 1]; } cx /= n; cz /= n;
  const sc = (r, k) => { const o = new Float32Array(r.length); for (let i = 0; i < r.length; i += 2){ o[i] = cx + (r[i] - cx) * k; o[i + 1] = cz + (r[i + 1] - cz) * k; } return o; };
  w6Prism(T, S, fp, 0, 13.4, [0.42, 0.27, 0.21], 0);
  w6Prism(T, S, sc(fp, 1.045), 13.4, 14.2, [0.24, 0.17, 0.14], 0);
  w6Prism(T, S, sc(fp, 0.9), 14.2, 15.4, [0.3, 0.22, 0.19], 0);
  // the front: the wall that looks most towards Bleecker Street
  fc = fc || [0, 1]; let bi = 0, bd = -2;
  for (let i = 0; i < n; i++){ const j = (i + 1) % n, dx = fp[2 * j] - fp[2 * i], dz = fp[2 * j + 1] - fp[2 * i + 1], L = Math.hypot(dx, dz) || 1, ox = -dz / L, oz = dx / L, d = ox * fc[0] + oz * fc[1]; if (d * Math.min(1, L / 6) > bd){ bd = d * Math.min(1, L / 6); bi = i; } }
  const j = (bi + 1) % n, ex = fp[2 * j] - fp[2 * bi], ez = fp[2 * j + 1] - fp[2 * bi + 1], EL = Math.hypot(ex, ez) || 1, tx = ex / EL, tz = ez / EL, ox = -tz, oz = tx;
  const mx = (fp[2 * bi] + fp[2 * j]) / 2, mz = (fp[2 * bi + 1] + fp[2 * j + 1]) / 2;
  const warm = [1.0, 0.74, 0.44];
  for (let fl = 0; fl < 2; fl++) for (const s of [-1, 0, 1]){ if (fl === 0 && s === 0) continue; const off = s * Math.min(EL * 0.3, 4.2); w6Box(S, [mx + tx * off + ox * 0.15, 4.6 + fl * 3.6 - (fl ? 0 : 1.2), mz + tz * off + oz * 0.15], [tx * 0.65, 0, tz * 0.65], [0, 1.05, 0], [ox * 0.12, 0, oz * 0.12], warm, 0.75); }
  w6Box(S, [mx + ox * 0.15, 1.4, mz + oz * 0.15], [tx * 0.85, 0, tz * 0.85], [0, 1.4, 0], [ox * 0.12, 0, oz * 0.12], [0.16, 0.1, 0.08], 0.05);
  return { top: 15.4, disc: { x: mx + ox * 0.22, y: 10.9, z: mz + oz * 0.22, ox, oz, r: Math.min(2.5, EL * 0.28) } };
}

// an ellipsoid (faceted, like carved stone), turned by yaw around the vertical
function w6Ell(A, c, r, col, e, yaw = 0, nu = 22, nv = 12){
  const b = A.n, cy = Math.cos(yaw), sy = Math.sin(yaw);
  for (let j = 0; j <= nv; j++){ const v = j / nv * Math.PI, sv = Math.sin(v), cv = Math.cos(v);
    for (let i = 0; i <= nu; i++){ const u = i / nu * Math.PI * 2, x = r[0] * sv * Math.cos(u), y = r[1] * cv, z = r[2] * sv * Math.sin(u);
      A.p.push(c[0] + x * cy - z * sy, c[1] + y, c[2] + x * sy + z * cy); A.c.push(col[0], col[1], col[2]); A.e.push(e); } }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++){ const a = b + j * (nu + 1) + i, d = a + nu + 1; A.i.push(a, d, a + 1, a + 1, d, d + 1); }
  A.n += (nu + 1) * (nv + 1);
}
// a beam from p to q, w wide (along s) and t thick, narrowing to k times at q (k = 0: a point)
function w6Beam(A, p, q, s, w, t, k, col, e){
  const a = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(a[0], a[1], a[2]) || 1, ax = a.map(x => x / L);
  const dd = s[0] * ax[0] + s[1] * ax[1] + s[2] * ax[2]; let sx = [s[0] - dd * ax[0], s[1] - dd * ax[1], s[2] - dd * ax[2]]; const sl = Math.hypot(sx[0], sx[1], sx[2]) || 1; sx = sx.map(x => x / sl);
  const nx = [ax[1] * sx[2] - ax[2] * sx[1], ax[2] * sx[0] - ax[0] * sx[2], ax[0] * sx[1] - ax[1] * sx[0]], b = A.n;
  for (let end = 0; end < 2; end++){ const o = end ? q : p, f = end ? k : 1;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]){ A.p.push(o[0] + (sx[0] * i * w + nx[0] * j * t) / 2 * f, o[1] + (sx[1] * i * w + nx[1] * j * t) / 2 * f, o[2] + (sx[2] * i * w + nx[2] * j * t) / 2 * f); A.c.push(col[0], col[1], col[2]); A.e.push(e); } }
  for (const f of [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]) A.i.push(b + f[0], b + f[1], b + f[2], b + f[0], b + f[2], b + f[3]);
  A.n += 8;
}
const w6v = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  rot: (v, ax, t) => { const c = Math.cos(t), s = Math.sin(t), d = w6v.dot(ax, v), x = w6v.cross(ax, v); return [v[0] * c + x[0] * s + ax[0] * d * (1 - c), v[1] * c + x[1] * s + ax[1] * d * (1 - c), v[2] * c + x[2] * s + ax[2] * d * (1 - c)]; } };
// a part: positions, kind per vertex (0 stone, 1 glowing eye, 2 island ground) and triangles
const w6Part = () => ({ p: [], k: [], i: [] });
// a smooth tube through the points P with radii R, flattened (fl) towards the front F, rounded at the end
function w6Tube(A, P, R, F, fl, kind = 0, M = 18, rough = 0){
  const v = w6v, n = P.length, b0 = A.p.length / 3;
  let t = null, nn = null, bb = null;
  const ring = (c, r, f) => { for (let j = 0; j < M; j++){ const a = j / M * Math.PI * 2, d = v.add(v.mul(nn, Math.sin(a) * f), v.mul(bb, Math.cos(a))), o = v.add(c, v.mul(d, r)), k = rough ? 1 + rough * w6Rock(o, r) : 1, q = v.add(c, v.mul(d, r * k)); A.p.push(q[0], q[1], q[2]); A.k.push(kind); } };
  for (let i = 0; i < n; i++){
    t = v.norm(v.sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])); nn = v.norm(v.sub(F, v.mul(t, v.dot(F, t)))); bb = v.cross(t, nn);
    ring(P[i], R[i], fl);
  }
  const caps = 5;
  for (let c = 1; c <= caps; c++){ const ph = c / (caps + 1) * Math.PI / 2; ring(v.add(P[n - 1], v.mul(t, Math.sin(ph) * R[n - 1] * 0.95)), R[n - 1] * Math.cos(ph), fl); }
  const rows = n + caps;
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < M; j++){ const a = b0 + i * M + j, b = b0 + i * M + (j + 1) % M, c = a + M, d = b + M; A.i.push(a, c, b, b, c, d); }
  const tip = A.p.length / 3, e = v.add(P[n - 1], v.mul(t, R[n - 1] * 0.95)); A.p.push(e[0], e[1], e[2]); A.k.push(kind);
  for (let j = 0; j < M; j++) A.i.push(b0 + (rows - 1) * M + j, tip, b0 + (rows - 1) * M + (j + 1) % M);
}
// a rounded block (superellipsoid) with radii r, squareness e, reshaped point by point by f(x, y, z) → [x, y, z, kind]; then placed by g
function w6Blob(A, r, e, nu, nv, f, g){
  const b0 = A.p.length / 3, sp = (c, x) => Math.sign(c) * Math.pow(Math.abs(c), x);
  for (let j = 0; j <= nv; j++){ const la = -Math.PI / 2 + j / nv * Math.PI;
    for (let i = 0; i < nu; i++){ const lo = i / nu * Math.PI * 2 - Math.PI;
      let x = r[0] * sp(Math.cos(la), e) * sp(Math.cos(lo), e), y = r[1] * sp(Math.sin(la), e), z = r[2] * sp(Math.cos(la), e) * sp(Math.sin(lo), e);
      const q = f ? f(x, y, z) : [x, y, z, 0], w = g(q); A.p.push(w[0], w[1], w[2]); A.k.push(q[3] || 0); } }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++){ const a = b0 + j * nu + i, b = b0 + j * nu + (i + 1) % nu, c = a + nu, d = b + nu; A.i.push(a, c, b, b, c, d); }
}
// a rocky noise in [-1, 1] around a point, at the scale s (in metres): big chips and small ones
function w6Rock(p, s){
  const h = (x, y, z) => { const q = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return q - Math.floor(q); };
  const vn = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), fx = x - i, fy = y - j, fz = z - k, u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy), t = fz * fz * (3 - 2 * fz);
    const L = (a, b, c) => a + (b - a) * c;
    return L(L(L(h(i, j, k), h(i + 1, j, k), u), L(h(i, j + 1, k), h(i + 1, j + 1, k), u), w), L(L(h(i, j, k + 1), h(i + 1, j, k + 1), u), L(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), w), t); };
  let n = 0, a = 1, f = 1 / (s * 1.3), tot = 0; for (let o = 0; o < 4; o++){ n += a * (vn(p[0] * f + o * 7.1, p[1] * f, p[2] * f) * 2 - 1); tot += a; a *= 0.5; f *= 2.2; }
  return n / tot;
}
// Tiamut, the Celestial turned to stone as he was coming out (Eternals), as in the film's shots: a huge hand lying in the sea with the fingers
// curled up to the sky (two long ones side by side, two bent behind, the thumb at the other end), a blade of stone and the head out of the
// water with its round eyes, one still glowing. Rough white stone, nothing of the body; a sea of clouds around. Metres, x east, y up, z south:
// seen from the south the hand is on the left, the head on the right.
function w6Tiamut(T){
  const v = w6v, A = w6Part(), R0 = 0.17;
  const finger = (base, dir, L, r0, bends, side, rough) => {
    let d = v.norm(dir), p = base; const P = [p], R = [r0], bones = [0.4, 0.33, 0.27];
    let done = 0;
    for (let k = 0; k < 3; k++){
      for (let s = 1; s <= 6; s++){ p = v.add(p, v.mul(d, L * bones[k] / 6)); done += L * bones[k] / 6; const f = done / L, kn = Math.exp(-((((s / 6) - 1) / 0.2) ** 2)) * (k < 2 ? 0.09 : 0); P.push(p); R.push(r0 * (1 - 0.28 * f) * (1 + kn)); }
      d = v.norm(v.rot(d, side, bends[k]));
    }
    w6Tube(A, P, R, [0, 0, 1], 0.9, 0, 22, rough);
  };
  // the palm, lying just above the sea, knuckles to the west and wrist to the east
  w6Blob(A, [980, 430, 640], 0.6, 80, 40, (x, y, z) => { const r = 1 + 0.16 * w6Rock([x, y, z], 300); return [x * r, y * r, z * r, 0]; }, q => v.add(v.rot(q, [0, 0, 1], 0.16), [-1700, 130, -130]));
  // the four fingers, from the knuckles: two long ones straight up side by side, two bent behind them
  const up = [0, 0, 1];
  finger([-2520, 260, 170], [-0.42, 0.9, 0.04], 2050, 300, [0.08, -0.22, -0.3], up, R0);
  finger([-2600, 260, -150], [-0.36, 0.93, -0.03], 2350, 312, [0.04, -0.2, -0.26], up, R0);
  finger([-2500, 100, -380], [-0.5, 0.86, -0.1], 1450, 240, [-0.45, -0.75, -0.6], up, R0);
  finger([-2380, 60, -640], [-0.55, 0.8, -0.15], 1050, 205, [-0.55, -0.8, -0.6], up, R0);
  // the thumb, thick, rising at the wrist end and bending towards the fingers
  finger([-1000, 40, 260], [0.32, 0.95, 0.1], 1350, 340, [-0.15, -0.32, -0.4], up, R0 * 1.2);
  // the blade of stone, leaning out of the water between hand and head
  { const P = [], R = []; for (let i = 0; i <= 12; i++){ const s = i / 12; P.push([-150 + s * 1250, -150 + s * 1050, -150 - s * 120]); R.push(330 * (1 - s) + 12); } w6Tube(A, P, R, v.norm([0.2, 0.3, 1]), 0.16, 0, 16, 0.06); }
  // the head, coming out of the sea a little tilted: a rounded helmet, a sloping band down its front, round eyes; the upper right one glows
  const hc = [2300, 230, -60], tilt = 0.32, turn = -0.25;
  const putH = q => { let p = v.rot(q, [1, 0, 0], -tilt); p = v.rot(p, [0, 0, 1], -0.12); p = v.rot(p, [0, 1, 0], turn); return v.add(p, hc); };
  const G = (a, s) => Math.exp(-((a / s) ** 2));
  const eyes = [[-330, 420, 105, 0], [-380, 80, 125, 0], [-300, -230, 95, 0], [300, 430, 115, 1], [340, 70, 130, 0]];
  w6Blob(A, [720, 980, 640], 0.72, 110, 72, (x, y, z) => {
    let k = 0;
    const r = 1 + 0.035 * w6Rock([x, y, z], 220); x *= r; y *= r; z *= r;
    if (z > 0){
      const front = Math.min(1, z / 300);
      const u = x + 0.42 * (y - 300); // the band, sloping down to the left
      z += front * (45 * (Math.abs(u) < 120 ? 1 : 0) * (1 - Math.pow(Math.abs(u) / 120, 6)) - 35 * G(Math.abs(u) - 140, 22) - 25 * G(Math.abs(u) - 60, 12));
      for (const [ex, ey, er, glow] of eyes){ const d = Math.hypot(x - ex, y - ey); z -= front * 150 * Math.max(0, 1 - (d / er) ** 2) ** 0.6; z += front * 22 * G(d - er * 1.05, er * 0.18); if (glow && d < er * 0.7) k = 1; }
    }
    return [x, y, z, k];
  }, putH);
  for (let i = 0; i < A.p.length; i += 3) A.p[i] += 250;
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(A.p), 3)); geo.setAttribute('aK', new T.BufferAttribute(new Float32Array(A.k), 1));
  geo.setIndex(new T.BufferAttribute(new Uint32Array(A.i), 1)); geo.computeVertexNormals(); geo.computeBoundingSphere();
  let top = 0; for (let i = 1; i < A.p.length; i += 3) top = Math.max(top, A.p[i]);
  const grp = new T.Group(); grp.add(new T.Mesh(geo, M6.tmat));
  // the sea of clouds all around, low on the water (it fades when you look from very high up)
  const cg = new T.CircleGeometry(16000, 64); cg.rotateX(-Math.PI / 2); cg.translate(0, 320, 0);
  const cl = new T.Mesh(cg, M6.cmat); cl.renderOrder = 12; grp.add(cl);
  return { obj: grp, top };
}
// The Raft (Civil War): the prison that rises out of the sea, a steel ring 170 m across whose roof opens in two like a shell
function w6Raft(T, S){
  const steel = [0.2, 0.22, 0.26], rim = [0.27, 0.29, 0.33], deck = [0.31, 0.33, 0.37], dark = [0.04, 0.04, 0.05], warm = [1.0, 0.82, 0.55], red = [1.0, 0.2, 0.12], foam = [0.8, 0.86, 0.92];
  const circ = (r, n = 56) => w6Super(0, 0, r, r, 0, n, 2);
  w6Prism(T, S, circ(104), -0.4, 0.15, foam, 0.12);
  for (let i = 0; i < 4; i++){ const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a); w6Box(S, [c * 104, 0.5, s * 104], [c * 24, 0, s * 24], [0, 1.3, 0], [-s * 5, 0, c * 5], steel, 0); }
  w6Prism(T, S, circ(85), 0, 17.5, steel, 0);
  w6Prism(T, S, circ(87.5), 17.5, 21, rim, 0);
  w6Prism(T, S, circ(72), 21, 21.4, deck, 0);
  w6Prism(T, S, circ(27, 36), 21.4, 21.6, warm, 0.6);
  w6Prism(T, S, circ(21, 36), 21.6, 21.8, dark, 0);
  for (const sg of [-1, 1]){
    const ang = 1.02, L = 36, hx = sg * 22, c = Math.cos(ang), s = Math.sin(ang);
    w6Box(S, [hx + sg * c * L / 2, 21.6 + s * L / 2, 0], [sg * c * L / 2, s * L / 2, 0], [-sg * s * 2.4, c * 2.4, 0], [0, 0, 25], steel, 0);
    for (let i = -2; i <= 2; i++) w6Box(S, [hx + sg * c * L, 22.8 + s * L, i * 9.5], [1.3, 0, 0], [0, 1.3, 0], [0, 0, 1.3], red, 1);
  }
  for (let i = 0; i < 44; i++){ const a = i / 44 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); w6Box(S, [c * 85.3, 4.2, s * 85.3], [-s * 1.7, 0, c * 1.7], [0, 1.1, 0], [c * 0.4, 0, s * 0.4], warm, 0.9); }
  for (let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2; w6Box(S, [Math.cos(a) * 79, 21.7, Math.sin(a) * 79], [0.7, 0, 0], [0, 0.3, 0], [0, 0, 0.7], [1, 1, 0.9], 1); }
  return { top: 54 };
}

/* ---- what the Mondo 616 reads: the Earth of the globe (data/world/index.json) and the hand-made sheets (luoghi616.json) ---- */
async function w6Index(force){
  if (W6.idx && !force) return W6.idx;
  const [ix, p] = await Promise.all([
    fetch('data/world/index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({})),
    W6.places ? W6.places : fetch('data/luoghi616.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : { luoghi: [] }).catch(() => ({ luoghi: [] }))]);
  W6.idx = ix || {}; W6.places = p; W6.z3k = null; return W6.idx;
}
// a place of the catalogue on the Earth with a point: it can be seen in the Mondo 616
function w6OnEarth(k){ const p = C6.data && c6Place(k); return !!(p && p.lat != null && 'rmi'.includes(p.tipo)); }
// the "3D" badge of the catalogue: the places pinned to a real building (it lights up among the 3D buildings)
function w6Keys3d(){
  if (W6.z3k) return W6.z3k;
  const s = new Set(); if (!C6.data) return s;
  for (const k of [...Object.keys(C6.data.luoghi), ...Object.keys(c6O('nuovi'))]){ const p = c6Place(k); if (p && p.lat != null && 'rmi'.includes(p.tipo) && p.prec === 'e') s.add(k); }
  return (W6.z3k = s);
}
const w6Short = n => String(n || '').split(' · ')[0];
const w6Hand = k => ((W6.places && W6.places.luoghi) || []).find(q => q.k === k) || null;
function w6Prog(f, msg){ const el = W6.el; if (!el) return; $('.w6-load .bar i', el).style.width = Math.round(clamp(f, 0, 1) * 100) + '%'; if (msg) $('.w6-load span', el).textContent = msg; }

/* ---- one canvas and one renderer, made when the Mondo 616 opens and given back when it closes ---- */
function w6Renderer(){
  if (W6.R) return;
  const T = W6.T, el = W6.el;
  const cv = document.createElement('canvas'); cv.className = 'w6-c'; cv.setAttribute('aria-label', 'Mondo 616'); el.insertBefore(cv, el.firstChild);
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: COARSE ? 'default' : 'high-performance' });
  R.setClearColor(0x05070c, 1); R.autoClear = true;
  W6.R = R; W6.cv = cv; W6.sz = null;
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (W6.cv !== cv) return; BB('mondo616-gl-perso'); if (W6.on){ w6Close(); toast('Il Mondo 616 si è interrotto: ti riporto al multiverso'); } });
  g6Input(cv);
}
function w6Release(){
  g6Release(); m6Release();
  if (W6.R){ try { W6.R.dispose(); W6.R.forceContextLoss(); } catch {} }
  if (W6.cv) W6.cv.remove();
  W6.R = null; W6.cv = null; W6.sz = null; W6.lastF = 0;
}
function w6Size(){
  const el = W6.el, w = el.clientWidth, h = el.clientHeight, d = Math.min(dprNow, COARSE ? 1.6 : 2) * (W6.slow > 1 ? 0.62 : W6.slow ? 0.8 : 1);
  if (W6.sz && W6.sz[0] === w && W6.sz[1] === h && W6.sz[2] === d) return;
  W6.sz = [w, h, d]; W6.R.setPixelRatio(d); W6.R.setSize(w, h, false); G6.dirty = 3;
  if (G6.cam){ G6.cam.aspect = w / Math.max(1, h); G6.cam.updateProjectionMatrix(); }
}
function w6Chip(t, ms){ const el = $('.w6-chip', W6.el); el.textContent = t; el.hidden = false; clearTimeout(W6.chipT); W6.chipT = setTimeout(() => { el.hidden = true; }, ms || 3400); }
function w6Prod(t){ if (!CARDS) return null; const i = CARDS.prods.findIndex(p => p[1] === t); return i >= 0 ? i : null; }
function w6Card(id){ if (!CARDS) return null; if (!W6.cmap){ W6.cmap = new Map(); CARDS.cards.forEach((c, i) => c && c.id && W6.cmap.set(c.id, i)); } const i = W6.cmap.get(id); return i == null ? null : i; }

/* ---- one frame ---- */
function w6Loop(now){
  W6.raf = 0; if (!W6.on) return;
  try { if (G6.built) g6Frame(now); } catch (e){ console.error(e); BB('mondo616-errore', String(e && e.message || e).slice(0, 120)); w6Close(); toast('Il Mondo 616 si è interrotto: ti riporto al multiverso'); return; }
  W6.raf = requestAnimationFrame(w6Loop);
}
// "Stai entrando a…": the nearest neighbourhood under you, once you are down among the buildings
function w6Hood(now){
  const nb = W6.nb; if (G6.alt > 2.2 || G6.fly || !G6.d3eff) return;
  const best = m6Hood(); if (!best || best.name === nb.cur){ nb.cand = null; return; }
  if (nb.cand !== best.name){ nb.cand = best.name; nb.ct = now; return; }
  if (now - nb.ct < 650) return;
  nb.cur = best.name; nb.cand = null;
  const el = $('.w6-sign', W6.el); $('b', el).textContent = best.name; $('i', el).textContent = best.city || '';
  el.classList.add('on'); clearTimeout(W6.signT); W6.signT = setTimeout(() => el.classList.remove('on'), 3300);
}

/* ---- the screen: the map, the controls on the right, the sheet at the bottom ---- */
function w6Dom(){
  if (W6.el) return W6.el;
  const el = document.createElement('div'); el.id = 'w6'; el.hidden = true;
  el.innerHTML = `<div class="g6-ov"></div>
    <header class="w6-top"><button class="w6-back" type="button"><svg class="i"><use href="#i-back"/></svg><span>Multiverso</span></button><div class="w6-t"><small>Terra-616</small><b>La Terra</b></div></header>
    <div class="m6-ctl"><button class="m6-3d" type="button" aria-label="Vista 3D">3D</button><button class="m6-me" type="button" aria-label="La mia posizione"><svg viewBox="0 0 24 24"><path d="M20.5 3.5 3.6 10.6c-.8.3-.7 1.4.1 1.6l6.6 1.5 1.5 6.6c.2.8 1.3.9 1.6.1z"/></svg></button></div>
    <button class="g6-comp" type="button" aria-label="Nord in alto" hidden><i>N</i></button>
    <div class="m6-scale" aria-hidden="true"><i></i><span></span></div>
    <div class="w6-sign" aria-live="polite"><small>Stai entrando a</small><b></b><i></i></div>
    <div class="w6-chip" hidden></div>
    <aside class="m6-sheet" data-d="peek">
      <div class="m6-grab"><i></i></div>
      <div class="m6-home">
        <div class="m6-sr"><label class="m6-q"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input type="search" placeholder="Cerca luoghi, titoli, città" autocomplete="off" enterkeyhint="search"></label><button class="m6-cat" type="button" aria-label="Catalogo luoghi"><svg class="i"><use href="#i-list"/></svg></button></div>
        <div class="m6-res"></div>
        <div class="g6-info"><span class="g6-st"></span><button type="button" class="g6-np" hidden></button></div>
      </div>
      <div class="w6-place" hidden></div>
    </aside>
    <div class="w6-load"><b>Terra-616</b><div class="bar"><i></i></div><span>Preparo la Terra…</span></div>
    <div class="w6-osm"></div><div class="w6-fade"></div>`;
  $('#app').insertBefore(el, $('#cardWrap'));
  W6.el = el;
  for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'click', 'dblclick']) el.addEventListener(ev, e => e.stopPropagation());
  el.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); }, { passive: false });
  $('.w6-back', el).addEventListener('click', () => { if (!W6.busy) w6Close(); });
  $('.m6-cat', el).addEventListener('click', () => c6Open(undefined, W6.uni));
  $('.g6-comp', el).addEventListener('click', () => g6North());
  $('.m6-3d', el).addEventListener('click', () => g6Toggle3d());
  $('.m6-me', el).addEventListener('click', () => g6Me());
  $('.g6-np', el).addEventListener('click', () => c6Open('np', W6.uni));
  $('.g6-ov', el).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    if (b._c) g6Pick(b._c); else if (b._drop) g6DropSheet(b._drop);
  });
  g6SheetInit();
  return el;
}

/* ---- in and out ---- */
// the Mondo 616 opens on the globe; opt.k (a catalogue place) flies straight to it
async function w6Open(opt){
  if (W6.on || W6.busy) return;
  W6.busy = true; BB('mondo616-apri');
  const el = w6Dom(); el.hidden = false; el.classList.add('loading'); w6Prog(0.03, 'Accendo il motore 3D…');
  window.__w6on = true; m3Mark(); $('#mvP').hidden = true;
  try {
    const T = await m3Load(); if (!T) throw new Error('webgl');
    W6.T = T;
    w6Prog(0.08, 'Apro il catalogo dei luoghi…');
    await Promise.all([w6Index(true), c6Load().catch(() => {})]);
    { const u = opt && opt.u || (opt && opt.k && C6.data && c6Place(opt.k) ? c6Uni(c6Place(opt.k).zona) : '616'), v = w6Has(u) ? u : '616'; if (v !== W6.uni){ W6.uni = v; G6.seen = false; } w6Name(); }
    m3Nap(); w6Renderer(); m6Start();
    W6.on = true; W6.lastF = 0;
    W6.busy = false;
    await g6Show(opt && opt.k ? { k: opt.k } : null);
    if (!W6.raf) W6.raf = requestAnimationFrame(w6Loop);
  } catch (e){
    console.error(e); BB('mondo616-errore', String(e && e.message || e).slice(0, 100));
    W6.busy = false; w6Close();
    toast(e && e.message === 'webgl' ? 'Per il Mondo 616 serve la grafica 3D, che qui non è disponibile' : 'Non riesco ad aprire il Mondo 616 adesso');
  } finally { W6.busy = false; }
}
function w6Name(){ const el = W6.el, U = w6U(); if (!el) return; $('.w6-t small', el).textContent = U.nome; $('.w6-load b', el).textContent = U.nome; el.dataset.u = U.uc; $('.m6-q input', el).placeholder = 'Cerca luoghi, titoli, città'; }
function w6Fade(on){ const f = W6.el && $('.w6-fade', W6.el); if (f) f.classList.toggle('on', !!on); return new Promise(r => setTimeout(r, on ? 260 : 0)); }
function w6Close(){
  W6.on = false; if (W6.raf) cancelAnimationFrame(W6.raf); W6.raf = 0;
  G6.ptrs.clear(); G6.g = null; G6.fly = null; G6.rot = null; G6.keys.clear();
  if (W6.el){ W6.el.hidden = true; W6.el.classList.remove('loading'); g6SheetHome(true); $('.w6-sign', W6.el).classList.remove('on'); $('.w6-fade', W6.el).classList.remove('on'); }
  try { w6Release(); } catch {}
  window.__w6on = false; m3Mark();
  if (MV.on){ if (MV.sel) $('#mvP').hidden = false; mvKick(); }
  schedule();
}
window.__w6 = W6; window.__w6open = w6Open; // for the tests in the sandbox
// keys: arrows to move, + and - to zoom, shift+arrows to turn and tilt, N for north, Esc to leave (before any other key handler)
window.addEventListener('keydown', e => {
  if (!W6.on || !$('#cardWrap').hidden || C6.on) return;
  const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable) || e.metaKey || e.ctrlKey){ if (e.key === 'Escape' && t && t.tagName === 'INPUT'){ t.blur(); g6SheetHome(); } return; }
  if (e.key === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); if (W6.place) g6SheetHome(); else if (!W6.busy) w6Close(); return; }
  if (g6Key(e, true)) e.preventDefault();
  e.stopImmediatePropagation();
}, true);
window.addEventListener('keyup', e => { if (W6.on) g6Key(e, false); }, true);
window.addEventListener('blur', () => G6.keys.clear());

/* ---- 95-m6.js ---- */
/* ================= Mondo 616 come le Mappe del telefono: i tasselli. La base è OpenStreetMap in tasselli vettoriali
   (OpenFreeMap, schema OpenMapTiles, livelli 0–14), chiesti solo per la parte di Terra sullo schermo, mentre ci si muove.
   Un lavoratore a parte (Web Worker) li scarica, li legge, li dipinge in quadrati da 512 px (terra, acqua, parchi,
   strade con i nomi, palazzi visti dall'alto) e alza i palazzi veri in 3D; qui si stendono sul globo e si disegnano.
   Le funzioni m6Pbf … m6Wmain girano nel lavoratore (il loro testo diventa il suo programma): non usano nient'altro. ================= */
// a vector tile (protobuf): layers → features with their tags; the geometry is read only when needed
function m6Pbf(b){
  let p = 0;
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), td = new TextDecoder();
  const vi = () => { let c = b[p++], r = c & 127; if (c < 128) return r; c = b[p++]; r |= (c & 127) << 7; if (c < 128) return r; c = b[p++]; r |= (c & 127) << 14; if (c < 128) return r; c = b[p++]; r |= (c & 127) << 21; if (c < 128) return r; let m = 268435456; do { c = b[p++]; r += (c & 127) * m; m *= 128; } while (c & 128); return r; };
  const skip = w => { if (w === 0) vi(); else if (w === 1) p += 8; else if (w === 2) p += vi(); else if (w === 5) p += 4; else throw new Error('pbf'); };
  const str = () => { const n = vi(), s = td.decode(b.subarray(p, p + n)); p += n; return s; };
  const L = {};
  while (p < b.length){
    const t = vi();
    if (t >> 3 !== 3 || (t & 7) !== 2){ skip(t & 7); continue; }
    const end = vi() + p, lay = { name: '', ext: 4096, keys: [], vals: [], fs: [] };
    while (p < end){
      const u = vi(), f = u >> 3;
      if (f === 1) lay.name = str();
      else if (f === 5) lay.ext = vi();
      else if (f === 3) lay.keys.push(str());
      else if (f === 4){
        const e2 = vi() + p; let v = null;
        while (p < e2){ const q = vi(), g = q >> 3; if (g === 1) v = str(); else if (g === 2){ v = dv.getFloat32(p, true); p += 4; } else if (g === 3){ v = dv.getFloat64(p, true); p += 8; } else if (g === 4 || g === 5) v = vi(); else if (g === 6){ const n = vi(); v = n % 2 ? -(n + 1) / 2 : n / 2; } else if (g === 7) v = !!vi(); else skip(q & 7); }
        lay.vals.push(v);
      } else if (f === 2){
        const e2 = vi() + p, ft = { type: 0, tags: null, g0: 0, g1: 0, gm: null };
        while (p < e2){ const q = vi(), g = q >> 3; if (g === 2){ const e3 = vi() + p, tg = []; while (p < e3) tg.push(vi()); ft.tags = tg; } else if (g === 3) ft.type = vi(); else if (g === 4){ const n = vi(); ft.g0 = p; ft.g1 = p + n; p += n; } else skip(q & 7); }
        lay.fs.push(ft);
      } else skip(u & 7);
    }
    L[lay.name] = lay; p = end;
  }
  return { b, L };
}
// the tags of a feature as an object
function m6P(lay, f){ const o = {}, t = f.tags; if (t) for (let i = 0; i < t.length; i += 2) o[lay.keys[t[i]]] = lay.vals[t[i + 1]]; return o; }
// the geometry: rings / lines / points as small integer arrays, with their box (kept: overzoomed squares reuse it)
function m6G(d, f){
  if (f.gm) return f.gm;
  const b = d.b, e = f.g1, rs = []; let p = f.g0, x = 0, y = 0, cur = null, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const vi = () => { let c = b[p++], r = c & 127; if (c < 128) return r; c = b[p++]; r |= (c & 127) << 7; if (c < 128) return r; c = b[p++]; r |= (c & 127) << 14; if (c < 128) return r; c = b[p++]; r |= (c & 127) << 21; if (c < 128) return r; c = b[p++]; r |= (c & 15) << 28; return r >>> 0; };
  while (p < e){
    const c = vi(), id = c & 7, n = c >>> 3;
    if (id === 1 || id === 2){
      for (let i = 0; i < n; i++){
        const dx = vi(), dy = vi(); x += (dx >>> 1) ^ -(dx & 1); y += (dy >>> 1) ^ -(dy & 1);
        if (id === 1 && (f.type !== 1 || !cur)){ cur = []; rs.push(cur); }
        cur.push(x, y); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  const out = rs.map(r => { const a = new Int16Array(r.length); for (let i = 0; i < r.length; i++) a[i] = Math.max(-32000, Math.min(32000, r[i])); return a; });
  return (f.gm = { rs: out, bb: [x0, y0, x1, y1] });
}
// rings into polygons: an outer ring (clockwise on the tile, y down) and the holes after it
function m6Polys(rs){
  const out = []; let cur = null;
  for (const r of rs){
    if (r.length < 6) continue;
    let a = 0; const n = r.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) a += r[2 * j] * r[2 * i + 1] - r[2 * i] * r[2 * j + 1];
    if (a > 0 || !cur){ cur = [r]; out.push(cur); } else cur.push(r);
  }
  return out;
}
// a ring cut to the square [lo, hi] (so that the buildings of two squares never overlap)
function m6Clip(r, lo, hi){
  let pts = r;
  for (let e = 0; e < 4; e++){
    const n = pts.length / 2; if (!n) break;
    const out = [], ax = e & 1, lim = e < 2 ? lo : hi;
    for (let i = 0; i < n; i++){
      const j = (i + n - 1) % n, px = pts[2 * j], py = pts[2 * j + 1], cx = pts[2 * i], cy = pts[2 * i + 1];
      const pv = ax ? py : px, cv = ax ? cy : cx, pin = e < 2 ? pv >= lim : pv <= lim, cin = e < 2 ? cv >= lim : cv <= lim;
      if (cin !== pin){ const t = (lim - pv) / (cv - pv); out.push(px + (cx - px) * t, py + (cy - py) * t); }
      if (cin) out.push(cx, cy);
    }
    pts = out;
  }
  return pts;
}
// a square of the map painted: m = { z, x, y (the square), dz, dx, dy (the tile with the data), px, lat }
function m6Raster(ctx, d, m){
  const pal = m.pal, K = c => (pal && pal[c]) || c; // m.pal: the colours of another Earth, by the 616's
  const PX = m.px, s = m.z - m.dz, S = Math.pow(2, s), L = d.L, Z = m.z;
  const mpp = 40075016.686 * Math.cos(m.lat * Math.PI / 180) / (PX * Math.pow(2, Z)); // metres per pixel
  const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  let kk = 1, ox = 0, oy = 0, vx0 = 0, vy0 = 0, vx1 = 0, vy1 = 0;
  const use = lay => { const E = lay.ext || 4096; kk = PX * S / E; ox = (m.x - m.dx * S) * E / S; oy = (m.y - m.dy * S) * E / S; const pad = 24 / kk; vx0 = ox - pad; vy0 = oy - pad; vx1 = ox + E / S + pad; vy1 = oy + E / S + pad; ctx.setTransform(kk, 0, 0, kk, -ox * kk, -oy * kk); };
  const vis = bb => !(bb[2] < vx0 || bb[0] > vx1 || bb[3] < vy0 || bb[1] > vy1);
  const path = (rs, close) => { for (const r of rs){ if (r.length < 4) continue; ctx.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) ctx.lineTo(r[i], r[i + 1]); if (close) ctx.closePath(); } };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = K('#1c212d'); ctx.fillRect(0, 0, PX, PX);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // areas: one colour per class, in order
  const fills = (name, colOf) => {
    const lay = L[name]; if (!lay) return; use(lay);
    const B = new Map();
    for (const f of lay.fs){ if (f.type !== 3) continue; const c = colOf(m6P(lay, f)); if (!c) continue; const g = m6G(d, f); if (!vis(g.bb)) continue; let a = B.get(c); if (!a) B.set(c, a = []); a.push(g.rs); }
    for (const [c, list] of B){ ctx.fillStyle = K(c); ctx.beginPath(); for (const rs of list) path(rs, true); ctx.fill(); }
  };
  fills('landcover', p => ({ wood: '#1b3025', forest: '#1b3025', grass: '#1d3228', wetland: '#1a2c2e', farmland: '#1e2629', sand: '#36322b', ice: '#aeb9c6', rock: '#272a32' })[p.class]);
  fills('landuse', p => ({ residential: '#1f2431', suburb: '#1f2431', neighbourhood: '#1f2431', commercial: '#25253a', retail: '#25253a', industrial: '#22252f', railway: '#22252f', garages: '#22252f', cemetery: '#1e3128', hospital: '#2b2232', school: '#28263a', university: '#28263a', college: '#28263a', kindergarten: '#28263a', stadium: '#1f3a2b', pitch: '#1f3a2b', playground: '#1f3a2b', track: '#1f3a2b', theme_park: '#2a2538', zoo: '#1f3a2b', military: '#262428', dam: '#2a2f3a' })[p.class]);
  fills('park', p => Z < 8 && p.class !== 'national_park' ? null : '#1d3a2a');
  // a country that is not on the real map: its land, under the streets
  const lx = lo => ((lo + 180) / 360 * Math.pow(2, Z) - m.x) * PX, ly = la => { const q = Math.sin(la * Math.PI / 180); return ((0.5 - Math.log((1 + q) / (1 - q)) / (4 * Math.PI)) * Math.pow(2, Z) - m.y) * PX; };
  const shape = g => { ctx.beginPath(); for (let i = 0; i < g.p.length; i += 2){ const x = lx(g.p[i]), y = ly(g.p[i + 1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); };
  for (const g of m.geo || []){ ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = g.a || 1; ctx.fillStyle = g.f; shape(g); ctx.fill(); ctx.globalAlpha = 1; }
  fills('water', p => p.brunnel === 'tunnel' ? null : '#0d2a3f');
  // an old atlas: the coast drawn twice, as engravers did, and the grid of the parallels and meridians
  if (m.atl){
    const lay = L.water; if (lay){ use(lay); for (const [w, c] of [[7, 'rgba(226,240,220,.28)'], [3.4, 'rgba(232,244,226,.4)'], [1.1, '#3f7f7c']]){ ctx.strokeStyle = c; ctx.lineWidth = w / kk; ctx.beginPath(); for (const f of lay.fs){ if (f.type !== 3) continue; const g = m6G(d, f); if (vis(g.bb)) path(g.rs, true); } ctx.stroke(); } }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (Z <= 9){ const st = Z <= 3 ? 15 : Z <= 5 ? 5 : Z <= 7 ? 2 : 1, n = Math.pow(2, Z); ctx.strokeStyle = 'rgba(120,84,48,.3)'; ctx.lineWidth = 1; ctx.beginPath();
      const l0 = m.x / n * 360 - 180, l1 = (m.x + 1) / n * 360 - 180; for (let lo = Math.ceil(l0 / st) * st; lo <= l1; lo += st){ ctx.moveTo(lx(lo), 0); ctx.lineTo(lx(lo), PX); }
      for (let la = -80; la <= 80; la += st){ const y = ly(la); if (y >= 0 && y <= PX){ ctx.moveTo(0, y); ctx.lineTo(PX, y); } } ctx.stroke(); }
    let h = (m.x * 73856093 ^ m.y * 19349663 ^ Z * 83492791) >>> 0; const rn = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
    for (let i = 0; i < 260; i++){ ctx.fillStyle = i % 3 ? 'rgba(96,62,28,.07)' : 'rgba(255,250,232,.16)'; const r = 0.6 + rn() * rn() * 2.2; ctx.fillRect(rn() * PX, rn() * PX, r, r); }
  }
  // rivers and canals
  if (L.waterway && Z >= 8){ const lay = L.waterway; use(lay); ctx.strokeStyle = K('#0d2a3f');
    for (const f of lay.fs){ if (f.type !== 2) continue; const p = m6P(lay, f); if (p.brunnel === 'tunnel') continue; const g = m6G(d, f); if (!vis(g.bb)) continue; const w = p.class === 'river' ? lerp(1, 3, (Z - 8) / 6) : Z >= 13 ? 1.2 : 0; if (!w) continue; ctx.lineWidth = Math.max(w, (p.class === 'river' ? 30 : 6) / mpp) / kk; ctx.beginPath(); path(g.rs, false); ctx.stroke(); } }
  fills('aeroway', p => p.class === 'runway' ? '#2e3442' : p.class === 'taxiway' ? '#2a2f3c' : p.class === 'aerodrome' ? '#22262f' : p.class === 'helipad' ? '#2e3442' : null);
  if (L.aeroway && Z >= 11){ const lay = L.aeroway; use(lay); ctx.strokeStyle = K('#323849');
    for (const f of lay.fs){ if (f.type !== 2) continue; const p = m6P(lay, f); const g = m6G(d, f); if (!vis(g.bb)) continue; ctx.lineWidth = Math.max(p.class === 'runway' ? 3 : 1.2, (p.class === 'runway' ? 45 : 18) / mpp) / kk; ctx.beginPath(); path(g.rs, false); ctx.stroke(); } }
  // buildings seen from above
  if (L.building && Z >= 14){ const lay = L.building; use(lay); ctx.fillStyle = K('#283044'); ctx.beginPath(); let any = false;
    for (const f of lay.fs){ if (f.type !== 3) continue; const g = m6G(d, f); if (!vis(g.bb)) continue; path(g.rs, true); any = true; }
    if (any){ ctx.fill(); if (Z >= 16){ ctx.strokeStyle = K('#353f56'); ctx.lineWidth = 1 / kk; ctx.stroke(); } } }
  // streets: [order, width in metres, min px far, min px near, fill, casing]
  const RS = { motorway: [0, 24, 1.3, 5, '#d69a58', '#5c3d22'], trunk: [1, 21, 1.1, 4.5, '#c4874a', '#4f3720'], primary: [2, 18, 0.9, 4, '#a08a68', '#2a2620'], secondary: [3, 15, 0.7, 3.5, '#6f7a91', '#161a24'], tertiary: [4, 12, 0.6, 3, '#606a80', '#161a24'],
    minor: [5, 9, 0.5, 2.4, '#4f596d', '#141822'], busway: [5, 9, 0.5, 2.4, '#4f596d', '#141822'], service: [6, 5, 0.4, 1.5, '#454e61', '#141822'], raceway: [6, 8, 0.5, 2, '#4f596d', null], track: [7, 3, 0.5, 1, '#4a5263', null], path: [7, 2.5, 0.6, 1, '#5a637a', null],
    rail: [8, 3, 0.6, 1.4, '#6d717f', null], transit: [8, 3, 0.6, 1.4, '#6d717f', null], ferry: [9, 2, 0.8, 1, '#2f5a7a', null] };
  const roads = L.transportation;
  if (roads){
    use(roads);
    const lists = [[], [], []]; // tunnels, ground, bridges
    for (const f of roads.fs){
      if (f.type !== 2) continue;
      const p = m6P(roads, f), cls = String(p.class || '').replace(/_construction$/, ''), st = RS[cls]; if (!st) continue;
      const g = m6G(d, f); if (!vis(g.bb)) continue;
      lists[p.brunnel === 'tunnel' ? 0 : p.brunnel === 'bridge' ? 2 : 1].push([st, g.rs, p.ramp ? 0.75 : 1, cls]);
    }
    const width = (st, f) => Math.max(lerp(st[2], st[3], (Z - 7) / 8), st[1] / mpp) * f;
    for (let li = 0; li < 3; li++){
      const list = lists[li].sort((a, b) => b[0][0] - a[0][0]);
      ctx.globalAlpha = li === 0 ? 0.45 : 1;
      let i = 0;
      while (i < list.length){
        let j = i; while (j < list.length && list[j][0] === list[i][0]) j++;
        const st = list[i][0], grp = list.slice(i, j);
        if (st[5] && Z >= 11){ ctx.strokeStyle = K(li === 2 ? '#0b0e15' : st[5]); for (const q of grp){ ctx.lineWidth = (width(st, q[2]) + (Z >= 15 ? 2.6 : 1.8)) / kk; ctx.beginPath(); path(q[1], false); ctx.stroke(); } }
        ctx.strokeStyle = K(st[4]);
        if (st[0] === 8){ ctx.setLineDash([]); }
        for (const q of grp){ ctx.lineWidth = width(st, q[2]) / kk; if (st[0] === 7) ctx.setLineDash([2.2 / kk, 2.2 / kk]); else if (st[0] === 9) ctx.setLineDash([5 / kk, 4 / kk]); ctx.beginPath(); path(q[1], false); ctx.stroke(); }
        if (st[0] === 8 && Z >= 12){ ctx.strokeStyle = K('#2a2d38'); ctx.setLineDash([3 / kk, 5 / kk]); for (const q of grp){ ctx.lineWidth = width(st, q[2]) * 0.45 / kk; ctx.beginPath(); path(q[1], false); ctx.stroke(); } }
        ctx.setLineDash([]);
        i = j;
      }
    }
    ctx.globalAlpha = 1;
  }
  // borders
  if (L.boundary){ const lay = L.boundary; use(lay);
    for (const lv of [4, 2]){ ctx.strokeStyle = K(lv === 2 ? '#9a8cb2' : '#5c566f'); ctx.lineWidth = (lv === 2 ? 1.5 : 1) / kk; ctx.setLineDash(lv === 2 ? [] : [4 / kk, 3 / kk]); ctx.beginPath();
      for (const f of lay.fs){ if (f.type !== 2) continue; const p = m6P(lay, f); if (p.maritime || +p.admin_level !== lv) continue; const g = m6G(d, f); if (!vis(g.bb)) continue; path(g.rs, false); }
      ctx.stroke(); }
    ctx.setLineDash([]); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const g of m.geo || []){ if (!g.s) continue; shape(g); ctx.strokeStyle = g.s; ctx.globalAlpha = 0.28; ctx.lineWidth = g.w * 4; ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = g.w; ctx.setLineDash(g.d || []); ctx.stroke(); ctx.setLineDash([]);
    if (g.mt && Z >= 7 && Z <= 12){ const k = 11 + (Z - 7) * 4.5; for (let i = 0; i < g.mt.length; i += 2){ const x = lx(g.mt[i]), y = ly(g.mt[i + 1]); if (x < -40 || x > PX + 40 || y < -40 || y > PX + 40) continue; const q = k * (0.8 + ((i * 37) % 11) / 18); ctx.beginPath(); ctx.moveTo(x - q, y); ctx.lineTo(x - q * 0.1, y - q * 1.25); ctx.lineTo(x + q, y); ctx.fillStyle = 'rgba(214,200,156,.95)'; ctx.fill(); ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.beginPath(); for (let h = 1; h < 5; h++){ ctx.moveTo(x - q * 0.1 + q * 0.22 * h, y - q * 1.25 * (1 - h * 0.2)); ctx.lineTo(x + q * 0.04 + q * 0.16 * h, y); } ctx.lineWidth = 0.8; ctx.stroke(); } } }
  // names of the streets, along the straightest stretch of each one
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const placed = [], nameOf = p => p['name:it'] || p.name_int || p.name || '';
  const tn = L.transportation_name;
  if (tn && Z >= 13 && !m.mute){
    const E = tn.ext || 4096, k2 = PX * S / E, o2x = (m.x - m.dx * S) * E / S, o2y = (m.y - m.dy * S) * E / S;
    const fs = Z >= 17 ? 13 : Z >= 15 ? 12 : 11, rank = { motorway: 0, trunk: 1, primary: 2, secondary: 3, tertiary: 4, minor: 5, service: 6, path: 7, track: 7 };
    ctx.font = m.atl ? `italic 600 ${fs + 1}px Georgia, "Times New Roman", serif` : `600 ${fs}px -apple-system, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const feats = [];
    for (const f of tn.fs){ if (f.type !== 2) continue; const p = m6P(tn, f), r = rank[p.class]; if (r == null) continue; if ((r >= 5 && Z < 15) || (r >= 6 && Z < 17) || (r >= 3 && Z < 14)) continue; const nm = nameOf(p); if (!nm) continue; feats.push([r, nm, f]); }
    feats.sort((a, b) => a[0] - b[0]);
    for (const [, nm, f] of feats){
      const g = m6G(d, f), tw = ctx.measureText(nm).width + 14;
      for (const r of g.rs){
        // the longest run of nearly straight segments
        let best = null, bl = 0, i0 = 0, run = 0, a0 = null;
        const n = r.length / 2, P = i => [(r[2 * i] - o2x) * k2, (r[2 * i + 1] - o2y) * k2];
        for (let i = 1; i < n; i++){
          const A = P(i - 1), B = P(i), a = Math.atan2(B[1] - A[1], B[0] - A[0]), l = Math.hypot(B[0] - A[0], B[1] - A[1]);
          if (a0 != null && Math.abs(Math.atan2(Math.sin(a - a0), Math.cos(a - a0))) < 0.2){ run += l; } else { i0 = i - 1; run = l; a0 = a; }
          if (run > bl){ bl = run; best = [i0, i]; }
        }
        if (!best || bl < tw) continue;
        const A = P(best[0]), B = P(best[1]), cx = (A[0] + B[0]) / 2, cy = (A[1] + B[1]) / 2;
        let ang = Math.atan2(B[1] - A[1], B[0] - A[0]); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
        const hw = tw / 2 * Math.abs(Math.cos(ang)) + fs * 0.6 * Math.abs(Math.sin(ang)), hh = tw / 2 * Math.abs(Math.sin(ang)) + fs * 0.6 * Math.abs(Math.cos(ang));
        if (cx - hw < 1 || cx + hw > PX - 1 || cy - hh < 1 || cy + hh > PX - 1) continue;
        if (placed.some(q => (Math.abs(q[0] - cx) < q[2] + hw && Math.abs(q[1] - cy) < q[3] + hh) || (q[4] === nm && Math.hypot(q[0] - cx, q[1] - cy) < 220))) continue;
        placed.push([cx, cy, hw, hh, nm]);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
        ctx.lineWidth = 3; ctx.strokeStyle = K('rgba(12,15,22,.92)'); ctx.strokeText(nm, 0, 0.5); ctx.fillStyle = K('#d6dce8'); ctx.fillText(nm, 0, 0.5);
        ctx.restore();
        break;
      }
    }
  }
  // the names that stay upright on the screen (cities, neighbourhoods, seas): handed back, not painted
  const labs = [];
  for (const nm of ['place', 'water_name']){
    const lay = L[nm]; if (!lay) continue;
    const E = lay.ext || 4096, k2 = S / E, o2x = (m.x - m.dx * S) * E / S, o2y = (m.y - m.dy * S) * E / S;
    for (const f of lay.fs){
      if (f.type !== 1) continue;
      const p = m6P(lay, f), name = nameOf(p); if (!name) continue;
      const g = m6G(d, f), r = g.rs[0]; if (!r) continue;
      const u = (r[0] - o2x) * k2, v = (r[1] - o2y) * k2; if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
      labs.push([name, nm === 'water_name' ? 'water:' + (p.class || '') : String(p.class || ''), +p.rank || 0, u, v, p.capital ? 1 : 0]);
    }
  }
  return labs;
}
// the real buildings of a z14 tile in 3D: walls and flat roofs, in metres around the middle of the tile (x east, y up, z south)
// m.pts: places to light up ({ i, u, v, g }) and models that replace a building ({ i, u, v, model: 1 })
function m6Bld(d, m, SU){
  const lay = d.L.building; if (!lay) return { n: 0, hits: [] };
  const E = lay.ext || 4096, sc = m.wm / E, H = E / 2;
  const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
  const pip = (r, x, y) => { let ins = false; const n = r.length / 2; for (let p = 0, q = n - 1; p < n; q = p++){ const xp = r[2 * p], yp = r[2 * p + 1], xq = r[2 * q], yq = r[2 * q + 1]; if ((yp > y) !== (yq > y) && x < (xq - xp) * (y - yp) / (yq - yp) + xp) ins = !ins; } return ins; };
  const area = r => { let a = 0; const n = r.length / 2; for (let i = 0; i < n; i++){ const j = (i + 1) % n; a += r[2 * i] * r[2 * j + 1] - r[2 * j] * r[2 * i + 1]; } return a; };
  const polys = [];
  for (const f of lay.fs){
    if (f.type !== 3) continue;
    const pr = m6P(lay, f); if (pr.hide_3d) continue;
    const h = Math.max(2.5, +pr.render_height || 6), mh = Math.max(0, Math.min(+pr.render_min_height || 0, h - 0.6));
    for (const poly of m6Polys(m6G(d, f).rs)){
      const rings = []; let ok = true;
      for (let ri = 0; ri < poly.length; ri++){ const c = m6Clip(Array.from(poly[ri]), 0, E); if (c.length < 6){ if (!ri){ ok = false; break; } continue; } rings.push(c); }
      if (!ok || !rings.length) continue;
      const o = rings[0]; let cx = 0, cy = 0; for (let i = 0; i < o.length; i += 2){ cx += o[i]; cy += o[i + 1]; } cx /= o.length / 2; cy /= o.length / 2;
      polys.push({ rings, h, mh, cx, cy, g: 0, skip: (m.clr || []).some(c => Math.hypot(cx / E - c[0], cy / E - c[1]) < c[2]), A: Math.abs(area(o)) });
    }
  }
  // the places: the building they stand in (or the nearest within 25 m), and the buildings a model takes the place of
  const hits = [];
  for (const q of m.pts || []){
    const x = q.u * E, y = q.v * E, inside = polys.filter(pg => x >= 0 && x <= E && y >= 0 && y <= E && pip(pg.rings[0], x, y));
    if (q.model){
      if (!inside.length) { hits.push({ i: q.i, h: 0 }); continue; }
      const main = inside.reduce((a, b) => b.A > a.A ? b : a);
      for (const pg of polys) if (pg === main || inside.includes(pg) || pip(main.rings[0], pg.cx, pg.cy)) pg.skip = true;
      const r = main.rings[0], fp = new Float32Array(r.length); for (let i = 0; i < r.length; i += 2){ fp[i] = (r[i] - H) * sc; fp[i + 1] = (r[i + 1] - H) * sc; }
      hits.push({ i: q.i, h: Math.max(...inside.map(pg => pg.h)), fp });
      continue;
    }
    let list = inside;
    if (!list.length){ let best = null, bd = 25 / sc; for (const pg of polys){ const dd = Math.hypot(pg.cx - x, pg.cy - y); if (dd < bd){ bd = dd; best = pg; } } if (best) list = [best]; }
    for (const pg of list) pg.g = q.g;
    hits.push({ i: q.i, h: list.length ? Math.max(...list.map(pg => pg.h)) : 0 });
  }
  // the meshes
  let nv = 0, ni = 0;
  for (const pg of polys){ if (pg.skip) continue; let n = 0; for (const r of pg.rings) n += r.length / 2; nv += 2 * n; ni += 6 * n + 3 * n; }
  const P = new Float32Array(nv * 3), K = new Float32Array(nv), G = new Float32Array(nv), I = new Uint32Array(ni);
  let v = 0, ii = 0;
  class V2 { constructor(x, y){ this.x = x; this.y = y; } equals(o){ return o.x === this.x && o.y === this.y; } }
  for (const pg of polys){
    if (pg.skip) continue;
    const rm = pg.rings.map((r, ri) => {
      const o = new Float32Array(r.length); for (let i = 0; i < r.length; i += 2){ o[i] = (r[i] - H) * sc; o[i + 1] = (r[i + 1] - H) * sc; }
      const a = area(o); if ((ri === 0 && a > 0) || (ri > 0 && a < 0)){ const n = o.length / 2, w = new Float32Array(o.length); for (let i = 0; i < n; i++){ w[2 * i] = o[2 * (n - 1 - i)]; w[2 * i + 1] = o[2 * (n - 1 - i) + 1]; } return w; }
      return o;
    });
    const kk = Math.floor(pg.h * 4) + Math.min(0.999, hash(rm[0][0], rm[0][1])), base = [];
    for (const r of rm){
      const n = r.length / 2, b = v; base.push(b);
      for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++){ P[3 * v] = r[2 * i]; P[3 * v + 1] = s ? pg.h : pg.mh; P[3 * v + 2] = r[2 * i + 1]; K[v] = kk; G[v] = pg.g; v++; }
      for (let i = 0; i < n; i++){ const j = (i + 1) % n; I[ii++] = b + i; I[ii++] = b + j; I[ii++] = b + n + j; I[ii++] = b + i; I[ii++] = b + n + j; I[ii++] = b + n + i; }
    }
    // the roof
    const o = rm[0], n0 = o.length / 2;
    let tris = null;
    if (SU) try {
      const ct = [], hs = []; for (let i = 0; i < n0; i++) ct.push(new V2(o[2 * i], o[2 * i + 1]));
      for (let ri = 1; ri < rm.length; ri++){ const r = rm[ri], h = []; for (let i = 0; i < r.length / 2; i++) h.push(new V2(r[2 * i], r[2 * i + 1])); hs.push(h); }
      tris = SU.triangulateShape(ct, hs);
    } catch { tris = null; }
    if (!tris){ tris = []; for (let i = 1; i < n0 - 1; i++) tris.push([0, i, i + 1]); }
    const at = q => { let ri = 0; while (ri < rm.length - 1 && q >= rm[ri].length / 2){ q -= rm[ri].length / 2; ri++; } return [ri, q]; };
    for (const t of tris){
      const [ra, qa] = at(t[0]), [rb, qb] = at(t[1]), [rc, qc] = at(t[2]);
      let A = base[ra] + rm[ra].length / 2 + qa, B = base[rb] + rm[rb].length / 2 + qb, C = base[rc] + rm[rc].length / 2 + qc;
      const ar = (P[3 * B] - P[3 * A]) * (P[3 * C + 2] - P[3 * A + 2]) - (P[3 * C] - P[3 * A]) * (P[3 * B + 2] - P[3 * A + 2]);
      if (ar > 0){ const s = B; B = C; C = s; }
      if (ii + 3 <= I.length){ I[ii++] = A; I[ii++] = B; I[ii++] = C; }
    }
  }
  return { n: v, p: P.subarray(0, v * 3), k: K.subarray(0, v), g: G.subarray(0, v), i: I.slice(0, ii), hits };
}
// the worker itself: tiles fetched once and kept a little (the overzoomed squares and the buildings reuse them)
async function m6Wmain(W, threeUrl){
  let SU = null;
  try { SU = (await import(threeUrl)).ShapeUtils; } catch {}
  const cache = new Map(), dead = new Set();
  const data = url => {
    let c = cache.get(url);
    if (!c){
      c = { p: fetch(url).then(async r => {
        if (r.status === 404 || r.status === 204) return { b: new Uint8Array(0), L: {} };
        if (!r.ok) throw new Error('http ' + r.status);
        let b = new Uint8Array(await r.arrayBuffer());
        if (b[0] === 0x1f && b[1] === 0x8b && typeof DecompressionStream !== 'undefined') b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
        return m6Pbf(b);
      }), t: 0 };
      cache.set(url, c);
      c.p.catch(() => cache.delete(url));
      if (cache.size > 14){ let old = null; for (const [k, v] of cache) if (k !== url && (!old || v.t < old[1].t)) old = [k, v]; if (old) cache.delete(old[0]); }
    }
    c.t = performance.now();
    return c.p;
  };
  W.postMessage({ ready: 1, oc: typeof OffscreenCanvas !== 'undefined', su: !!SU });
  W.onmessage = async e => {
    const m = e.data;
    if (m.kind === 'cancel'){ dead.add(m.id); return; }
    try {
      const d = await data(m.url);
      if (dead.has(m.id)){ dead.delete(m.id); W.postMessage({ id: m.id, gone: 1 }); return; }
      if (m.kind === 'ras'){
        const cv = new OffscreenCanvas(m.px, m.px), labs = m6Raster(cv.getContext('2d'), d, m), bmp = cv.transferToImageBitmap();
        W.postMessage({ id: m.id, bmp, labs }, [bmp]);
      } else if (m.kind === 'bld'){
        const r = m6Bld(d, m, SU);
        W.postMessage(Object.assign({ id: m.id }, r), r.n ? [r.p.buffer, r.k.buffer, r.g.buffer, r.i.buffer] : []);
      }
    } catch (err){ W.postMessage({ id: m.id, err: String(err && err.message || err) }); }
  };
}

/* ---- the tiles on this side: which squares are on screen, asked to the worker, laid on the globe ---- */
const M6 = { wk: null, ok: false, oc: true, local: false, url: '', seq: 0, cb: new Map(), tex: new Map(), leaf: new Map(), bld: new Map(), box: new Map(), up: [], frame: 0,
  fly: 0, flyB: 0, leaves: [], ph: new Map(), free: new Map(), fh: new Map(), fmat: null, cities: new Map(), u: null, bmat: null, smat: null, dmat: null, fr: null, pm: null, sph: null, fogFar: Infinity, an: 4, bad: 0, lastNet: 0 };
const M6_PX = 512, M6_DZ = 14, M6_ZMAX = 18, M6_RM = 6371000;
const M6_URL0 = 'https://tiles.openfreemap.org/planet/20261115_080022_pt/{z}/{x}/{y}.pbf';
const m6Lon = (x, z) => x / Math.pow(2, z) * 360 - 180;
const m6Lat = (y, z) => Math.atan(Math.sinh(Math.PI - 2 * Math.PI * y / Math.pow(2, z))) * 180 / Math.PI;
const m6TX = (lon, z) => (lon + 180) / 360 * Math.pow(2, z);
const m6TY = (lat, z) => { const s = Math.sin(clamp(lat, -85.0511, 85.0511) * Math.PI / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * Math.pow(2, z); };
const m6TileUrl = (z, x, y) => M6.url.replace('{z}', z).replace('{x}', x).replace('{y}', y);
// where the tiles are: the address of this week's map (asked to OpenFreeMap once a week; offline, the last one known)
async function m6Url(){
  try { const o = localStorage.getItem('stl-tiles-url'); if (o) return o; } catch {}
  let c = null; try { c = JSON.parse(localStorage.getItem('stl-tiles-tj') || 'null'); } catch {}
  if (c && c.u && Date.now() - c.t < 7 * 86400000) return c.u;
  try {
    const j = await Promise.race([fetch('https://tiles.openfreemap.org/planet', { cache: 'no-cache' }).then(r => r.json()), new Promise((_, no) => setTimeout(() => no('lento'), 5000))]);
    const u = j && j.tiles && j.tiles[0]; if (u){ try { localStorage.setItem('stl-tiles-tj', JSON.stringify({ u, t: Date.now() })); } catch {} return u; }
  } catch {}
  return c && c.u ? c.u : M6_URL0;
}
// the worker: its program is the text of the functions above
function m6Start(){
  if (M6.wk || M6.local) return;
  m6Url().then(u => { M6.url = /^https?:/.test(u) ? u : u.startsWith('/') ? location.origin + u : new URL('.', location.href).href + u; G6.dirty = 3; });
  try {
    const src = [m6Pbf, m6P, m6G, m6Polys, m6Clip, m6Raster, m6Bld, m6Wmain].map(f => f.toString()).join('\n') + `\nm6Wmain(self, ${JSON.stringify(M3_SRC[0])});`;
    const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), { type: 'module' });
    w.onmessage = e => m6Back(e.data);
    w.onerror = e => { console.error('m6 worker', e && e.message); if (!M6.ok){ BB('mondo616-worker', String(e && e.message || '').slice(0, 80)); m6Local(); } };
    M6.wk = w;
    setTimeout(() => { if (!M6.ok && M6.wk === w) m6Local(); }, 6000);
  } catch (e){ m6Local(); }
}
// no worker (or no drawing in it): the same work here, one tile at a time
function m6Local(){
  if (M6.local) return;
  if (M6.wk){ try { M6.wk.terminate(); } catch {} M6.wk = null; }
  M6.local = true; M6.ok = true; M6.lq = []; M6.lcache = new Map();
  for (const [id, cb] of M6.cb){ M6.cb.delete(id); cb({ id, gone: 1 }); }
}
async function m6LocalRun(){
  if (M6.lbusy) return; M6.lbusy = true;
  try {
    while (M6.lq.length){
      const m = M6.lq.shift();
      if (m.dead){ m6Back({ id: m.id, gone: 1 }); continue; }
      try {
        let d = M6.lcache.get(m.url);
        if (!d){ const r = await fetch(m.url); if (!r.ok && r.status !== 404) throw new Error('http ' + r.status); d = r.ok ? m6Pbf(new Uint8Array(await r.arrayBuffer())) : { b: new Uint8Array(0), L: {} }; M6.lcache.set(m.url, d); if (M6.lcache.size > 8) M6.lcache.delete(M6.lcache.keys().next().value); }
        if (m.kind === 'ras'){ const cv = document.createElement('canvas'); cv.width = cv.height = m.px; const labs = m6Raster(cv.getContext('2d'), d, m); m6Back({ id: m.id, cv, labs }); }
        else m6Back(Object.assign({ id: m.id }, m6Bld(d, m, W6.T && W6.T.ShapeUtils)));
      } catch (err){ m6Back({ id: m.id, err: String(err && err.message || err) }); }
      await new Promise(r => setTimeout(r, 0));
    }
  } finally { M6.lbusy = false; }
}
function m6Ask(msg, cb){
  const id = ++M6.seq; msg.id = id; M6.cb.set(id, cb);
  if (M6.local){ M6.lq.push(msg); m6LocalRun(); } else if (M6.wk) M6.wk.postMessage(msg);
  return id;
}
function m6Cancel(id){ if (M6.local){ const m = M6.lq.find(q => q.id === id); if (m) m.dead = true; } else if (M6.wk) M6.wk.postMessage({ kind: 'cancel', id }); }
function m6Back(r){
  if (r.ready){ M6.ok = true; M6.oc = !!r.oc; if (!r.oc) m6Local(); return; }
  const cb = M6.cb.get(r.id); M6.cb.delete(r.id);
  if (cb) cb(r); else if (r.bmp) r.bmp.close();
}
function m6Release(){
  for (const t of M6.tex.values()){ if (t.tex) t.tex.dispose(); if (t.bmp && t.bmp.close) t.bmp.close(); }
  for (const L of M6.leaf.values()){ L.g.dispose(); L.mat.dispose(); }
  for (const B of M6.bld.values()) m6BldFree(B);
  for (const o of M6.free.values()){ G6.scene && G6.scene.remove(o.grp); o.grp.traverse(x => x.geometry && x.geometry.dispose()); }
  for (const m of [M6.bmat, M6.smat, M6.dmat, M6.fmat, M6.tmat, M6.cmat]) if (m) m.dispose();
  if (M6.wk){ try { M6.wk.terminate(); } catch {} }
  Object.assign(M6, { wk: null, ok: false, local: false, cb: new Map(), tex: new Map(), leaf: new Map(), bld: new Map(), free: new Map(), fh: new Map(), up: [], leaves: [], bmat: null, smat: null, dmat: null, fmat: null, tmat: null, cmat: null, u: null, lq: [], lcache: null });
}

/* ---- the squares on screen: from the whole Earth down, a square is split while it looks bigger than ~280 px ---- */
function m6Box(z, x, y){
  const key = z + '/' + x + '/' + y; let b = M6.box.get(key); if (b) return b;
  const la0 = m6Lat(y, z), la1 = m6Lat(y + 1, z), lo0 = m6Lon(x, z), lo1 = m6Lon(x + 1, z), lac = m6Lat(y + 0.5, z), loc = (lo0 + lo1) / 2, C = g6V(lac, loc);
  let r = 0; for (const [la, lo] of [[la0, lo0], [la0, lo1], [la1, lo0], [la1, lo1], [la0, loc], [la1, loc], [lac, lo0], [lac, lo1]]){ const v = g6V(la, lo); r = Math.max(r, Math.hypot(v[0] - C[0], v[1] - C[1], v[2] - C[2])); }
  b = { key, z, x, y, C, r: r * 1.03, ar: 2 * Math.asin(Math.min(1, r * 1.03 / 2)), lac, loc };
  if (M6.box.size > 8000) M6.box.clear();
  M6.box.set(key, b); return b;
}
function m6Select(split){
  const cam = G6.cam, P = cam.position, r = P.length(), hz = Math.acos(Math.min(1, 1 / r));
  M6.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); M6.fr.setFromProjectionMatrix(M6.pm);
  const focal = W6.el.clientHeight / 2 / Math.tan(cam.fov * G6_D2R / 2), nx = P.x / r, ny = P.y / r, nz = P.z / r, sph = M6.sph, far = M6.fogFar, hmin = (r - 1) * 0.5;
  const leaves = [];
  const visit = (z, x, y) => {
    const b = m6Box(z, x, y), C = b.C;
    if (z >= 2){
      if (Math.acos(clamp(nx * C[0] + ny * C[1] + nz * C[2], -1, 1)) - b.ar > hz + 0.003) return;
      sph.center.set(C[0], C[1], C[2]); sph.radius = b.r; if (!M6.fr.intersectsSphere(sph)) return;
    }
    const dist = Math.max(Math.hypot(P.x - C[0], P.y - C[1], P.z - C[2]) - b.r, hmin, 1e-9);
    if (z >= 5 && dist > far) return;
    if (z < M6_ZMAX && (z < 2 || 2 * b.r / dist * focal > split)){ const X = 2 * x, Y = 2 * y; visit(z + 1, X, Y); visit(z + 1, X + 1, Y); visit(z + 1, X, Y + 1); visit(z + 1, X + 1, Y + 1); return; }
    leaves.push({ b, dist });
  };
  visit(0, 0, 0);
  return leaves;
}
// a square laid on the sphere: a small grid (finer for the big squares, which are curved), positions around its middle
// the quarters that go dark one at a time (half a kilometre each), the same for the map and for the buildings
const M6_DK = `uniform float uOff; uniform float uT; varying vec3 vP; float w6Q(vec3 p){ vec3 c = mod(floor(p * 14200.0), 97.0); vec2 q = fract(vec2(c.x + c.z * 0.37, c.y + c.z * 0.71) * vec2(0.2341, 0.4567)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
  float w6Dk(){ if (uOff <= 0.0) return 0.0; float q = w6Q(vP) * 0.985 + 0.015, k = uOff - q; return k < 0.0 ? 0.0 : k > 0.03 ? 1.0 : step(0.5, fract(sin(floor(uT * 9.0) * 12.7 + q * 91.0) * 4375.5) * 0.5 + k * 16.0); }`;
const M6_GV = `uniform vec4 uUV; uniform float uFogK; varying vec2 vUv; varying float vD; varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; vUv = uUV.xy + uv * uUV.zw; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = length(mv.xyz) * 6371000.0; gl_Position = projectionMatrix * mv; }`;
const M6_GF = `${M6_DK} uniform sampler2D uTex; uniform float uA; uniform float uFogK; uniform vec3 uFogC; varying vec2 vUv; varying float vD; void main(){ vec3 c = texture2D(uTex, vUv).rgb; c *= 1.0 - 0.68 * w6Dk(); c = mix(c, uFogC, 1.0 - exp(-uFogK * vD * vD)); gl_FragColor = vec4(c, uA); }`;
function m6Leaf(b){
  let L = M6.leaf.get(b.key); if (L) return L;
  const T = W6.T, N = b.z <= 3 ? 24 : b.z <= 7 ? 12 : b.z <= 11 ? 6 : 2, n1 = N + 1, pos = new Float32Array(n1 * n1 * 3), uv = new Float32Array(n1 * n1 * 2), idx = new Uint16Array(N * N * 6);
  for (let j = 0; j <= N; j++){ const la = m6Lat(b.y + j / N, b.z); for (let i = 0; i <= N; i++){ const v = g6V(la, m6Lon(b.x + i / N, b.z)), o = j * n1 + i; pos[3 * o] = v[0] - b.C[0]; pos[3 * o + 1] = v[1] - b.C[1]; pos[3 * o + 2] = v[2] - b.C[2]; uv[2 * o] = i / N; uv[2 * o + 1] = j / N; } }
  let q = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const a = j * n1 + i; idx[q++] = a; idx[q++] = a + n1; idx[q++] = a + 1; idx[q++] = a + 1; idx[q++] = a + n1; idx[q++] = a + n1 + 1; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1));
  const u = M6.u, mat = new T.ShaderMaterial({ uniforms: { uTex: { value: null }, uUV: { value: new T.Vector4(0, 0, 1, 1) }, uA: u.uMapA, uFogK: u.uFogK, uFogC: u.uFogC, uOff: u.uOff, uT: u.uT }, vertexShader: M6_GV, fragmentShader: M6_GF, side: T.DoubleSide, depthTest: false, depthWrite: false, transparent: true });
  const mesh = new T.Mesh(g, mat); mesh.matrixAutoUpdate = false; mesh.matrix.makeTranslation(b.C[0], b.C[1], b.C[2]); mesh.frustumCulled = false; mesh.renderOrder = 4 + b.z * 0.01; mesh.visible = false;
  G6.scene.add(mesh);
  L = { mesh, g, mat, used: 0, key: b.key }; M6.leaf.set(b.key, L); return L;
}
// the picture to put on a square: its own, or a piece of the nearest bigger one already painted
function m6Src(b){
  let z = b.z, x = b.x, y = b.y;
  while (z >= 0){ const t = M6.tex.get(z + '/' + x + '/' + y); if (t && t.st === 2){ t.used = M6.frame; const s = Math.pow(2, b.z - z); return [t, (b.x - x * s) / s, (b.y - y * s) / s, 1 / s]; } z--; x >>= 1; y >>= 1; }
  return null;
}
function m6GotRas(t, r){
  t.req = 0;
  if (r.gone){ t.st = 0; return; }
  if (r.err){ t.st = 3; t.tries++; t.retry = performance.now() + Math.min(60000, 1500 * Math.pow(2, t.tries)); if (navigator.onLine === false || /fetch|network|load/i.test(r.err)) M6.lastNet = performance.now(); return; }
  if (!W6.on || !M6.u){ if (r.bmp) r.bmp.close(); return; }
  t.labs = (r.labs || []).map(a => { const la = m6Lat(t.y + a[4], t.z), lo = m6Lon(t.x + a[3], t.z); if ((a[1] === 'city' || a[1] === 'town') && !M6.cities.has(a[0])){ M6.cities.set(a[0], [la, lo, a[1]]); if (M6.cities.size > 400) M6.cities.delete(M6.cities.keys().next().value); } return { n: a[0], c: a[1], r: a[2], la, lo, v: g6V(la, lo), cap: a[5] }; });
  t.bmp = r.bmp || r.cv; M6.up.push(t); G6.dirty = 3;
}
// a few new pictures to the graphics card each frame (so that a burst of tiles does not stop the map)
function m6Upload(){
  const T = W6.T;
  for (let n = 0; n < 4 && M6.up.length; n++){
    const t = M6.up.shift(); if (!t.bmp) continue;
    const tex = t.bmp instanceof HTMLCanvasElement ? new T.CanvasTexture(t.bmp) : new T.Texture(t.bmp);
    tex.flipY = false; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.anisotropy = M6.an; tex.needsUpdate = true;
    t.tex = tex; t.st = 2; G6.dirty = 3;
  }
}
function m6Extra(t){ // what another Earth adds to a square
  const U = w6U(); if (!U.pal) return {}; const a = m6Lon(t.x, t.z), b = m6Lon(t.x + 1, t.z), c = m6Lat(t.y + 1, t.z), d = m6Lat(t.y, t.z);
  const geo = (U.geo || []).filter(g => g.bb[2] >= a && g.bb[0] <= b && g.bb[3] >= c && g.bb[1] <= d); return { pal: U.pal, atl: !!U.atl, geo, mute: geo.some(g => g.mute) };
}
function m6Need(leaves){
  const now = performance.now(), want = [];
  for (const L of leaves){
    const b = L.b; let t = M6.tex.get(b.key);
    if (!t){ t = { key: b.key, z: b.z, x: b.x, y: b.y, st: 0, tex: null, bmp: null, labs: null, used: 0, tries: 0, req: 0 }; M6.tex.set(b.key, t); }
    t.used = M6.frame;
    if (t.st === 0 || (t.st === 3 && now > t.retry && t.tries < 6)) want.push([t, b, L.dist]);
    // nothing painted here yet, not even a bigger square: ask first for the one three levels up (it covers 64 of these at once)
    if (t.st !== 2 && b.z >= 6 && !m6Src(b)){
      const z = b.z - 3, x = b.x >> 3, y = b.y >> 3, key = z + '/' + x + '/' + y; let a = M6.tex.get(key);
      if (!a){ a = { key, z, x, y, st: 0, tex: null, bmp: null, labs: null, used: 0, tries: 0, req: 0 }; M6.tex.set(key, a); }
      a.used = M6.frame; if (a.st === 0 && !want.some(w => w[0] === a)) want.push([a, m6Box(z, x, y), L.dist]);
    }
  }
  // the squares far up first (they cover the screen at once), then the near ones
  want.sort((a, b) => a[0].z - b[0].z || a[2] - b[2]);
  let busy = 0; for (const t of M6.tex.values()) if (t.st === 1) busy++;
  for (const [t, b] of want){
    if (busy >= 6 || !M6.ok || !M6.url) break;
    const dz = Math.min(t.z, M6_DZ), s = t.z - dz;
    t.st = 1; t.asked = M6.frame; busy++;
    t.req = m6Ask({ kind: 'ras', url: m6TileUrl(dz, t.x >> s, t.y >> s), z: t.z, x: t.x, y: t.y, dz, dx: t.x >> s, dy: t.y >> s, px: M6_PX, lat: b.lac, ...m6Extra(t) }, r => m6GotRas(t, r));
  }
  // asked, but gone off screen a while ago: let the worker skip them
  for (const t of M6.tex.values()) if (t.st === 1 && t.req && M6.frame - t.used > 40){ m6Cancel(t.req); }
}
// pictures and meshes not seen for a while are given back (the phone has little memory)
function m6Trim(){
  const LIM = COARSE ? 80 : 140;
  if (M6.tex.size > LIM){
    const old = [...M6.tex.values()].filter(t => t.st !== 1 && M6.frame - t.used > 3).sort((a, b) => a.used - b.used);
    for (const t of old.slice(0, M6.tex.size - LIM)){ if (t.tex) t.tex.dispose(); if (t.bmp && t.bmp.close) t.bmp.close(); M6.tex.delete(t.key); }
  }
  if (M6.leaf.size > 240){
    const old = [...M6.leaf.values()].filter(L => M6.frame - L.used > 3).sort((a, b) => a.used - b.used);
    for (const L of old.slice(0, M6.leaf.size - 240)){ G6.scene.remove(L.mesh); L.g.dispose(); L.mat.dispose(); M6.leaf.delete(L.key); }
  }
  const BL = COARSE ? 18 : 30;
  if (M6.bld.size > BL){
    const old = [...M6.bld.values()].filter(B => B.st !== 1 && M6.frame - B.used > 3).sort((a, b) => a.used - b.used);
    for (const B of old.slice(0, M6.bld.size - BL)){ m6BldFree(B); M6.bld.delete(B.key); }
  }
}

/* ---- the buildings in 3D: the z14 tiles near the camera, with the evening light, the films' models and the places lit up ---- */
const M6_BV = `uniform float uH; uniform vec3 uPal0; uniform vec3 uPal1; uniform vec3 uPal2; uniform vec3 uPal3; attribute float aK; attribute float aG;
  varying vec3 vL; varying float vY; varying float vS; varying float vHt; varying float vG; varying vec3 vGc; varying float vD; varying vec3 vP;
  void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; vS = fract(aK); vHt = floor(aK) * 0.25; vG = aG; vGc = aG < 1.5 ? uPal0 : aG < 2.5 ? uPal1 : aG < 3.5 ? uPal2 : uPal3; vec3 p = position; vY = p.y; p.y *= uH; vL = p;
    vec4 mv = modelViewMatrix * vec4(p, 1.0); vD = length(mv.xyz) * 6371000.0; gl_Position = projectionMatrix * mv; }`;
const M6_LIGHT = `uniform float uSty; uniform float uMap; uniform float uT; uniform vec3 uFogC; uniform float uFogK; uniform vec3 uSun;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  vec3 w6L(vec3 n){ float d = max(dot(n, uSun), 0.0);
    if (uSty > 0.5 && uSty < 1.5) return vec3(0.78, 0.82, 0.8) * (0.68 + 0.26 * n.y) + vec3(1.0, 0.86, 0.62) * d * 0.6;
    if (uSty > 1.5 && uSty < 2.5) return vec3(0.7, 0.7, 0.78) * (0.66 + 0.26 * n.y) + vec3(1.0, 0.74, 0.6) * d * 0.65;
    if (uSty > 2.5) return vec3(0.34, 0.37, 0.44) * (0.66 + 0.3 * n.y) + vec3(0.85, 0.76, 0.66) * d * 0.5;
    return vec3(0.31, 0.34, 0.54) * (0.62 + 0.3 * n.y) + vec3(1.0, 0.6, 0.36) * d * 0.85; }`;
const M6_BF = `${M6_LIGHT} ${M6_DK.replace('uniform float uT; ', '')} uniform vec3 uMr; uniform vec3 uMw; varying vec3 vL; varying float vY; varying float vS; varying float vHt; varying float vG; varying vec3 vGc; varying float vD;
  void main(){ vec3 n = normalize(cross(dFdx(vL), dFdy(vL))); if (n.y < -0.2) n = -n; float s = vS; bool roof = n.y > 0.55; float gk = step(0.5, vG);
    vec3 base = s < 0.2 ? vec3(0.52, 0.38, 0.33) : s < 0.4 ? vec3(0.62, 0.58, 0.52) : s < 0.6 ? vec3(0.42, 0.46, 0.53) : s < 0.8 ? vec3(0.68, 0.58, 0.46) : vec3(0.34, 0.38, 0.45);
    if (uSty > 0.5 && uSty < 1.5) base = s < 0.2 ? vec3(0.95, 0.87, 0.7) : s < 0.4 ? vec3(0.46, 0.7, 0.67) : s < 0.6 ? vec3(0.9, 0.55, 0.42) : s < 0.8 ? vec3(0.74, 0.84, 0.72) : vec3(0.96, 0.79, 0.46);
    else if (uSty > 1.5 && uSty < 2.5) base = s < 0.5 ? vec3(0.93, 0.92, 0.9) : vec3(0.8, 0.86, 0.86);
    if (vHt > 70.0) base = mix(base, uSty > 0.5 && uSty < 1.5 ? vec3(0.62, 0.85, 0.86) : uSty > 1.5 && uSty < 2.5 ? vec3(0.75, 0.88, 0.94) : vec3(0.3, 0.4, 0.52), 0.65);
    float dk = w6Dk();
    base = mix(base, vGc, gk * 0.45);
    vec3 col;
    if (roof){ col = base * 0.8 * w6L(n) + 0.03; col *= 0.92 + 0.08 * h21(floor(vL.xz / 2.0)); if (uSty > 1.5 && uSty < 2.5){ float g = h21(floor(vL.xz / 3.5)); col = mix(col, mix(vec3(0.24, 0.5, 0.24), g > 0.86 ? vec3(0.95, 0.56, 0.68) : vec3(0.42, 0.66, 0.3), g) * w6L(n), 0.88); } }
    else {
      col = base * w6L(n);
      float fl = vHt > 40.0 ? 3.9 : 3.4; vec2 t = normalize(vec2(-n.z, n.x)); float u = dot(vL.xz, t);
      vec2 q = vec2(u / 3.1, vY / fl), cell = floor(q), f = fract(q);
      float win = step(0.2, f.x) * step(f.x, 0.8) * step(0.3, f.y) * step(f.y, 0.82) * step(1.2, vY) * step(vY, vHt - 1.0) * step(5.0, vHt);
      float lit = step(uSty > 0.5 && uSty < 2.5 ? 0.86 : 0.6, h21(cell + s * 91.7)) * (1.0 - dk), ld = 0.7 + 0.3 * h21(cell * 1.7 + 3.1);
      float far = smoothstep(0.3, 0.85, length(fwidth(q)));
      vec3 wd = uSty > 0.5 && uSty < 2.5 ? vec3(0.27, 0.45, 0.5) : vec3(0.1, 0.12, 0.19); float wm = (uSty > 0.5 && uSty < 2.5 ? 0.14 : 0.4) * (1.0 - dk);
      vec3 wc = mix(col, mix(wd, vec3(1.0, 0.79, 0.47) * ld, lit), win), wa = mix(col, mix(wd, vec3(1.0, 0.79, 0.47) * 0.85, wm), 0.3 * step(5.0, vHt));
      col = mix(col, mix(wc, wa, far), 1.0 - uMap);
      float shop = step(0.8, vY) * step(vY, 3.5) * step(0.45, h21(vec2(floor(u / 7.0), s * 13.0))) * step(5.0, vHt) * step(fract(u / 7.0), 0.82);
      col = mix(col, vec3(1.0, 0.72, 0.42) * 0.95, shop * (1.0 - uMap) * (uSty > 0.5 && uSty < 2.5 ? 0.35 : 0.85) * (1.0 - dk));
      col *= 1.0 - 0.45 * smoothstep(vHt - 0.8, vHt - 0.15, vY);
      col += vGc * gk * (0.25 + 0.2 * sin(uT * 2.4)) * smoothstep(0.0, 18.0, vY);
    }
    col *= 1.0 - 0.55 * dk;
    vec3 m = (roof ? uMr + s * 0.04 : uMw) * (1.0 - 0.6 * dk);
    m = mix(m, vGc, gk * 0.7);
    col = mix(col, m, uMap); col = mix(col, uFogC, 1.0 - exp(-uFogK * vD * vD));
    gl_FragColor = vec4(col, 1.0); }`;
function m6Mats(){
  const T = W6.T, u = M6.u;
  M6.bmat = new T.ShaderMaterial({ uniforms: u, vertexShader: M6_BV, fragmentShader: M6_BF, extensions: { derivatives: true } });
  const solid = { side: T.DoubleSide, extensions: { derivatives: true },
    vertexShader: `uniform float uH; attribute vec3 aCol; attribute float aE; varying vec3 vC; varying float vE; varying vec3 vL; varying float vD; void main(){ vC = aCol; vE = aE; vec3 p = position; p.y *= uH; vL = p; vec4 mv = modelViewMatrix * vec4(p, 1.0); vD = length(mv.xyz) * 6371000.0; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${M6_LIGHT} varying vec3 vC; varying float vE; varying vec3 vL; varying float vD; void main(){ vec3 n = normalize(cross(dFdx(vL), dFdy(vL))); if (n.y < -0.2) n = -n; vec3 c = vC * w6L(n) * (1.0 - vE) + vC * vE * (1.25 + 0.15 * sin(uT * 2.0));
      vec3 m = mix(vC * 0.55, vC, vE); c = mix(c, m, uMap); c = mix(c, uFogC, (1.0 - exp(-uFogK * vD * vD)) * (1.0 - vE * 0.6)); gl_FragColor = vec4(c, 1.0); }` };
  M6.smat = new T.ShaderMaterial(Object.assign({ uniforms: u }, solid));
  // Tiamut's stone: veins and cracks drawn by noise, light from the evening sun and the sky, wet and foamy at the waterline, nothing under the sea
  M6.tmat = new T.ShaderMaterial({ uniforms: { uSun: u.uSun, uFogC: u.uFogC, uFogK: u.uFogK, uT: u.uT }, extensions: { derivatives: true },
    vertexShader: `attribute float aK; varying vec3 vL; varying vec3 vN; varying float vK; varying float vD; void main(){ vL = position; vN = normal; vK = aK; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = length(mv.xyz) * 6371000.0; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uSun; uniform vec3 uFogC; uniform float uFogK; uniform float uT; varying vec3 vL; varying vec3 vN; varying float vK; varying float vD;
      float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h31(i), h31(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 0.0)), h31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
                   mix(mix(h31(i + vec3(0.0, 0.0, 1.0)), h31(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 1.0)), h31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
      float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 1.7; a *= 0.5; } return s; }
      void main(){
        if (vL.y < -2.0) discard;
        if (vK > 0.5 && vK < 1.5){ gl_FragColor = vec4(vec3(1.0, 0.6, 0.28) * (1.35 + 0.25 * sin(uT * 1.4)), 1.0); return; }
        vec3 p = vL / 150.0; float f = fbm(p), e = 0.25;
        vec3 gr = vec3(fbm(p + vec3(e, 0.0, 0.0)) - f, fbm(p + vec3(0.0, e, 0.0)) - f, fbm(p + vec3(0.0, 0.0, e)) - f) / e;
        vec3 sn = normalize(vN), fn = normalize(cross(dFdx(vL), dFdy(vL))); if (dot(fn, sn) < 0.0) fn = -fn;
        vec3 n = normalize(normalize(mix(sn, fn, 0.55)) - gr * 0.32);
        float fine = fbm(vL / 22.0 + 4.0), crack = smoothstep(0.014, 0.0, abs(fbm(vL / 420.0 + 3.1) - 0.5));
        vec3 base;
        if (vK < 0.5){ base = mix(vec3(0.8, 0.8, 0.79), vec3(0.95, 0.94, 0.92), smoothstep(0.3, 0.75, f * 0.7 + fine * 0.4)); base *= 1.0 - 0.2 * crack; }
        else { base = mix(vec3(0.55, 0.54, 0.51), vec3(0.8, 0.79, 0.76), smoothstep(0.2, 0.8, f * 0.6 + fine * 0.5)); base *= 1.0 - 0.3 * crack;
          float green = smoothstep(0.8, 0.95, n.y) * smoothstep(25.0, 70.0, vL.y) * smoothstep(0.42, 0.58, fbm(vL / 260.0 + 7.0)); base = mix(base, vec3(0.27, 0.37, 0.24), green * 0.85); }
        float dif = max(dot(n, normalize(uSun)), 0.0), ao = mix(vK < 0.5 ? 0.86 : 0.74, 1.0, smoothstep(0.25, 0.7, f));
        vec3 amb = mix(vec3(0.24, 0.25, 0.31), vec3(0.62, 0.65, 0.78), n.y * 0.5 + 0.5);
        vec3 col = base * (amb * 0.95 * ao + vec3(1.0, 0.8, 0.62) * dif * 0.95);
        col = mix(col, col * 0.6, smoothstep(26.0, 4.0, vL.y) * 0.6);
        col = mix(col, vec3(0.86, 0.9, 0.95), smoothstep(10.0, 0.0, vL.y) * smoothstep(0.42, 0.66, fbm(vL / 16.0 + vec3(uT * 0.06, 0.0, 0.0))));
        col = mix(col, uFogC, 1.0 - exp(-uFogK * vD * vD));
        gl_FragColor = vec4(col, 1.0); }` });
  // clouds: a layer of white puffs drawn by noise, lit warm on top by the evening, gone when seen from far up
  M6.cmat = new T.ShaderMaterial({ uniforms: { uSun: u.uSun, uFogC: u.uFogC, uFogK: u.uFogK, uT: u.uT }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `varying vec3 vL; varying float vD; void main(){ vL = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = length(mv.xyz) * 6371000.0; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uFogC; uniform float uFogK; uniform float uT; varying vec3 vL; varying float vD;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * vn(p); p = p * 2.07 + 3.1; a *= 0.5; } return s; }
      void main(){
        vec2 p = vL.xz / 1400.0 + vec2(uT * 0.004, 0.0); float f = fbm(p), r = length(vL.xz) / 16000.0;
        float a = smoothstep(0.5, 0.68, f) * (1.0 - smoothstep(0.7, 1.0, r)) * (1.0 - smoothstep(60000.0, 140000.0, vD)) * 0.92;
        if (a < 0.01) discard;
        float sh = smoothstep(0.5, 0.85, fbm(p + vec2(0.06, 0.04)));
        vec3 c = mix(vec3(0.62, 0.62, 0.7), vec3(1.0, 0.93, 0.86), sh);
        c = mix(c, uFogC, (1.0 - exp(-uFogK * vD * vD)) * 0.8);
        gl_FragColor = vec4(c, a); }` });
  // the models out at sea always stand at full height, in their own colours
  M6.fmat = new T.ShaderMaterial(Object.assign({ uniforms: Object.assign({}, u, { uH: { value: 1 }, uMap: { value: 0 } }) }, solid));
  M6.dmat = new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: `uniform float uH; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; p.y *= uH; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uMap; uniform float uT; varying vec2 vUv; void main(){ vec2 p = vUv * 2.0 - 1.0; float r = length(p), a = atan(p.y, p.x);
      float line = max(smoothstep(0.07, 0.0, abs(r - 0.9)), smoothstep(0.05, 0.0, abs(r - 0.52))); line = max(line, smoothstep(0.09, 0.0, abs(sin(2.0 * a + r * 5.0)) * r) * step(r, 0.9));
      vec3 c = vec3(1.0, 0.7, 0.34) * (0.32 + 0.12 * sin(uT * 1.6) + 1.15 * line); gl_FragColor = vec4(mix(c, vec3(1.0, 0.72, 0.4), uMap * 0.6), 1.0); }` });
}
// the frame of a tile: x east, y up, z south, in metres, around the middle of the tile on the sphere
function m6Frame(T, la, lo){
  const A = g6Axes(la, lo), s = 1 / M6_RM, C = A.U, m = new T.Matrix4();
  m.set(A.E[0] * s, A.U[0] * s, -A.N[0] * s, C[0], A.E[1] * s, A.U[1] * s, -A.N[1] * s, C[1], A.E[2] * s, A.U[2] * s, -A.N[2] * s, C[2], 0, 0, 0, 1);
  return m;
}
// the places of the catalogue inside a tile: the ones on a real building light it up, the models take its place
function m6BldPts(x, y){
  const out = []; if (!C6.data) return out;
  for (const p of g6Points()){
    if (!p.e && !p.model) continue;
    const u = m6TX(p.lo, M6_DZ) - x, v = m6TY(p.la, M6_DZ) - y; if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
    out.push({ i: out.length, k: p.k, u, v, g: p.tipo === 'r' ? 1 : p.tipo === 'm' ? 2 : 3, model: p.model ? 1 : 0 });
  }
  return out;
}
function m6Clear(x, y, wm){ const out = []; for (const p of g6Points()){ const F = p.free && M6_FREE[p.free]; if (!F || !F.clear) continue; const u = m6TX(p.lo, M6_DZ) - x, v = m6TY(p.la, M6_DZ) - y, r = F.clear / wm; if (u > -r && u < 1 + r && v > -r && v < 1 + r) out.push([u, v, r]); } return out; }
function m6BldWant(keys){
  let busy = 0; for (const B of M6.bld.values()) if (B.st === 1) busy++;
  for (const [x, y, d] of keys){
    const key = x + '/' + y; let B = M6.bld.get(key);
    if (!B){ B = { key, x, y, st: 0, grp: null, used: 0, tries: 0, d }; M6.bld.set(key, B); }
    B.used = M6.frame; B.d = d;
    if (B.grp) B.grp.visible = true;
    if ((B.st === 0 || (B.st === 3 && performance.now() > B.retry && B.tries < 4)) && busy < 2 && M6.ok && M6.url){
      busy++; B.st = 1;
      const b = m6Box(M6_DZ, x, y), wm = (m6Lon(x + 1, M6_DZ) - m6Lon(x, M6_DZ)) * G6_D2R * M6_RM * Math.cos(b.lac * G6_D2R), pts = m6BldPts(x, y);
      B.pts = pts; B.req = m6Ask({ kind: 'bld', url: m6TileUrl(M6_DZ, x, y), wm, pts: pts.map(q => ({ i: q.i, u: q.u, v: q.v, g: q.g, model: q.model })), clr: m6Clear(x, y, wm) }, r => m6GotBld(B, r));
    }
  }
}
function m6GotBld(B, r){
  B.req = 0;
  if (r.gone){ B.st = 0; return; }
  if (r.err){ B.st = 3; B.tries++; B.retry = performance.now() + 3000 * B.tries; return; }
  if (!W6.on || !M6.bmat){ return; }
  const T = W6.T, b = m6Box(M6_DZ, B.x, B.y), grp = new T.Group();
  grp.matrixAutoUpdate = false; grp.matrix.copy(m6Frame(T, b.lac, b.loc)); grp.renderOrder = 10;
  const meshes = [];
  if (r.n){
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(r.p, 3)); g.setAttribute('aK', new T.BufferAttribute(r.k, 1)); g.setAttribute('aG', new T.BufferAttribute(r.g, 1)); g.setIndex(new T.BufferAttribute(r.i, 1)); g.computeBoundingSphere();
    const m = new T.Mesh(g, M6.bmat); m.matrixAutoUpdate = false; m.renderOrder = 10; grp.add(m); meshes.push(m);
  }
  // the films' models where they replace a real building; the height of every lit place for its pin
  const S = w6Acc(); let disc = null;
  for (const h of r.hits || []){
    const q = B.pts[h.i]; if (!q) continue;
    let top = h.h;
    if (q.model && h.fp){
      const hand = w6Hand(q.k);
      if (hand && M6_FP[hand.modello]){ const o = M6_FP[hand.modello](T, S, h.fp); top = o.top; disc = o.disc || disc; }
    }
    if (top) M6.ph.set(q.k, top);
  }
  if (S.n){
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(S.p), 3)); g.setAttribute('aCol', new T.BufferAttribute(new Float32Array(S.c), 3)); g.setAttribute('aE', new T.BufferAttribute(new Float32Array(S.e), 1));
    g.setIndex(new T.BufferAttribute(S.n > 65535 ? new Uint32Array(S.i) : new Uint16Array(S.i), 1)); g.computeBoundingSphere();
    const m = new T.Mesh(g, M6.smat); m.matrixAutoUpdate = false; m.renderOrder = 10; grp.add(m); meshes.push(m);
  }
  if (disc){ const g = new T.CircleGeometry(disc.r, 40); g.rotateY(Math.atan2(disc.ox, disc.oz)); g.translate(disc.x, disc.y, disc.z); const m = new T.Mesh(g, M6.dmat); m.matrixAutoUpdate = false; m.renderOrder = 11; grp.add(m); meshes.push(m); }
  G6.scene.add(grp); grp.updateMatrixWorld(true);
  B.grp = grp; B.meshes = meshes; B.st = 2; G6.dirty = 3; G6.pinH = true;
}
function m6BldFree(B){ if (B.grp){ G6.scene && G6.scene.remove(B.grp); for (const m of B.meshes || []) m.geometry.dispose(); } if (B.st === 1 && B.req) m6Cancel(B.req); B.grp = null; B.meshes = null; }

// the films' models out at sea (no real building under them): built when you come near; Tiamut is seen from far away
const M6_FP = { tower: w6Tower, sanctum: (T, S, fp) => w6Sanctum(T, S, fp, [-0.54, 0.842]) }; // (T, S, footprint) → { top, disc }
const M6_FPV = {}, M6_VIEW = m => M6_FREE[m] || M6_FPV[m] || {}; // how to look at a model: alt (km) when you get there, v3 = [km, tilt, heading, centre] for «Vista 3D»
const M6_FREE = { tiamut: { make: w6Tiamut, km: 3000 }, raft: { make: w6Raft, km: 150 } };
function m6Free(){
  if (!M6.fmat || !C6.data) return;
  const P = G6.cam.position, T = W6.T;
  for (const p of g6Points()){
    if (!p.free) continue;
    const F = M6_FREE[p.free]; let o = M6.free.get(p.k);
    if (Math.hypot(P.x - p.v[0], P.y - p.v[1], P.z - p.v[2]) * G6_RK > F.km){ if (o) o.grp.visible = false; M6.fh.delete(p.k); continue; }
    if (o && (o.la !== p.la || o.lo !== p.lo)){ G6.scene.remove(o.grp); o.grp.traverse(x => x.geometry && x.geometry.dispose()); o = null; }
    if (!o){
      const S = w6Acc(), r = F.make(T, S); let m = r.obj;
      if (!m){ const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(new Float32Array(S.p), 3)); g.setAttribute('aCol', new T.BufferAttribute(new Float32Array(S.c), 3)); g.setAttribute('aE', new T.BufferAttribute(new Float32Array(S.e), 1));
        g.setIndex(new T.BufferAttribute(S.n > 65535 ? new Uint32Array(S.i) : new Uint16Array(S.i), 1)); g.computeBoundingSphere(); m = new T.Mesh(g, M6.fmat); }
      m.matrixAutoUpdate = false; m.matrix.copy(m6Frame(T, p.la, p.lo)); m.matrixWorldNeedsUpdate = true; m.renderOrder = 10; G6.scene.add(m);
      o = { grp: m, la: p.la, lo: p.lo, top: r.top, tick: r.tick }; M6.free.set(p.k, o);
    }
    // behind the Earth it is hidden (the globe does not cover what is behind it)
    o.grp.visible = (p.v[0] * P.x + p.v[1] * P.y + p.v[2] * P.z) * (1 + o.top / M6_RM) >= 1;
    if (o.grp.visible){ if (o.tick) o.tick(o, Math.hypot(P.x - p.v[0], P.y - p.v[1], P.z - p.v[2]) * G6_RK); M6.fh.set(p.k, o.top); } else M6.fh.delete(p.k);
  }
}

/* ---- every frame: the squares, their pictures, the buildings; the fog and the light of the evening down low ---- */
function m6Init(){
  const T = W6.T;
  M6.u = { uMapA: { value: 0 }, uFogK: { value: 0 }, uFogC: { value: new T.Color(...(w6U().fog || [0.62, 0.43, 0.47])) }, uH: { value: 0.03 }, uMap: { value: 1 }, uT: { value: 0 }, uSty: { value: w6U().sty || 0 }, uOff: { value: 0 }, uMr: { value: new T.Color(...(w6U().mr || [0.2, 0.24, 0.32])) }, uMw: { value: new T.Color(...(w6U().mw || [0.15, 0.18, 0.25])) }, uSun: { value: new T.Vector3(-0.78, 0.32, 0.24).normalize() },
    uPal0: { value: new T.Color(C6_COL.r) }, uPal1: { value: new T.Color(C6_COL.m) }, uPal2: { value: new T.Color(C6_COL.i) }, uPal3: { value: new T.Color('#ffd27a') } };
  M6.fr = new T.Frustum(); M6.pm = new T.Matrix4(); M6.sph = new T.Sphere();
  M6.an = Math.min(4, W6.R.capabilities.getMaxAnisotropy());
  m6Mats();
}
function m6Tick(now){
  if (!M6.u) return;
  M6.frame++;
  const u = M6.u, alt = G6.alt, hk = (G6.cam.position.length() - 1) * G6_RK;
  u.uMapA.value = 1 - smooth(1100, 2600, alt); u.uT.value = reduced() ? 0 : (now - W6.t0) / 1000;
  // fog: only down low, where the city meets the evening sky
  const vis = clamp(hk * 9 + 7, 7, 80), fk = (1 - smooth(6, 30, hk));
  u.uFogK.value = fk / (vis * vis * 1e6); M6.fogFar = fk > 0.05 ? vis * 2.6 / G6_RK : Infinity;
  // the buildings rise as the view leans and the camera comes down; seen straight from above they are part of the map
  const s3 = smooth(0.05, 0.42, G6.tc) * (1 - smooth(3.5, 6, alt)); G6.d3eff = s3 > 0.5;
  u.uH.value = 0.03 + 0.97 * s3; u.uMap.value = 1 - s3;
  for (const L of M6.leaves) L.mesh.visible = false;
  for (const B of M6.bld.values()) if (B.grp) B.grp.visible = false;
  M6.leaves = [];
  m6Free();
  if (u.uMapA.value <= 0.001){ m6Trim(); return; }
  let split = COARSE ? 460 : 380, sel = null;
  for (let i = 0; i < 4; i++){ sel = m6Select(split); if (sel.length <= (COARSE ? 110 : 160)) break; split *= 1.35; }
  M6.sel = sel;
  m6Need(sel);
  const fade = u.uMapA.value < 0.999; // see-through only while the map fades in over the globe (otherwise it would be drawn after the buildings)
  for (const L of sel){
    const s = m6Src(L.b); if (!s) continue;
    const M = m6Leaf(L.b); M.used = M6.frame; M.mat.uniforms.uTex.value = s[0].tex; M.mat.uniforms.uUV.value.set(s[1], s[2], s[3], s[3]); M.mat.transparent = fade; M.mesh.visible = true; M6.leaves.push(M);
  }
  // buildings: the z14 tiles under the squares close to the camera
  if (alt < 6){
    const near = new Map(), R = Math.max(2.4, alt * 2.6) / G6_RK, P = G6.cam.position;
    for (const L of sel){
      const b = L.b; if (b.z < 13) continue;
      if (b.z >= M6_DZ){ const s = b.z - M6_DZ, x = b.x >> s, y = b.y >> s, k = x + '/' + y; if (L.dist < R && (!near.has(k) || near.get(k)[2] > L.dist)) near.set(k, [x, y, L.dist]); }
      else if (L.dist < R * 0.6) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]){ const x = 2 * b.x + dx, y = 2 * b.y + dy, k = x + '/' + y, c = m6Box(M6_DZ, x, y).C, d = Math.hypot(P.x - c[0], P.y - c[1], P.z - c[2]); if (!near.has(k)) near.set(k, [x, y, d]); }
    }
    const keys = [...near.values()].sort((a, b) => a[2] - b[2]).slice(0, COARSE ? 10 : 16);
    m6BldWant(keys);
  }
  m6Upload();
  if (M6.frame % 30 === 0) m6Trim();
}
// the names of cities, neighbourhoods and seas in the squares on screen (the ones painted for that square, not borrowed)
function m6Labels(){
  const out = [];
  if (!M6.sel || M6.u.uMapA.value < 0.5) return out;
  for (const L of M6.sel){ const t = M6.tex.get(L.b.key); if (!t || t.st !== 2 || !t.labs) continue; for (const a of t.labs) out.push(a); }
  const hide = w6U().hide; return hide ? out.filter(a => !hide(a)) : out;
}
// the neighbourhood under the middle of the screen, and the city it belongs to
function m6Hood(){
  let best = null, bd = 1.6;
  for (const a of m6Labels()){ if (!/^(neighbourhood|suburb|quarter)$/.test(a.c)) continue; const d = g6Km([G6.lat, G6.lon], [a.la, a.lo]); if (d < bd){ bd = d; best = a; } }
  if (!best) return null;
  let city = '', cd = 1e9; for (const [n, ll] of M6.cities){ const d = g6Km([best.la, best.lo], ll) * (ll[2] === 'city' ? 1 : 4); if (d < cd && d < 45){ cd = d; city = n; } } // a city before a town
  return { name: best.n, city: city !== best.n ? city : '' };
}

/* ---- 94-g616.js ---- */
/* ================= Mondo 616: la camera, il globo, i gesti e le schede. La Terra vera da lontano (immagini NASA: Blue Marble
   di giorno, Black Marble di notte; confini e nomi da Natural Earth, in data/world/earth/), la mappa di OpenStreetMap da
   più vicino (sezione 95-m6). Unità: il raggio della Terra = 1. Camera = punto al centro dello schermo (lat/lon) + distanza
   in km + direzione del nord + inclinazione; in 3D l'inclinazione segue la quota (scendendo ci si piega in avanti fino quasi
   all'orizzonte), con due dita su e giù la si sceglie a mano, il pulsante 2D/3D la toglie o la rimette. ================= */
const G6 = { built: false, scene: null, cam: null, objs: [], mats: [], u: null, su: null, earth: null, src: '', lat: 38, lon: -60, alt: 15500, head: 0, tilt: 0, auto: true, tc: 0, d3eff: false,
  d3: true, rot: null, fly: null, ptrs: new Map(), g: null, dirty: 3, idle: 0, pts: null, pool: [], lpool: [], keys: new Set(), lastF: 0, anim: 0, seen: false, wheelT: 0, sel: null, tv: null,
  me: null, drop: null, scT: 0, scA: 0, globe: null, halo: null, stars: null, sky: null, list: null };
const G6_RK = 6371, G6_MAXA = 26000, G6_MINA = 0.05, G6_FOV = 40, G6_D2R = Math.PI / 180;
const g6V = (la, lo) => { const a = la * G6_D2R, b = lo * G6_D2R, c = Math.cos(a); return [c * Math.cos(b), Math.sin(a), -c * Math.sin(b)]; };
const g6LL = v => { const L = Math.hypot(v[0], v[1], v[2]) || 1; return [Math.asin(clamp(v[1] / L, -1, 1)) / G6_D2R, Math.atan2(-v[2], v[0]) / G6_D2R]; };
const g6Dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function g6Axes(la, lo){
  const U = g6V(la, lo), b = lo * G6_D2R, E = [-Math.sin(b), 0, -Math.cos(b)];
  return { U, E, N: [U[1] * E[2] - U[2] * E[1], U[2] * E[0] - U[0] * E[2], U[0] * E[1] - U[1] * E[0]] };
}
const g6Km = (a, b) => Math.acos(clamp(g6Dot(g6V(a[0], a[1]), g6V(b[0], b[1])), -1, 1)) * G6_RK;
const g6Slerp = (a, b, t) => { const va = g6V(a[0], a[1]), vb = g6V(b[0], b[1]), w = Math.acos(clamp(g6Dot(va, vb), -1, 1)); if (w < 1e-12) return a; const s = Math.sin(w), ka = Math.sin((1 - t) * w) / s, kb = Math.sin(t * w) / s; return g6LL([0, 1, 2].map(i => va[i] * ka + vb[i] * kb)); };
// the lean of the view: in 3D it follows the height (as in Maps), never more than the height allows
function g6AutoTilt(a){ const L = Math.log(a), k1 = clamp((Math.log(2600) - L) / (Math.log(2600) - Math.log(60)), 0, 1), k2 = clamp((Math.log(25) - L) / (Math.log(25) - Math.log(0.25)), 0, 1); return 0.5 * k1 * k1 * (3 - 2 * k1) + 0.6 * k2 * k2 * (3 - 2 * k2); }
function g6MaxTilt(a){ const k = clamp((Math.log(6000) - Math.log(a)) / (Math.log(6000) - Math.log(1.2)), 0, 1); return 0.1 + 1.22 * k; }
const g6Tnow = () => G6.auto ? Math.min(g6AutoTilt(G6.alt), g6MaxTilt(G6.alt)) : Math.min(G6.tilt, g6MaxTilt(G6.alt));
// the user's choice: 3D (the view leans as you come down) or a flat map

/* ---- the camera ---- */
// the vertical field of view: wider on a tall phone, so that the Earth is never cut at the sides
function g6Fov(){ const a = G6.cam.aspect || 1; return Math.max(G6_FOV, 2 * Math.atan(Math.tan(17 * G6_D2R) / a) / G6_D2R); }
// the height from which the whole Earth fits on the screen, with a margin
function g6FitAlt(){ const a = G6.cam ? G6.cam.aspect || 1 : 1, vf = (G6.cam ? g6Fov() : G6_FOV) * G6_D2R / 2, hf = Math.atan(Math.tan(vf) * a); return G6_RK * (1 / Math.sin(0.8 * Math.min(vf, hf)) - 1); }
const g6MaxA = () => Math.max(G6_MAXA, g6FitAlt() * 1.3);
function g6Apply(){
  const cam = G6.cam, A = g6Axes(G6.lat, G6.lon), h = G6.head, t = g6Tnow(), d = G6.alt / G6_RK, ch = Math.cos(h), sh = Math.sin(h), ct = Math.cos(t), st = Math.sin(t);
  G6.tc = t;
  const F = [0, 1, 2].map(i => A.N[i] * ch + A.E[i] * sh);
  cam.position.set(...[0, 1, 2].map(i => A.U[i] + d * (A.U[i] * ct - F[i] * st)));
  cam.up.set(...[0, 1, 2].map(i => F[i] * ct + A.U[i] * st));
  cam.lookAt(A.U[0], A.U[1], A.U[2]);
  const r = cam.position.length(), hk = (r - 1) * G6_RK, hz = Math.sqrt(Math.max(0, r * r - 1));
  if (hk > 150){ cam.near = Math.max(0.0002, (r - 1) * 0.45); cam.far = hz + 1.2; }
  else { cam.near = Math.max(1.6e-7, (r - 1) * 0.3); cam.far = hz + 0.0016 + 4 * (r - 1); }
  cam.fov = g6Fov(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  G6.F = F;
}
function g6Ray(p){ const T = W6.T, el = W6.el; return new T.Vector3(p.x / el.clientWidth * 2 - 1, -(p.y / el.clientHeight) * 2 + 1, 0.5).unproject(G6.cam).sub(G6.cam.position).normalize(); }
// the point of the Earth under a finger (or null if the finger is on the sky)
function g6Hit(p){
  const v = g6Ray(p), o = G6.cam.position, b = o.dot(v), c = o.lengthSq() - 1, disc = b * b - c; if (disc < 0) return null;
  const t = -b - Math.sqrt(disc); if (t < 0) return null;
  return [o.x + v.x * t, o.y + v.y * t, o.z + v.z * t];
}
// turn the camera with the rotation that takes the point a to the point b (the globe seems to turn the other way); lim caps the angle
function g6Turn(a, b, lim){
  const T = W6.T, va = new T.Vector3(...a).normalize(); let vb = new T.Vector3(...b).normalize();
  if (lim){ const w = va.angleTo(vb); if (w > lim) vb = va.clone().lerp(vb, lim / w).normalize(); }
  const q = new T.Quaternion().setFromUnitVectors(va, vb);
  const U = new T.Vector3(...g6V(G6.lat, G6.lon)).applyQuaternion(q), F = new T.Vector3(...(G6.F || g6Axes(G6.lat, G6.lon).N)).applyQuaternion(q);
  const [la, lo] = g6LL([U.x, U.y, U.z]); G6.lat = clamp(la, -89.5, 89.5); G6.lon = lo;
  const A = g6Axes(G6.lat, G6.lon); G6.head = Math.atan2(F.x * A.E[0] + F.y * A.E[1] + F.z * A.E[2], F.x * A.N[0] + F.y * A.N[1] + F.z * A.N[2]);
  return q;
}
function g6Grab(p0, p1, lockN){
  const A = g6Hit(p0); g6Apply(); const B = g6Hit(p1);
  if (A && B){ const q = g6Turn(B, A, Math.max(0.0004, G6.alt / G6_RK * 2.5)); if (lockN) G6.head = 0; g6Apply(); return q; }
  // finger off the globe: turn by the pixels
  const k = Math.min(0.24, G6.alt / G6_RK * 0.075), dx = p1.x - p0.x, dy = p1.y - p0.y, c = Math.cos(G6.head), s = Math.sin(G6.head);
  G6.lat = clamp(G6.lat + (dy * c + dx * s) * k, -89.5, 89.5); G6.lon -= (dx * c - dy * s) * k / Math.max(0.2, Math.cos(G6.lat * G6_D2R)); g6Apply();
  return null;
}
function g6Zoom(p, f){
  const A = p && g6Hit(p);
  G6.alt = clamp(G6.alt * f, G6_MINA, g6MaxA()); g6Apply();
  const B = p && g6Hit(p); if (A && B){ g6Turn(B, A, Math.max(0.0004, G6.alt / G6_RK * 3)); g6Apply(); }
  g6Scale();
}
function g6North(){ G6.rot = null; g6FlyTo({ lat: G6.lat, lon: G6.lon, alt: G6.alt, head: 0 }, 600); }
// the 3D button: flat map ⇄ leaning view
function g6Toggle3d(){
  G6.rot = null;
  if (G6.tc > 0.05){ G6.d3 = false; g6FlyTo({ lat: G6.lat, lon: G6.lon, alt: G6.alt, head: G6.head, tilt: 0 }, 650); }
  else { G6.d3 = true; g6FlyTo({ lat: G6.lat, lon: G6.lon, alt: G6.alt, head: G6.head, auto: true }, 750); }
}
// b: { lat, lon, alt, head, tilt (fixed) | auto (follows the height) }
function g6FlyTo(b, ms, then){
  const a = { lat: G6.lat, lon: G6.lon, alt: G6.alt, head: G6.head, tilt: G6.tc }, va = g6V(a.lat, a.lon), vb = g6V(b.lat, b.lon), ang = Math.acos(clamp(g6Dot(va, vb), -1, 1));
  const auto = b.auto != null ? !!b.auto : b.tilt != null ? false : G6.d3, tb = b.tilt != null ? b.tilt : auto ? g6AutoTilt(b.alt) : Math.min(G6.tilt, g6MaxTilt(b.alt));
  const peak = Math.max(a.alt, b.alt, Math.min(g6FitAlt(), ang * G6_RK * 0.85));
  const dur = ms || clamp(900 + ang * 1300 + Math.abs(Math.log(b.alt / a.alt)) * 260, 900, 4200);
  G6.fly = { a, b, va, vb, ang, peak, auto, tb, t0: performance.now(), ms: reduced() ? Math.min(dur, 500) : dur, then }; G6.rot = null;
}
function g6Controls(now, dt){
  if (G6.fly){
    const F = G6.fly, k = clamp((now - F.t0) / F.ms, 0, 1), e = ease.io3(k);
    let v;
    if (F.ang < 1e-9) v = F.vb; else { const s = Math.sin(F.ang), wa = Math.sin((1 - e) * F.ang) / s, wb = Math.sin(e * F.ang) / s; v = [0, 1, 2].map(i => F.va[i] * wa + F.vb[i] * wb); }
    [G6.lat, G6.lon] = g6LL(v);
    const la = Math.log(F.a.alt), lb = Math.log(F.b.alt), lp = Math.log(F.peak), top = Math.max(la, lb);
    G6.alt = Math.exp(la + (lb - la) * e + (lp > top ? 4 * e * (1 - e) * (lp - top) : 0));
    G6.head = F.a.head + w6Ang(F.a.head, F.b.head != null ? F.b.head : F.a.head) * e;
    G6.auto = false; G6.tilt = F.a.tilt + (F.tb - F.a.tilt) * e;
    if (k >= 1){ G6.fly = null; G6.auto = F.auto; G6.tilt = F.tb; F.then && F.then(); }
    return true;
  }
  if (G6.rot){
    const R = G6.rot, a = R.w * dt; R.w *= Math.exp(-dt * 3.2);
    if (R.w < R.stop || G6.ptrs.size){ G6.rot = null; return false; }
    const T = W6.T, q = new T.Quaternion().setFromAxisAngle(R.ax, a), U = new T.Vector3(...g6V(G6.lat, G6.lon)).applyQuaternion(q);
    g6Turn(g6V(G6.lat, G6.lon), [U.x, U.y, U.z]); if (R.lockN) G6.head = 0; return true;
  }
  return false;
}

/* ---- the globe: the Earth, its air, the stars, the borders; the sky of the evening when you are down low ---- */
const G6_GV = `varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vN = normalize(position); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const G6_GF = `uniform sampler2D uDay; uniform sampler2D uNight; uniform float uHasDay; uniform float uHasNight; uniform vec3 uSun; uniform vec3 uCam; uniform float uT; uniform float uSty; uniform float uOff;
  varying vec2 vUv; varying vec3 vN; varying vec3 vW;
  void main(){
    vec3 n = normalize(vN);
    vec3 day = uHasDay > 0.5 ? texture2D(uDay, vUv).rgb : mix(vec3(0.05, 0.13, 0.25), vec3(0.09, 0.2, 0.33), 0.5 + 0.5 * n.y);
    if (uHasDay < 0.5){ vec2 g = abs(fract(vUv * vec2(24.0, 12.0)) - 0.5); float l = smoothstep(0.47, 0.5, max(g.x, g.y)); day += vec3(0.08, 0.12, 0.16) * l; }
    if (uSty > 0.5 && uSty < 1.5){ float o = smoothstep(0.01, 0.1, day.b - day.r), l = dot(day, vec3(0.3, 0.55, 0.15)); vec3 la = mix(vec3(0.8, 0.66, 0.42), vec3(0.64, 0.7, 0.42), smoothstep(0.0, 0.06, day.g - day.r * 0.97)) * (0.66 + l * 1.1);
      vec3 se = vec3(0.36, 0.6, 0.58) * (0.8 + l * 1.6); day = mix(la, se, o); vec2 g = abs(fract(vUv * vec2(24.0, 12.0)) - 0.5); day = mix(day, vec3(0.36, 0.24, 0.14), smoothstep(0.487, 0.496, max(g.x, g.y)) * 0.4); }
    else if (uSty > 1.5 && uSty < 2.5) day = mix(day, day * vec3(0.72, 1.3, 1.0) + vec3(0.03, 0.05, 0.03), 0.85);
    else if (uSty > 2.5) day = mix(vec3(dot(day, vec3(0.34, 0.5, 0.16))), day, 0.45) * vec3(0.88, 0.94, 1.04);
    float d = dot(n, uSun), lit = smoothstep(-0.14, 0.28, d);
    vec3 V = normalize(uCam - vW);
    vec3 col = day * (0.1 + 1.02 * lit);
    float ocean = smoothstep(0.015, 0.09, day.b - max(day.r, day.g) * 0.9) * (1.0 - smoothstep(0.42, 0.7, day.r + day.g));
    vec3 H = normalize(uSun + V); col += vec3(1.0, 0.9, 0.78) * pow(max(dot(n, H), 0.0), 70.0) * 0.5 * ocean * lit;
    vec3 nl = uHasNight > 0.5 ? texture2D(uNight, vUv).rgb : vec3(0.0); float L = max(nl.r, max(nl.g, nl.b));
    col += vec3(1.0, 0.74, 0.4) * pow(L, 1.7) * 1.5 * (1.0 - 0.9 * uOff) * (1.0 - smoothstep(-0.28, 0.04, d));
    col += vec3(0.95, 0.38, 0.12) * 0.13 * (smoothstep(-0.18, 0.0, d) - smoothstep(0.0, 0.22, d));
    float rim = pow(1.0 - max(dot(n, V), 0.0), 2.6);
    col = mix(col, vec3(0.38, 0.6, 1.0) * (0.25 + 0.95 * lit), rim * 0.62);
    gl_FragColor = vec4(col, 1.0);
  }`;
async function g6Build(){
  const T = W6.T, E = W6.idx && W6.idx.earth, R = W6.R;
  G6.scene = new T.Scene(); G6.cam = new T.PerspectiveCamera(G6_FOV, 1, 0.001, 60); W6.sz = null;
  const mat = o => { const m = new T.ShaderMaterial(o); G6.mats.push(m); return m; };
  const add = (o, order) => { o.renderOrder = order; G6.scene.add(o); G6.objs.push(o); return o; };
  const L = new T.TextureLoader(), an = Math.min(8, R.capabilities.getMaxAnisotropy());
  const load = url => L.loadAsync(url).then(t => { t.anisotropy = an; return t; }).catch(() => null);
  const black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true; G6.black = black;
  let day = null;
  if (E && E.lo){ w6Prog(0.35, 'Scarico la Terra…'); day = await load('data/world/' + E.lo); }
  if (!W6.on || !G6.scene){ day && day.dispose(); throw new Error('chiuso'); }
  const u = G6.u = { uDay: { value: day || black }, uNight: { value: black }, uHasDay: { value: day ? 1 : 0 }, uHasNight: { value: 0 }, uSun: { value: new T.Vector3(1, 0, 0) }, uCam: { value: new T.Vector3() }, uT: { value: 0 } };
  w6Prog(0.7, 'Accendo il globo…');
  m6Init(); u.uSty = M6.u.uSty; u.uOff = M6.u.uOff;
  // the sky, behind everything: black space far up, the evening down low (with the haze of the city below the horizon)
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    G6.su = { uRot: { value: new T.Matrix3() }, uTan: { value: new T.Vector2(1, 1) }, uUp: { value: new T.Vector3(0, 1, 0) }, uHz: { value: 0 }, uSpace: { value: 1 }, uSunW: { value: new T.Vector3(1, 0, 0) }, uFogC: M6.u.uFogC, uInc: { value: 0 }, uS0: { value: new T.Color(...((w6U().sky || [])[0] || [0.86, 0.53, 0.43])) }, uS1: { value: new T.Color(...((w6U().sky || [])[1] || [0.47, 0.3, 0.48])) }, uS2: { value: new T.Color(...((w6U().sky || [])[2] || [0.09, 0.1, 0.23])) } };
    G6.sky = add(new T.Mesh(g, mat({ uniforms: G6.su, depthTest: false, depthWrite: false,
      vertexShader: `varying vec2 vN; void main(){ vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `uniform mat3 uRot; uniform vec2 uTan; uniform vec3 uUp; uniform float uHz; uniform float uSpace; uniform float uInc; uniform vec3 uSunW; uniform vec3 uFogC; uniform vec3 uS0; uniform vec3 uS1; uniform vec3 uS2; varying vec2 vN;
        void main(){ vec3 d = normalize(uRot * vec3(vN.x * uTan.x, vN.y * uTan.y, -1.0)); float y = dot(d, uUp) - uHz;
          vec3 hz = uS0, mid = uS1, top = uS2;
          vec3 c = y < 0.0 ? mix(hz, uFogC, clamp(-y * 9.0, 0.0, 1.0)) : y < 0.2 ? mix(hz, mid, y / 0.2) : mix(mid, top, clamp((y - 0.2) / 0.55, 0.0, 1.0));
          float sd = max(dot(d, uSunW), 0.0); c += vec3(1.0, 0.58, 0.3) * pow(sd, 14.0) * 0.55 + vec3(1.0, 0.8, 0.55) * pow(sd, 420.0) * 0.9;
          c = mix(c, mix(vec3(0.95, 0.3, 0.14), vec3(0.2, 0.02, 0.03), clamp(y / 0.6, 0.0, 1.0)) * (y < 0.0 ? 0.55 : 1.0), uInc * 0.86);
          gl_FragColor = vec4(c * (1.0 - uSpace) + vec3(0.075, 0.008, 0.004) * uInc * uSpace, 1.0); }` })), -10);
    G6.sky.frustumCulled = false; }
  G6.globe = add(new T.Mesh(new T.SphereGeometry(1, 256, 128), mat({ uniforms: u, vertexShader: G6_GV, fragmentShader: G6_GF, depthWrite: false })), 1);
  // the air: a halo around the edge, brighter on the side of the Sun
  G6.halo = add(new T.Mesh(new T.SphereGeometry(1.06, 96, 48), mat({ uniforms: u, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uCam; uniform vec3 uSun; varying vec3 vW; void main(){ vec3 V = normalize(vW - uCam); float t0 = -dot(uCam, V); vec3 C = uCam + V * t0; float b = length(C);
      if (b < 1.0) discard; float g = exp(-(b - 1.0) * 46.0) * 0.95 + exp(-(b - 1.0) * 12.0) * 0.12; float s = smoothstep(-0.35, 0.65, dot(normalize(C), uSun));
      gl_FragColor = vec4(vec3(0.35, 0.58, 1.0) * g * (0.18 + 0.9 * s), 1.0); }` })), 3);
  G6.halo.frustumCulled = false;
  // the stars, very far away
  { const n = 1600, p = new Float32Array(n * 3), c = new Float32Array(n * 3); let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n; i++){ const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z); p[3 * i] = r * Math.cos(a) * 30; p[3 * i + 1] = z * 30; p[3 * i + 2] = r * Math.sin(a) * 30; const b = 0.35 + 0.65 * Math.pow(rnd(), 3); c[3 * i] = b; c[3 * i + 1] = b * (0.92 + 0.08 * rnd()); c[3 * i + 2] = b * (0.95 + 0.1 * rnd()); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
    const m = new T.PointsMaterial({ size: COARSE ? 1.6 : 1.4, sizeAttenuation: false, vertexColors: true, depthWrite: false }); G6.mats.push(m);
    G6.stars = add(new T.Points(g, m), 0); G6.stars.frustumCulled = false; }
  G6.src = '© OpenStreetMap · OpenFreeMap · NASA';
  for (const f of G6_BUILT) f(T, mat, add);
  G6.built = true;
  // the sharp Earth, the night lights, borders and names: after, without waiting
  if (E){
    if (E.day) load('data/world/' + E.day).then(t => { if (t && G6.u){ if (u.uDay.value !== black) u.uDay.value.dispose(); u.uDay.value = t; u.uHasDay.value = 1; G6.dirty = 3; } });
    if (E.night) L.loadAsync('data/world/' + E.night).then(t => {
      if (!G6.u) return t.dispose();
      // half the size is enough for the lights (and saves memory on the phone)
      const im = t.image, cv = document.createElement('canvas'); cv.width = Math.min(2048, im.width); cv.height = Math.min(1024, im.height);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); t.dispose();
      const ct = new T.CanvasTexture(cv); ct.anisotropy = an; u.uNight.value = ct; u.uHasNight.value = 1; G6.dirty = 3;
    }).catch(() => {});
    if (E.json) fetch('data/world/' + E.json).then(r => r.ok ? r.json() : null).then(j => { if (j && G6.scene){ G6.earth = j; g6Borders(j); G6.dirty = 3; G6.idx = null; } }).catch(() => {});
  }
}
function g6Borders(j){
  const T = W6.T, out = [];
  for (const e of j.b || []){
    let x = 0, y = 0, prev = null;
    for (let i = 0; i < e.length; i += 2){ x += e[i]; y += e[i + 1]; const v = g6V(y / 100, x / 100).map(c => c * 1.0004); if (prev) out.push(...prev, ...v); prev = v; }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(out), 3));
  const m = new T.LineBasicMaterial({ color: 0xffeedd, transparent: true, opacity: 0.3, depthWrite: false }); G6.mats.push(m); G6.bmat = m;
  const o = new T.LineSegments(g, m); o.renderOrder = 2; G6.scene.add(o); G6.objs.push(o); G6.blines = o;
}
function g6Release(){
  for (const o of G6.objs){ G6.scene && G6.scene.remove(o); o.geometry && o.geometry.dispose(); }
  for (const m of G6.mats) m.dispose();
  if (G6.u) for (const k of ['uDay', 'uNight']) if (G6.u[k].value && G6.u[k].value !== G6.black) G6.u[k].value.dispose();
  G6.black && G6.black.dispose();
  Object.assign(G6, { built: false, scene: null, cam: null, objs: [], mats: [], u: null, su: null, bmat: null, blines: null, stars: null, halo: null, globe: null, sky: null, black: null, earth: null, fly: null, rot: null, pts: null, idx: null });
  G6.ptrs.clear(); G6.g = null;
  if (W6.el){ $('.g6-ov', W6.el).textContent = ''; } G6.pool = []; G6.lpool = []; G6.meEl = null; G6.dropEl = null;
}

/* ---- one frame ---- */
const G6_PRE = [], G6_BUILT = []; // other parts drawing in the sky of the Mondo 616
function g6Frame(now){
  w6Size();
  const dt = G6.lastF ? clamp((now - G6.lastF) / 1000, 0, 0.1) : 0.016; G6.lastF = now;
  const moved = g6Controls(now, dt);
  if (!moved && !G6.dirty && !M6.up.length && (++G6.idle % 6)) return;
  if (G6.dirty) G6.dirty--;
  if (!reduced()){ W6.ft = W6.ft * 0.95 + dt * 0.05; if (W6.ft > 0.05 && W6.slow < 2 && now - W6.slowT > 3000 && moved){ W6.slow++; W6.slowT = now; } }
  g6Apply();
  const cam = G6.cam, u = G6.u, T = W6.T, r = cam.position.length(), hk = (r - 1) * G6_RK;
  // the Sun of the globe from the upper left of the screen: the day side faces us, the night and its lights on the right edge
  const C = cam.position.clone().normalize(), rt = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
  u.uSun.value.copy(C).multiplyScalar(0.8).addScaledVector(rt, -0.5).addScaledVector(up, 0.4).normalize();
  u.uCam.value.copy(cam.position); u.uT.value = (now - W6.t0) / 1000;
  // the evening sky down low
  const su = G6.su; su.uRot.value.setFromMatrix4(cam.matrixWorld); const tv = Math.tan(cam.fov * G6_D2R / 2); su.uTan.value.set(tv * cam.aspect, tv);
  su.uUp.value.copy(C); su.uHz.value = -Math.sqrt(Math.max(0, 1 - 1 / (r * r))); su.uSpace.value = smooth(25, 260, hk);
  { const A = g6Axes(G6.lat, G6.lon), s = [-0.78, 0.05, 0.24]; su.uSunW.value.set(A.E[0] * s[0] + A.U[0] * s[1] - A.N[0] * s[2], A.E[1] * s[0] + A.U[1] * s[1] - A.N[1] * s[2], A.E[2] * s[0] + A.U[2] * s[1] - A.N[2] * s[2]).normalize(); }
  G6.globe.visible = hk > 60; G6.halo.visible = hk > 300; G6.stars.visible = hk > 120;
  if (G6.stars.visible) G6.stars.position.copy(cam.position);
  if (G6.blines){ G6.blines.visible = G6.alt > 1300; G6.bmat.opacity = (0.16 + 0.22 * (1 - smooth(1500, 12000, G6.alt))) * smooth(1300, 2400, G6.alt); }
  m6Tick(now);
  for (const f of G6_PRE) f(now, dt, hk, C, rt, up);
  W6.R.render(G6.scene, cam);
  g6Over();
  const el = W6.el, cp = $('.g6-comp', el); cp.hidden = Math.abs(G6.head) < 0.03; if (!cp.hidden) cp.firstChild.style.transform = `rotate(${(-G6.head).toFixed(3)}rad)`;
  const b3 = $('.m6-3d', el), lab = G6.tc > 0.05 ? '2D' : '3D'; if (b3.textContent !== lab) b3.textContent = lab; b3.classList.toggle('off', G6.alt > 5500);
  if (G6.scA && now - G6.scT > 1600){ G6.scA = 0; $('.m6-scale', el).classList.remove('on'); }
  if (now - W6.nb.at > 260){ W6.nb.at = now; w6Hood(now); }
}
// the scale, while zooming (as in Maps)
function g6Scale(){
  const el = W6.el; if (!el || !G6.cam || G6.alt > 4000) return;
  const mpp = G6.alt * 1000 * 2 * Math.tan(G6.cam.fov * G6_D2R / 2) / el.clientHeight;
  const target = mpp * 90, p = Math.pow(10, Math.floor(Math.log10(target))), n = target / p >= 5 ? 5 : target / p >= 2 ? 2 : 1, m = n * p, px = m / mpp;
  const sc = $('.m6-scale', el); $('i', sc).style.width = px.toFixed(0) + 'px'; $('span', sc).textContent = m >= 1000 ? (m / 1000) + ' km' : m + ' m';
  sc.classList.add('on'); G6.scA = 1; G6.scT = performance.now();
}

/* ---- the places on the map: dots, groups of nearby places, names of countries, cities, neighbourhoods and seas ---- */
function g6Points(){
  if (G6.pts) return G6.pts;
  const out = []; if (!C6.data) return (G6.pts = out);
  const W = c6WhereAll();
  for (const k of [...Object.keys(C6.data.luoghi), ...Object.keys(c6O('nuovi'))]){
    const p = c6Place(k); if (!p || p.lat == null || !'rmi'.includes(p.tipo)) continue;
    const rows = W.get(k); if (!rows) continue;
    const cz = w6Short(c6ZoneName(p.zona)).split(/ e |, /)[0], gen = /^(Resto|Americhe|Europa|Asia|Africa|Oceani|Russia|Stato di|Fuori|Altre|Basi)/.test(cz);
    const oth = w6U().cz ? (w6U().cz.find(q => g6Km([p.lat, p.lon], q) < q[2]) || [])[3] || '' : null, area = oth != null ? '' : ((C6.data.zone || []).find(z => z[0] === p.zona) || [])[2] || '', hand = w6Hand(k);
    out.push({ k, la: p.lat, lo: p.lon, v: g6V(p.lat, p.lon), tipo: p.tipo, col: (hand && hand.col) || C6_COL[p.tipo] || '#ed732e', ico: (hand && hand.ico) || C6_IC[p.tipo] || '•', nome: p.nome, prec: p.prec, e: p.prec === 'e', model: !!(hand && M6_FP[hand.modello]), free: hand && M6_FREE[hand.modello] ? hand.modello : null,
      cz: oth != null ? oth : gen ? '' : cz, area: /^[A-Z]/.test(area) ? area : '', pri: rows.length + (hand ? 5 : 0) + (p.prec === 'e' ? 2 : p.prec === 'q' ? 1 : 0), sx: 0, sy: 0 });
  }
  out.sort((a, b) => b.pri - a.pri);
  return (G6.pts = out);
}
function g6Pool(arr, n, make){ const ov = $('.g6-ov', W6.el); while (arr.length < n){ const e = make(); ov.appendChild(e); arr.push(e); } for (let i = n; i < arr.length; i++) if (arr[i].style.display !== 'none') arr[i].style.display = 'none'; }
const G6_LC = { country: 0, 'water:ocean': 1, state: 2, city: 2, 'water:sea': 3, town: 3, suburb: 4, island: 5, village: 5, 'water:lake': 6, 'water:bay': 6, 'water:strait': 6, quarter: 6, neighbourhood: 6, hamlet: 7, islet: 8, isolated_dwelling: 9, locality: 9 };
function g6Over(){
  const el = W6.el, w = el.clientWidth, h = el.clientHeight, cam = G6.cam, cp = cam.position, T = W6.T, v = G6.tv || (G6.tv = new T.Vector3()), far = M6.fogFar;
  const proj = (V, lift) => {
    const d = V[0] * cp.x + V[1] * cp.y + V[2] * cp.z; if (d < 1 - 1e-12 - (lift || 0) * 3) return null;
    const k = 1 + (lift || 0), x = V[0] * k, y = V[1] * k, z = V[2] * k;
    if (far < Infinity && Math.hypot(x - cp.x, y - cp.y, z - cp.z) > far * 0.85) return null;
    v.set(x, y, z).project(cam); if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.12 || Math.abs(v.y) > 1.12) return null;
    return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h];
  };
  const taken = [], hit = (x, y, ww, hh) => taken.some(q => x < q[0] + q[2] && x + ww > q[0] && y < q[1] + q[3] && y + hh > q[1]);
  const uH = M6.u ? M6.u.uH.value : 0, sel = G6.sel && G6.sel.k;
  // the places, gathered when they would overlap
  const R = G6.alt < 120 ? 24 : 30, cl = [];
  for (const p of g6Points()){
    const s = proj(p.v, ((M6.ph.get(p.k) || 0) * uH + (M6.fh.get(p.k) || 0)) / M6_RM); if (!s) continue; p.sx = s[0]; p.sy = s[1];
    let c = null; if (p.k !== sel) for (const q of cl) if (!q.sel && Math.abs(q.x - p.sx) < R && Math.abs(q.y - p.sy) < R){ c = q; break; }
    if (c) c.items.push(p); else cl.push({ x: p.sx, y: p.sy, items: [p], sel: p.k === sel });
  }
  const big = G6.alt < 30;
  // places on the very same spot (a film that gives only the city or the neighbourhood): fanned out around it, each with its own pin
  if (G6.alt < 60){
    const out = [];
    for (const c of cl){
      const n = c.items.length; let span = 0;
      if (n > 1 && n <= 40) for (const a of c.items){ for (const b of c.items){ const d = g6Km([a.la, a.lo], [b.la, b.lo]); if (d > span) span = d; } if (span >= 0.06) break; }
      if (n < 2 || n > 40 || span >= 0.06){ out.push(c); continue; }
      const R0 = 36 + Math.min(n, 10) * 3;
      c.items.forEach((p, i) => { const ring = n <= 9, ang = ring ? -Math.PI / 2 + i / n * Math.PI * 2 : i * 2.39996 - Math.PI / 2, rr = ring ? R0 : 30 + 13 * Math.sqrt(i + 0.5);
        out.push({ x: c.x + Math.cos(ang) * rr, y: c.y + Math.sin(ang) * rr, items: [p], sel: p.k === sel, sp: [c.x, c.y] }); });
    }
    cl.length = 0; cl.push(...out);
  }
  g6Pool(G6.pool, cl.length, () => { const e = document.createElement('button'); e.type = 'button'; e.className = 'g6-m'; e.innerHTML = '<i></i><span></span>'; return e; });
  cl.forEach((c, i) => {
    const e = G6.pool[i], n = c.items.length, top = c.items[0], multi = n > 1;
    let label = top.nome;
    if (multi){
      const most = list => { const cnt = {}; for (const z of list) if (z) cnt[z] = (cnt[z] || 0) + 1; const b = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]; return b && cnt[b] * 2 >= n ? b : null; };
      const bc = most(c.items.map(p => p.cz)), ba = most(c.items.map(p => p.area));
      label = G6.alt < 60 || !(bc || ba) ? `${top.nome} e altri ${n - 1}` : bc || ba;
    }
    e._c = c; e.style.display = '';
    const cls = 'g6-m' + (multi ? ' cl' : big ? ' big' : '') + (c.sel ? ' on' : '') + (c.sp ? ' sp' : '');
    if (e.className.replace(/ nl/, '') !== cls) e.className = cls;
    if (c.sp){ const dx = c.sp[0] - c.x, dy = c.sp[1] - c.y; e.style.setProperty('--len', Math.hypot(dx, dy).toFixed(1) + 'px'); e.style.setProperty('--ang', Math.atan2(dy, dx).toFixed(3) + 'rad'); }
    e.style.setProperty('--c', multi ? '#e9e2da' : top.col);
    const it = e.firstChild, tx = multi ? String(n) : big ? top.ico : ''; if (it.textContent !== tx) it.textContent = tx;
    const sp = e.lastChild; if (sp.textContent !== label) sp.textContent = label;
    e.style.transform = `translate3d(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px,0)`;
    const r = multi ? 14 : big ? 14 : 7; taken.push([c.x - r, c.y - r, 2 * r, 2 * r]);
  });
  // the labels of the places where there is room (the most important first)
  cl.forEach((c, i) => { const e = G6.pool[i], lw = 16 + Math.min(28, e.lastChild.textContent.length) * 6.6, x = c.x + (c.items.length > 1 || big ? 17 : 9), y = c.y - 10;
    const ok = c.sel || !hit(x, y, lw, 20); e.classList.toggle('nl', !ok); if (ok) taken.push([x, y, lw, 20]); });
  // the blue dot (you) and the pin you dropped
  if (G6.me){ const s = proj(g6V(G6.me.la, G6.me.lo), 0); if (!G6.meEl){ G6.meEl = document.createElement('div'); G6.meEl.className = 'm6-dot'; $('.g6-ov', el).appendChild(G6.meEl); } G6.meEl.style.display = s ? '' : 'none'; if (s){ G6.meEl.style.transform = `translate3d(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px,0)`; taken.push([s[0] - 9, s[1] - 9, 18, 18]); } }
  if (G6.drop){ const s = proj(g6V(G6.drop.la, G6.drop.lo), 0); if (!G6.dropEl){ G6.dropEl = document.createElement('button'); G6.dropEl.type = 'button'; G6.dropEl.className = 'm6-drop'; G6.dropEl.innerHTML = '<i></i>'; $('.g6-ov', el).appendChild(G6.dropEl); } G6.dropEl._drop = G6.drop; G6.dropEl.style.display = s ? '' : 'none'; if (s){ G6.dropEl.style.transform = `translate3d(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px,0)`; taken.push([s[0] - 12, s[1] - 34, 24, 34]); } }
  else if (G6.dropEl) G6.dropEl.style.display = 'none';
  // names: Natural Earth from far away, the map's own names closer (first the ones this Earth adds)
  const labs = [];
  for (const L of w6U().labs || []){ if (G6.alt > L[4] || G6.alt < L[5]) continue; const s = proj(L.v || (L.v = g6V(L[2], L[3])), 0); if (!s) continue; const lw = L[1].length * (L[0] === 'k' ? 8.6 : L[0] === 'c' ? 8 : 7) + 8, x = s[0] - lw / 2, y = s[1] - 8; if (hit(x, y, lw, 16)) continue; taken.push([x, y, lw, 16]); labs.push([L[0], L[1], x, y, lw]); }
  const J = G6.earth;
  if (J && G6.alt > 1300){
    const zq = Math.log2(36000 / G6.alt) + 1;
    for (const c of J.c || []){ if (c[4] > zq + 0.6) continue; const s = proj(g6V(c[2], c[1]), 0); if (!s) continue; const lw = c[0].length * 7.6 + 8; const x = s[0] - lw / 2, y = s[1] - 7; if (hit(x, y, lw, 14)) continue; taken.push([x, y, lw, 14]); labs.push(['c', c[0], x, y]); if (labs.length > 40) break; }
    if (G6.alt < 5000) for (const p of J.p || []){ if (p[3] > zq * 1.7 - 3.2 && !(p[4] && zq > 3.2)) continue; const s = proj(g6V(p[2], p[1]), 0); if (!s) continue; const lw = p[0].length * 6.2 + 12; const x = s[0] - 4, y = s[1] - 7; if (hit(x, y, lw, 14)) continue; taken.push([x, y, lw, 14]); labs.push(['p', p[0], x, y]); if (labs.length > 70) break; }
  }
  if (G6.alt <= 2400){
    const list = m6Labels().filter(a => G6_LC[a.c] != null && !(a.c === 'state' && G6.alt < 250) && !(a.c === 'country' && G6.alt < 120)).sort((a, b) => (G6_LC[a.c] * 100 + a.r - a.cap * 60) - (G6_LC[b.c] * 100 + b.r - b.cap * 60));
    const seen = new Set();
    for (const a of list){
      if (seen.has(a.n)) continue;
      const s = proj(a.v, 0); if (!s) continue;
      const kind = a.c.startsWith('water:') ? 'w' : /^(country|state)$/.test(a.c) ? 'c' : /^(city)$/.test(a.c) ? 'k' : /^(town)$/.test(a.c) ? 't' : /^(suburb|quarter|neighbourhood)$/.test(a.c) ? 'q' : 'v';
      const cw = kind === 'k' ? 8.6 : kind === 't' ? 7.4 : kind === 'q' ? 7.6 : kind === 'c' ? 8 : 6.8, lw = a.n.length * cw + 8, lh = kind === 'k' ? 18 : 15, x = s[0] - lw / 2, y = s[1] - lh / 2;
      if (hit(x, y, lw, lh)) continue;
      taken.push([x, y, lw, lh]); seen.add(a.n); labs.push([kind, a.n, x, y, lw]); if (labs.length > 70) break;
    }
  }
  g6Pool(G6.lpool, labs.length, () => { const e = document.createElement('div'); e.className = 'g6-l'; return e; });
  labs.forEach((L, i) => { const e = G6.lpool[i]; if (e._t !== L[1]){ e._t = L[1]; e.textContent = L[1]; } const c = 'g6-l ' + L[0]; if (e.className !== c) e.className = c; e.style.display = ''; e.style.width = L[4] ? L[4] + 'px' : ''; e.style.transform = `translate3d(${L[2].toFixed(1)}px,${L[3].toFixed(1)}px,0)`; });
}
function g6Info(){
  const el = W6.el; if (!el || !C6.data) return;
  const pts = g6Points(), W = c6WhereAll(); let np = 0;
  for (const k of [...Object.keys(C6.data.luoghi), ...Object.keys(c6O('nuovi'))]){ const p = c6Place(k); if (p && 'rmi'.includes(p.tipo) && p.lat == null && W.has(k)) np++; }
  $('.g6-st', el).textContent = `${pts.length} luoghi sulla Terra`;
  const b = $('.g6-np', el); b.hidden = !np; b.textContent = `${np} senza punto`;
}

/* ---- touching the map: as in Maps ---- */
function g6Input(cv){
  const el = W6.el, P = G6.ptrs;
  const pt = e => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  let down = null, lastTap = { t: 0, x: 0, y: 0 }, tapT = 0, vel = null, longT = 0, two = null;
  const cancelLong = () => { clearTimeout(longT); longT = 0; };
  cv.addEventListener('pointerdown', e => {
    if (!W6.on || !G6.cam) return;
    try { cv.setPointerCapture(e.pointerId); } catch {}
    G6.fly = null; G6.rot = null; G6.dirty = 3; vel = null;
    const p = pt(e); P.set(e.pointerId, p);
    if (P.size === 1){
      const now = performance.now(), again = now - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 40;
      down = { x: p.x, y: p.y, t: now, moved: false, lockN: Math.abs(G6.head) < 0.03, orbit: e.pointerType === 'mouse' && (e.button === 2 || e.altKey || e.shiftKey), zd: again ? { y: p.y, at: p } : null, again };
      if (again) clearTimeout(tapT);
      cancelLong(); longT = setTimeout(() => { if (down && !down.moved && P.size === 1){ down.moved = true; down.long = true; g6Drop(p); } }, 560);
    }
    if (P.size === 2){
      cancelLong();
      const [a, b] = [...P.values()];
      G6.g = { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, mode: null, sy: 0, sd: 0 };
      two = { t: performance.now(), moved: false };
      if (down) down.moved = true;
    }
    e.preventDefault();
  });
  cv.addEventListener('pointermove', e => {
    if (!W6.on || !P.has(e.pointerId)) return;
    const p = pt(e), q = P.get(e.pointerId); P.set(e.pointerId, p); G6.dirty = 3;
    g6Apply();
    if (P.size >= 2 && G6.g){
      const g = G6.g, [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), an = Math.atan2(b.y - a.y, b.x - a.x), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const dy = m.y - g.m.y; g.sy += dy; g.sd += d - g.d;
      if (Math.abs(g.sy) + Math.abs(g.sd) > 8 && two) two.moved = true;
      // which gesture: both fingers up or down together, side by side, the gap unchanged = tilt; otherwise pinch, turn and drag
      if (!g.mode && Math.abs(g.sy) + Math.abs(g.sd) > 10){ const flat = Math.abs(Math.sin(an)) < 0.6; g.mode = flat && Math.abs(g.sy) > 2.2 * Math.abs(g.sd) && Math.abs(g.sy) > 9 ? 'tilt' : 'pinch'; }
      if (g.mode === 'tilt'){ const t = clamp(G6.tc - dy * 0.0062, 0, g6MaxTilt(G6.alt)); G6.auto = false; G6.tilt = t; g6Apply(); }
      else if (g.mode === 'pinch'){
        if (d > 10 && g.d > 10) g6Zoom(m, clamp(g.d / d, 0.6, 1.6));
        G6.head = G6.head - w6Ang(g.a, an); g6Apply();
        g6Grab(g.m, m);
      }
      G6.g = Object.assign(g, { d, a: an, m }); return;
    }
    if (!down) return;
    if (!down.moved && Math.hypot(p.x - down.x, p.y - down.y) > 6){ down.moved = true; cancelLong(); }
    if (!down.moved) return;
    // double tap and drag: one-handed zoom (down = closer)
    if (down.zd){ const f = Math.exp(-(p.y - q.y) * 0.011); g6Zoom(down.zd.at, f); return; }
    if (down.orbit){ G6.head += (p.x - q.x) * 0.006; G6.auto = false; G6.tilt = clamp(G6.tc - (p.y - q.y) * 0.005, 0, g6MaxTilt(G6.alt)); g6Apply(); return; }
    const now = performance.now(), A = g6Hit(q), qq = g6Grab(q, p, down.lockN);
    const dtt = Math.max(8, now - (vel ? vel.t : now - 16)) / 1000, spd = Math.hypot(p.x - q.x, p.y - q.y) / dtt;
    if (qq && A){ const T = W6.T, ax = new T.Vector3(qq.x, qq.y, qq.z), s = ax.length(); if (s > 1e-12){ const ang = 2 * Math.asin(Math.min(1, s)), w = ang / dtt; ax.divideScalar(s); vel = vel && vel.ax ? { ax: vel.ax.lerp(ax, 0.5).normalize(), w: vel.w * 0.5 + w * 0.5, s: vel.s * 0.5 + spd * 0.5, t: now } : { ax, w, s: spd, t: now }; } }
  });
  const up = e => {
    if (!P.has(e.pointerId)) return;
    P.delete(e.pointerId); if (P.size < 2) G6.g = null;
    if (P.size) return;
    cancelLong();
    const d = down; down = null;
    // two fingers, a quick tap without moving: zoom out
    if (two && !two.moved && performance.now() - two.t < 300){ two = null; g6FlyTo({ lat: G6.lat, lon: G6.lon, alt: Math.min(g6MaxA(), G6.alt * 2), head: G6.head }, 380); g6ScaleSoon(); return; }
    two = null;
    if (vel && performance.now() - vel.t < 90 && vel.s > 140 && !reduced()) G6.rot = { ax: vel.ax, w: Math.min(vel.w, 6), stop: vel.w * 0.04, lockN: !!(d && d.lockN) }; vel = null;
    if (!d || d.moved || d.long) return;
    if (performance.now() - d.t > 450) return;
    const p = pt(e), now = performance.now();
    if (d.again){ lastTap = { t: 0, x: 0, y: 0 }; const H = g6Hit(p); if (H){ const ll = g6LL(H), c = g6Slerp([G6.lat, G6.lon], ll, 0.5); g6FlyTo({ lat: c[0], lon: c[1], alt: Math.max(G6_MINA, G6.alt * 0.5), head: G6.head }, 420); g6ScaleSoon(); } return; }
    lastTap = { t: now, x: p.x, y: p.y }; clearTimeout(tapT); tapT = setTimeout(() => { if (W6.place || G6.drop) g6SheetHome(); }, 320);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => {
    if (!W6.on || !G6.cam) return; e.preventDefault(); e.stopPropagation(); G6.fly = null; G6.rot = null; G6.dirty = 3;
    const dy = clamp(e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY, -240, 240); g6Apply();
    if (e.shiftKey && !e.ctrlKey){ G6.auto = false; G6.tilt = clamp(G6.tc + dy * 0.003, 0, g6MaxTilt(G6.alt)); return; }
    g6Zoom(pt(e), Math.exp(dy * (e.ctrlKey ? 0.006 : 0.0018)));
  }, { passive: false });
}
function g6ScaleSoon(){ setTimeout(g6Scale, 60); setTimeout(g6Scale, 420); }
function g6Key(e, isDown){
  if (!isDown) return false;
  const k = (e.key || '').toLowerCase(), st = Math.min(8, G6.alt / G6_RK * 6) * 0.6 + 1e-6; G6.fly = null; G6.rot = null; G6.dirty = 3;
  const mv = (f, r) => { const c = Math.cos(G6.head), s = Math.sin(G6.head), dn = f * c - r * s, de = f * s + r * c; G6.lat = clamp(G6.lat + dn * st, -89.5, 89.5); G6.lon += de * st / Math.max(0.2, Math.cos(G6.lat * G6_D2R)); };
  if (e.shiftKey && (k === 'arrowleft' || k === 'arrowright')) G6.head += k === 'arrowleft' ? -0.12 : 0.12;
  else if (e.shiftKey && (k === 'arrowup' || k === 'arrowdown')){ G6.auto = false; G6.tilt = clamp(G6.tc + (k === 'arrowup' ? 0.08 : -0.08), 0, g6MaxTilt(G6.alt)); }
  else if (k === 'arrowup' || k === 'w') mv(1, 0);
  else if (k === 'arrowdown' || k === 's') mv(-1, 0);
  else if (k === 'arrowleft' || k === 'a') mv(0, -1);
  else if (k === 'arrowright' || k === 'd') mv(0, 1);
  else if (k === '+' || k === '=' || k === 'e'){ G6.alt = clamp(G6.alt * 0.8, G6_MINA, g6MaxA()); g6Scale(); }
  else if (k === '-' || k === 'q'){ G6.alt = clamp(G6.alt * 1.25, G6_MINA, g6MaxA()); g6Scale(); }
  else if (k === 'n') g6North();
  else return false;
  return true;
}
// where you are (the blue dot)
function g6Me(){
  const b = $('.m6-me', W6.el);
  if (G6.me && g6Km([G6.lat, G6.lon], [G6.me.la, G6.me.lo]) > 0.05){ g6FlyTo({ lat: G6.me.la, lon: G6.me.lo, alt: Math.min(G6.alt, 1.6), head: G6.head }); }
  if (!navigator.geolocation){ w6Chip('La posizione non è disponibile qui'); return; }
  b.classList.add('wait');
  navigator.geolocation.getCurrentPosition(p => {
    b.classList.remove('wait'); const first = !G6.me; G6.me = { la: p.coords.latitude, lo: p.coords.longitude, acc: p.coords.accuracy }; G6.dirty = 3; b.classList.add('on');
    if (first || g6Km([G6.lat, G6.lon], [G6.me.la, G6.me.lo]) > 0.05) g6FlyTo({ lat: G6.me.la, lon: G6.me.lo, alt: Math.min(Math.max(G6.alt, 1.2), 1.6), head: G6.head });
  }, err => { b.classList.remove('wait'); w6Chip(err && err.code === 1 ? 'Per vedere dove sei serve il permesso della posizione' : 'Non riesco a trovare dove sei, adesso'); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
}
// a long press drops a pin: where it is, and the places of the catalogue nearby
function g6Drop(p){
  const H = g6Hit(p); if (!H) return;
  const [la, lo] = g6LL(H); G6.drop = { la, lo }; G6.dirty = 3;
  if (navigator.vibrate) try { navigator.vibrate(12); } catch {}
  g6DropSheet(G6.drop);
}
function g6DropSheet(D){
  const near = g6Points().map(p => [p, g6Km([D.la, D.lo], [p.la, p.lo])]).filter(q => q[1] < 5).sort((a, b) => a[1] - b[1]).slice(0, 10);
  const hood = (() => { let best = null, bd = 3; for (const a of m6Labels()){ if (!/^(neighbourhood|suburb|quarter|village|town|city)$/.test(a.c)) continue; const d = g6Km([D.la, D.lo], [a.la, a.lo]); if (d < bd){ bd = d; best = a.n; } } return best; })();
  const km = d => d < 1 ? Math.round(d * 1000 / 10) * 10 + ' m' : d.toFixed(1).replace('.', ',') + ' km';
  g6ShowSheet(`<header style="--c:#ff5a5a"><span class="ic">⚑</span><div><b>Posizione segnata</b><small>${esc(hood || '')}${hood ? ' · ' : ''}${D.la.toFixed(5)}, ${D.lo.toFixed(5)}</small></div><button class="x" type="button" data-a="x" aria-label="Chiudi"><svg class="i"><use href="#i-close"/></svg></button></header>
    <div class="g6-bs"><a class="g6-b" href="https://maps.apple.com/?ll=${D.la},${D.lo}&q=${encodeURIComponent('Posizione segnata')}&z=17" target="_blank" rel="noopener">Apri in Mappe</a><button class="g6-b" type="button" data-a="v3" data-ll="${D.la},${D.lo}">Vista 3D</button></div>
    ${near.length ? `<h4>Luoghi Marvel qui vicino</h4><div class="g6-list">${near.map(([q, dd]) => `<button type="button" data-k="${esc(q.k)}"><span class="c6-ic" style="--c:${esc(q.col)}">${esc(q.ico)}</span><span><b>${esc(q.nome)}</b><small>${km(dd)} · ${esc((c6Place(q.k) || {}).dove || '')}</small></span></button>`).join('')}</div>` : '<p class="g6-note">Nessun luogo Marvel nel raggio di 5 km.</p>'}`, 'half', { drop: 1 });
}

/* ---- the sheet at the bottom (a panel on the left on a big screen): search, then the place ---- */
function g6SheetInit(){
  const el = W6.el, sh = $('.m6-sheet', el), grab = $('.m6-grab', sh), inp = $('.m6-q input', sh);
  let drag = null;
  const startDrag = e => { if (g6Wide()) return; sh._dragged = false; drag = { y: e.clientY, h: sh.offsetHeight - g6SheetY(), t: performance.now(), v: 0, ly: e.clientY, lt: performance.now() }; sh.classList.add('drag'); try { e.target.setPointerCapture(e.pointerId); } catch {} };
  const onMove = e => { if (!drag) return; if (Math.abs(e.clientY - drag.y) > 6) sh._dragged = true; const now = performance.now(), dy = e.clientY - drag.ly; drag.v = dy / Math.max(8, now - drag.lt); drag.ly = e.clientY; drag.lt = now; const vis = clamp(drag.h - (e.clientY - drag.y), 60, g6Det('full')); g6SheetPx(vis); };
  const onUp = () => { if (!drag) return; const vis = sh.offsetHeight - g6SheetY(), v = drag.v; drag = null; sh.classList.remove('drag');
    const ds = ['peek', 'half', 'full'].map(n => [n, g6Det(n)]); let best = ds[0];
    const goal = vis - v * 220; for (const q of ds) if (Math.abs(q[1] - goal) < Math.abs(best[1] - goal)) best = q;
    g6SheetSet(best[0]); if (best[0] !== 'full') inp.blur(); };
  for (const t of [grab, $('.m6-home .m6-sr', sh)]){ t.addEventListener('pointerdown', e => { if (e.target.closest('input,button')) return; startDrag(e); }); }
  sh.addEventListener('pointerdown', e => { const hd = e.target.closest('.w6-place header'); if (hd && !e.target.closest('button')) startDrag(e); });
  sh.addEventListener('pointermove', onMove); sh.addEventListener('pointerup', onUp); sh.addEventListener('pointercancel', onUp);
  grab.addEventListener('click', () => { if (sh._dragged){ sh._dragged = false; return; } const d = sh.dataset.d; g6SheetSet(d === 'peek' ? 'half' : d === 'half' ? 'full' : 'peek'); });
  inp.addEventListener('focus', () => { g6SheetSet('full'); g6Search(inp.value); });
  let qt = 0; inp.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => g6Search(inp.value), 110); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); const b = $('.m6-res button', sh); if (b) b.click(); inp.blur(); } });
  $('.m6-res', sh).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; inp.blur(); g6Result(b); });
  $('.w6-place', sh).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; g6PanelClick(b); });
  addEventListener('resize', () => { if (W6.on) g6SheetSet(sh.dataset.d, true); });
  g6SheetSet('peek', true);
}
const g6Wide = () => W6.el && W6.el.clientWidth >= 760;
function g6Det(n){ const el = W6.el, H = el.clientHeight, sh = $('.m6-sheet', el), safe = parseFloat(getComputedStyle(sh).paddingBottom) || 0; return n === 'full' ? (sh.offsetHeight || H - 64) : n === 'half' ? Math.round(H * 0.46) : 104 + safe; }
function g6SheetY(){ const sh = $('.m6-sheet', W6.el), m = /translateY\(([-\d.]+)px\)/.exec(sh.style.transform || ''); return m ? +m[1] : 0; }
function g6SheetPx(vis){ const el = W6.el, sh = $('.m6-sheet', el); if (g6Wide()){ sh.style.transform = ''; el.style.setProperty('--sheet', '0px'); return; } const H = sh.offsetHeight || g6Det('full'); sh.style.transform = `translateY(${Math.max(0, H - vis).toFixed(0)}px)`; el.style.setProperty('--sheet', Math.min(vis, g6Det('half')).toFixed(0) + 'px'); }
function g6SheetSet(d, now){ const sh = $('.m6-sheet', W6.el); sh.dataset.d = d; if (now) sh.classList.add('drag'); g6SheetPx(g6Det(d)); if (now) requestAnimationFrame(() => sh.classList.remove('drag')); }
function g6ShowSheet(html, det, st){
  const el = W6.el, sh = $('.m6-sheet', el), pl = $('.w6-place', sh);
  pl.innerHTML = html; pl.hidden = false; $('.m6-home', sh).hidden = true; pl.scrollTop = 0;
  W6.place = st || { any: 1 }; el.classList.add('psel');
  if (!st || !st.drop){ if (G6.drop){ G6.drop = null; } }
  g6SheetSet(det || 'half');
  G6.dirty = 3;
}
function g6SheetHome(quiet){
  const el = W6.el; if (!el) return; const sh = $('.m6-sheet', el);
  $('.w6-place', sh).hidden = true; $('.m6-home', sh).hidden = false;
  W6.place = null; G6.sel = null; G6.list = null; G6.drop = null; el.classList.remove('psel'); G6.dirty = 3;
  const inp = $('.m6-q input', sh); if (!quiet && inp.value.trim()) g6SheetSet('half'); else { if (quiet){ inp.value = ''; $('.m6-res', sh).textContent = ''; } g6SheetSet('peek'); }
}
// search: places of the catalogue, titles, cities and countries of the real world
function g6Search(q){
  const box = $('.m6-res', W6.el), n = c6Norm(String(q || '').trim());
  if (!C6.data){ box.textContent = ''; return; }
  if (!n){ box.innerHTML = `<p class="g6-note">Scrivi il nome di un luogo (Sanctum, Wakanda…), di un titolo (Ant-Man, Daredevil…) o di una città.</p>`; return; }
  const score = (s, w) => { const t = c6Norm(s); if (!t) return 0; if (t === n) return 6 * w; if (t.startsWith(n)) return 4 * w; if (t.includes(' ' + n)) return 3 * w; if (t.includes(n)) return 2 * w; return 0; };
  const W = c6WhereAll(), P = [];
  for (const k of [...Object.keys(C6.data.luoghi), ...Object.keys(c6O('nuovi'))]){
    const p = c6Place(k); if (!p || !W.has(k)) continue;
    const s = Math.max(score(p.nome, 3), score(p.dove, 1.4), score(k.replace(/-/g, ' '), 1)); if (!s) continue;
    P.push([s + (p.lat != null ? 0.5 : 0), p]);
  }
  P.sort((a, b) => b[0] - a[0]);
  const Tt = C6.data.titoli.map(t => [score(t[0], 3), t]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 6);
  const Cc = [];
  if (G6.earth){ for (const c of G6.earth.p || []){ const s = score(c[0], 2); if (s) Cc.push([s - c[3] * 0.05, c[0], c[2], c[1], 'Città']); } for (const c of G6.earth.c || []){ const s = score(c[0], 2); if (s) Cc.push([s + 0.5, c[0], c[2], c[1], 'Paese']); } }
  Cc.sort((a, b) => b[0] - a[0]);
  let h = '';
  if (P.length) h += `<h4>Luoghi · ${esc(w6U().nome)}</h4>` + P.slice(0, 14).map(([, p]) => `<button type="button" data-k="${esc(p.k)}"><span class="c6-ic" style="--c:${esc(C6_COL[p.tipo] || '#999')}">${esc(C6_IC[p.tipo] || '•')}</span><span><b>${esc(p.nome)}</b><small>${esc(p.dove || '')}${p.lat == null ? ' · senza punto' : ''}</small></span></button>`).join('');
  if (Tt.length) h += `<h4>Titoli</h4>` + Tt.map(([, t]) => { const nn = c6Rows616(t[0]).filter(r => r.s !== -1).length; return `<button type="button" data-t="${esc(t[0])}"><span class="c6-ic t">${esc(c6Year(t[0]) || '·')}</span><span><b>${esc(t[0])}</b><small>${nn === 1 ? '1 luogo' : nn + ' luoghi'}</small></span></button>`; }).join('');
  if (Cc.length) h += `<h4>Città e paesi</h4>` + Cc.slice(0, 6).map(c => `<button type="button" data-ll="${c[2]},${c[3]}" data-c="${c[4]}"><span class="c6-ic w">◎</span><span><b>${esc(c[1])}</b><small>${c[4]}</small></span></button>`).join('');
  box.innerHTML = h || `<p class="g6-note">Niente con «${esc(q)}».</p>`;
}
function g6Result(b){
  if (b.dataset.k){ g6Sel(b.dataset.k, true); return; }
  if (b.dataset.t){ g6Title(b.dataset.t); return; }
  if (b.dataset.ll){ const [la, lo] = b.dataset.ll.split(',').map(Number); g6SheetSet('peek'); g6FlyTo({ lat: la, lon: lo, alt: b.dataset.c === 'Paese' ? 1800 : 30, head: 0, auto: true }); }
}
// the whole set on the screen (the places of a title)
function g6Fit(list, then){
  if (!list.length) return;
  let x = 0, y = 0, z = 0; for (const p of list){ const v = g6V(p[0], p[1]); x += v[0]; y += v[1]; z += v[2]; }
  const c = g6LL([x, y, z]); let span = 0; for (const p of list) span = Math.max(span, g6Km(c, p));
  const vis = g6Det(g6Wide() ? 'peek' : 'half') / W6.el.clientHeight, alt = clamp(span * 2.9 / (1 - vis * 0.6) + 0.8, 0.9, g6FitAlt());
  const off = g6Wide() ? 0 : span * 0.35 * vis; // a little higher: the sheet covers the bottom
  const A = g6Axes(c[0], c[1]), vv = g6V(c[0], c[1]).map((q, i) => q - A.N[i] * off / G6_RK), cc = g6LL(vv);
  g6FlyTo({ lat: cc[0], lon: cc[1], alt, head: 0 }, null, then);
}
function g6Title(t){
  const rows = c6Rows616(t).filter(r => r.s !== -1), pts = g6Points(), on = rows.map(r => pts.find(p => p.k === r.k)).filter(Boolean);
  G6.list = { t, keys: rows.map(r => r.k) };
  g6ShowSheet(`<header style="--c:#e9e2da"><span class="ic t">${esc(c6Year(t) || '·')}</span><div><b>${esc(t)}</b><small>${rows.length === 1 ? '1 luogo' : rows.length + ' luoghi'}${on.length < rows.length ? ` · ${on.length} sulla Terra` : ''}</small></div><button class="x" type="button" data-a="x" aria-label="Chiudi"><svg class="i"><use href="#i-close"/></svg></button></header>
    <div class="g6-list">${rows.map(r => { const p = r.p, q = pts.find(x => x.k === r.k); return `<button type="button" data-k="${esc(r.k)}"${q ? '' : ' class="off"'}><span class="c6-ic" style="--c:${esc(C6_COL[p.tipo] || '#999')}">${esc(C6_IC[p.tipo] || '•')}</span><span><b>${esc(p.nome)}</b><small>${esc(p.dove || '')}${q ? '' : ' · non sulla Terra'}</small></span></button>`; }).join('')}</div>
    ${w6Prod(t) != null ? `<div class="g6-bs"><button class="g6-b" type="button" data-p="${w6Prod(t)}">Scheda del titolo</button></div>` : ''}`, 'half', { title: t });
  g6Fit(on.map(p => [p.la, p.lo]));
}
// the sheet of a place of the catalogue
function g6PlaceHtml(k, opt){
  const p = c6Place(k); if (!p) return '';
  const rows = c6Where(k).filter(r => r.s !== -1), hand = w6Hand(k);
  const tipo = (C6.data.tipi || {})[p.tipo] || '', pr = p.lat != null ? (C6_PREC[p.prec] ? 'punto: ' + C6_PREC[p.prec] : '') : 'nessun punto';
  const X = '<button class="x" type="button" data-a="x" aria-label="Chiudi"><svg class="i"><use href="#i-close"/></svg></button>';
  const rowsH = rows.map(r => { const pi = w6Prod(r.t), y = c6Year(r.t); return `<${pi != null ? `button type="button" data-p="${pi}"` : 'div'} class="g6-r"><em>${esc(y)}</em><b>${esc(r.t)}</b>${r.nota ? `<span>${esc(r.nota)}</span>` : ''}</${pi != null ? 'button' : 'div'}>`; }).join('');
  const cis = hand ? (hand.pers || []).map(w6Card).filter(x => x != null) : [];
  const on = p.lat != null && 'rmi'.includes(p.tipo);
  const maps = p.lat != null ? `<a class="g6-b" href="https://maps.apple.com/?ll=${p.lat},${p.lon}&q=${encodeURIComponent(p.nome)}&z=${p.prec === 'e' ? 17 : p.prec === 'q' ? 14 : p.prec === 'c' ? 11 : 6}" target="_blank" rel="noopener">Apri in Mappe</a>` : '';
  return `<header style="--c:${esc((hand && hand.col) || C6_COL[p.tipo] || '#ed732e')}"><span class="ic">${esc((hand && hand.ico) || C6_IC[p.tipo] || '•')}</span><div><b>${esc(p.nome)}</b><small>${esc(hand && hand.alias ? hand.alias : tipo)}${pr ? ' · ' + esc(pr) : ''}</small></div>${X}</header>
    <div class="g6-bs top">${opt && opt.back ? '<button class="g6-b" type="button" data-a="back">‹ Elenco</button>' : ''}${(w6Btn[k] || []).map((b, i) => `<button class="g6-b go" type="button" data-x="${i}">${esc(b[0])}</button>`).join('')}${on ? '<button class="g6-b go" type="button" data-a="v3">Vista 3D</button>' : ''}${maps}<button class="g6-b" type="button" data-a="cat" data-k="${esc(k)}">Nel catalogo</button></div>
    ${w6TwinHtml(k)}<div class="dove">${esc((hand && hand.dove) || p.dove || '')}</div>
    ${hand && hand.testo ? `<p>${esc(hand.testo)}</p>` : ''}
    ${rowsH ? `<h4>Nei titoli</h4><div class="g6-rows">${rowsH}</div>` : ''}
    ${cis.length ? `<h4>Personaggi</h4><div class="chips">${cis.map(ci => `<button type="button" data-c="${ci}">${esc(CARDS.cards[ci].n)}</button>`).join('')}</div>` : ''}
    ${p.fonte ? `<p class="g6-note">Posizione: ${esc(p.fonte)}</p>` : ''}`;
}
// the same place on another Earth: the pairs written in the catalogue (tools/catalogo/gemelli.txt), and whatever stands on the same spot
function w6Twins(k){
  const D = C6.data, p = D && c6Place(k); if (!p) return []; const me = c6Uni(p.zona), out = new Map();
  for (const g of D.gemelli || []) if (g.includes(k)) for (const q of g) if (q !== k) out.set(q, 0);
  const said = new Set([...out.keys()].map(q => D.luoghi[q] && c6Uni(D.luoghi[q][2])));
  if (p.lat != null && (p.prec === 'e' || p.prec === 'q')) for (const q of Object.keys(D.luoghi)){ const L = D.luoghi[q], u = c6Uni(L[2]); if (u === me || L[4] == null || !w6Has(u) || said.has(u) || (L[6] !== 'e' && L[6] !== 'q')) continue; const d = g6Km([p.lat, p.lon], [L[4], L[5]]); if (d < 0.06) out.set(q, d); }
  return [...out.keys()].map(c6Place).filter(q => q && q.lat != null && c6Uni(q.zona) !== me && w6Has(c6Uni(q.zona)) && c6Where(q.k).some(r => r.s !== -1));
}
const w6Btn = {}; // more buttons for a place: key → [[text, what it does]]
function w6TwinHtml(k){ const T = w6Twins(k); return T.length ? `<div class="w6-tw"><small>Lo stesso posto su un'altra Terra</small>${T.map(q => `<button type="button" data-tw="${esc(q.k)}"><i>${esc(c6Uni(q.zona))}</i><span>${esc(q.nome)}</span></button>`).join('')}</div>` : ''; }
// how close to come to a place: a building from just above the roofs, a city from higher up
const g6AltFor = p => { const m = w6Hand(p.k) && w6Hand(p.k).modello; return m && M6_VIEW(m).alt ? M6_VIEW(m).alt : m === 'tiamut' ? 24 : m === 'raft' ? 1.4 : g6AltFor0(p); };
const g6AltFor0 = p => p.prec === 'e' ? (w6Hand(p.k) && w6Hand(p.k).modello === 'tower' ? 1.3 : 0.6) : p.prec === 'q' ? 2.4 : p.prec === 'c' ? 14 : 420;
function g6Sel(k, fly){
  const p = c6Place(k); if (!p) return;
  const back = !!(G6.list && G6.list.keys.includes(k)), list = back ? G6.list : null;
  G6.sel = { k };
  g6ShowSheet(g6PlaceHtml(k, { back }), 'half', { k });
  G6.list = list;
  if (p.lat != null && 'rmi'.includes(p.tipo)){
    if (fly) g6Go(p, g6AltFor(p));
    else if (g6Km([G6.lat, G6.lon], [p.lat, p.lon]) > G6.alt * 0.3) g6Go(p, G6.alt);
  }
  BB('mondo616-luogo', k);
}
// fly to a place, leaving it a little above the middle (the sheet covers the bottom of the screen)
function g6Go(p, alt, extra){
  const vis = g6Wide() ? 0 : g6Det('half') / W6.el.clientHeight, A = g6Axes(p.lat, p.lon), t = (extra && extra.tilt != null) ? extra.tilt : (extra && extra.auto) || G6.d3 ? g6AutoTilt(alt) : Math.min(G6.tilt, g6MaxTilt(alt));
  const off = alt * Math.tan(G6_FOV * G6_D2R / 2) * vis * 0.9 / Math.max(0.35, Math.cos(t)), head = extra && extra.head != null ? extra.head : G6.head;
  const F = [0, 1, 2].map(i => A.N[i] * Math.cos(head) + A.E[i] * Math.sin(head)), c = g6LL(g6V(p.lat, p.lon).map((q, i) => q - F[i] * off / G6_RK));
  g6FlyTo(Object.assign({ lat: c[0], lon: c[1], alt, head }, extra || {}));
}
function g6Pick(c){
  const it = c.items;
  if (it.length === 1){ g6Sel(it[0].k); return; }
  let span = 0; for (const a of it) for (const b of it) span = Math.max(span, g6Km([a.la, a.lo], [b.la, b.lo]));
  if (span < 0.03 || G6.alt <= 0.4){ g6List(it); return; }
  let x = 0, y = 0, zz = 0; for (const p of it){ x += p.v[0]; y += p.v[1]; zz += p.v[2]; }
  const [la, lo] = g6LL([x, y, zz]);
  g6FlyTo({ lat: la, lon: lo, alt: clamp(span * 2.6, G6_MINA * 4, G6.alt * 0.55), head: G6.head });
}
function g6List(items){
  G6.list = { keys: items.map(p => p.k) }; G6.sel = null;
  g6ShowSheet(`<header style="--c:#e9e2da"><span class="ic">${items.length}</span><div><b>${esc(items[0].cz || items[0].nome)}</b><small>${items.length} luoghi qui</small></div><button class="x" type="button" data-a="x" aria-label="Chiudi"><svg class="i"><use href="#i-close"/></svg></button></header>
    <div class="g6-list">${items.map(p => `<button type="button" data-k="${esc(p.k)}"><span class="c6-ic" style="--c:${esc(p.col)}">${esc(p.ico)}</span><span><b>${esc(p.nome)}</b><small>${esc((c6Place(p.k) || {}).dove || '')}</small></span></button>`).join('')}</div>`, 'half', { list: 1 });
}
function g6PanelClick(b){
  const a = b.dataset.a;
  if (a === 'x'){ g6SheetHome(); return; }
  if (b.dataset.x != null){ const q = G6.sel && w6Btn[G6.sel.k]; if (q && q[+b.dataset.x]) q[+b.dataset.x][1](); return; }
  if (b.dataset.tw){ const q = c6Place(b.dataset.tw); if (q && window.w6To) w6To(c6Uni(q.zona), { k: q.k, stay: true }); return; }
  if (a === 'cat' && b.dataset.k){ c6OpenPlace(b.dataset.k); return; }
  if (a === 'back' && G6.list){ if (G6.list.t) g6Title(G6.list.t); else g6List(G6.list.keys.map(k => g6Points().find(p => p.k === k)).filter(Boolean)); return; }
  if (a === 'v3'){
    const p = b.dataset.ll ? { lat: +b.dataset.ll.split(',')[0], lon: +b.dataset.ll.split(',')[1], prec: 'e', k: '' } : G6.sel && c6Place(G6.sel.k);
    const fm = p && p.k && w6Hand(p.k) && w6Hand(p.k).modello;
    if (p && p.lat != null && M6_VIEW(fm).v3){ const V = M6_VIEW(fm).v3; g6Go(V[3] ? { lat: V[3][0], lon: V[3][1] } : p, V[0], { tilt: Math.min(V[1], g6MaxTilt(V[0])), head: V[2] != null ? V[2] : G6.head }); return; }
    if (p && p.lat != null && (fm === 'tiamut' || fm === 'raft')){ const alt = fm === 'tiamut' ? 13 : 0.5; g6Go(p, alt, { tilt: Math.min(fm === 'tiamut' ? 1.24 : 1.05, g6MaxTilt(alt)), head: fm === 'tiamut' ? 0 : G6.head + (Math.abs(G6.tc) < 0.3 ? 0.5 : 0) }); return; }
    if (p && p.lat != null){ const alt = p.prec === 'e' ? (w6Hand(p.k) && w6Hand(p.k).modello === 'tower' ? 0.9 : 0.42) : p.prec === 'q' ? 1.2 : Math.min(G6.alt, 6); g6Go(p, alt, { tilt: Math.min(1.12, g6MaxTilt(alt)), head: G6.head + (Math.abs(G6.tc) < 0.3 ? 0.5 : 0) }); }
    return;
  }
  if (b.dataset.k){ g6Sel(b.dataset.k, true); return; }
  if (b.dataset.p != null){ openTitle(+b.dataset.p, true); return; }
  if (b.dataset.c != null){ openCard(+b.dataset.c, true); }
}
// the globe on screen: built the first time, then where to look (a place, or the whole Earth)
async function g6Show(target){
  if (W6.busy) return; W6.busy = true;
  const el = W6.el;
  try {
    W6.mode = 'globe'; el.classList.add('globe');
    if (!G6.built){ el.classList.add('loading'); w6Prog(0.2, 'Preparo il globo…'); await g6Build(); }
    $('.w6-osm', el).textContent = G6.src;
    G6.pts = null; G6.dirty = 3; G6.lastF = 0; g6Info(); g6SheetHome(true);
    const p = target && target.k && C6.data ? c6Place(target.k) : null;
    if (p && p.lat != null){ if (!G6.seen){ G6.seen = true; g6Apply(); Object.assign(G6, { lat: p.lat - 8, lon: p.lon - 25, alt: g6FitAlt(), head: 0, auto: true }); } setTimeout(() => g6Sel(target.k, !target.stay), 50); }
    else if (!G6.seen){ G6.seen = true; g6Apply(); const fa = g6FitAlt(); const at = w6U().at || [36, -58]; Object.assign(G6, { lat: at[0] - 6, lon: at[1] + 23, alt: fa * 1.25, head: 0, auto: true }); if (!reduced()) g6FlyTo({ lat: at[0], lon: at[1], alt: fa, head: 0 }, 2400); else Object.assign(G6, { lat: at[0], lon: at[1], alt: fa });
      setTimeout(() => { if (W6.on) w6Chip(COARSE ? 'Trascina per spostarti · pizzica per avvicinarti fino alla strada · due dita su e giù per inclinare · tocco lungo per segnare un punto' : 'Trascina per spostarti · rotella per avvicinarti fino alla strada · tasto destro (o Maiusc) per girare e inclinare', 7000); }, 900); }
    el.classList.remove('loading'); await w6Fade(false);
  } catch (e){
    console.error(e); BB('mondo616-errore', 'globo ' + String(e && e.message || e).slice(0, 90));
    el.classList.remove('loading'); await w6Fade(false); W6.busy = false; w6Close(); toast('Non riesco a mostrare il globo adesso'); return;
  } finally { W6.busy = false; }
}
window.__g6 = G6; window.__m6 = M6; window.__g6fn = { g6Sel, g6Pick, g6Show, g6FlyTo, g6Title, g6Search, g6Go, c6Fly, c6Place, g6Apply }; // per le prove nel sandbox

/* ---- 93-c616.js ---- */
/* ================= Catalogo dei luoghi del 616 (Mondo 616, fase 2). La bozza è data/catalogo616.json, scritta da Claude
   (sorgente in tools/catalogo): ogni titolo del ramo 616 con i suoi luoghi, ogni luogo con zona, tipo e posizione.
   Qui l'utente la corregge. Le correzioni restano in doc.cat616 e si salvano con la mappa:
   s voce confermata (1) o tolta (-1) · n nota riscritta · p luogo corretto (nome, dove, tipo, zona) ·
   nuovi luoghi aggiunti a mano · add voci aggiunte ai titoli. Una voce è "titolo|luogo". ================= */
const C6 = { on: false, busy: false, data: null, w6k: new Set(), el: null, uni: '616', view: 't', q: '', tipi: new Set(), st: '', open: new Set(), shut: new Set(), zopen: new Set(), ed: null };
const C6_COL = { r: '#7fd1a8', m: '#ed732e', i: '#c79bff', s: '#6fc3ff', d: '#ff86b0', x: '#e9d27a' };
const C6_IC = { r: 'R', m: 'M', i: 'I', s: 'S', d: 'D', x: 'X' };
const C6_PREC = { e: 'edificio', q: 'quartiere', c: 'città', r: 'regione' };
const C6_K = ['s', 'n', 'p', 'nuovi', 'add'];
const c6Norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const c6O = k => (doc && doc.cat616 && doc.cat616[k]) || {};
const c6G = (k, id) => c6O(k)[id];
function c6E(){ const e = doc.cat616 || (doc.cat616 = { v: 1 }); for (const k of C6_K) e[k] = e[k] || {}; return e; }
function c6Tidy(){ const e = doc.cat616; if (!e) return; for (const k of C6_K) if (e[k] && !Object.keys(e[k]).length) delete e[k]; if (!C6_K.some(k => e[k])) delete doc.cat616; }
function c6Changed(){ const e = c6E(); e.ts = new Date().toISOString(); c6Tidy(); markDirty(); maybeExplainSaving(); c6Prog(); c6List(); }
const c6Base = k => (C6.data && C6.data.luoghi[k]) || c6G('nuovi', k) || null;
function c6Place(k){
  const b = c6Base(k); if (!b) return null;
  const o = c6G('p', k) || {};
  const ll = Array.isArray(o.ll) ? o.ll : null;
  return { k, nome: o.nome != null ? o.nome : b[0], dove: o.dove != null ? o.dove : b[1], zona: o.zona || b[2], tipo: o.tipo || b[3], lat: ll ? ll[0] : b[4], lon: ll ? ll[1] : b[5], prec: ll ? 'e' : b[6] || '', fonte: ll ? 'posizione corretta da te' : b[7] || '', llFix: !!ll, mine: !C6.data.luoghi[k], fixed: !!c6G('p', k) };
}
const c6Title = t => C6.data.titoli.find(x => x[0] === t);
// every zone belongs to the 616 unless it names another universe (4th field): those places live in the catalogue of their own universe
const c6Uni = z => (C6.data.zone.find(x => x[0] === z) || [])[3] || '616';
const c6Unis = () => [['616', 'Terra-616'], ...C6.data.zone.filter(z => z[3]).map(z => [z[3], z[1]])];
const c6UniName = u => (c6Unis().find(x => x[0] === u) || [u, 'Terra-' + u])[1];
const c6Filt = () => !!(C6.q || C6.tipi.size || C6.st || C6.uni !== '616');
const c6InU = r => !!C6.q || c6Uni(r.p.zona) === C6.uni; // a search looks everywhere
const c6Rows616 = t => c6Rows(t).filter(r => c6Uni(r.p.zona) === W6.uni); // the rows of the Earth you are on
function c6Row(t, k, nota0, added, s0){
  const id = t + '|' + k, n = c6G('n', id), us = c6G('s', id), s = us != null ? us : s0 || 0, raw = n != null ? n : nota0;
  return { t, k, id, p: c6Place(k), nota: raw.replace(/^\?\s*/, ''), nota0: nota0.replace(/^\?\s*/, ''), s, s0: s0 || 0, dv: !s && raw.startsWith('?'), added, edited: n != null };
}
function c6Rows(t){
  const T = c6Title(t), out = [];
  for (const [k, nota, ok] of (T ? T[2] : [])) out.push(c6Row(t, k, nota, false, ok === 1 ? 1 : 0));
  for (const k of (c6G('add', t) || [])) out.push(c6Row(t, k, '', true, 0));
  return out.filter(r => r.p);
}
function c6Where(k){ const out = []; for (const T of C6.data.titoli){ const r = c6Rows(T[0]).find(x => x.k === k); if (r) out.push(r); } return out; }
// all the places at once (for the globe): key → the titles where it is still listed
function c6WhereAll(){ const m = new Map(); for (const T of C6.data.titoli) for (const r of c6Rows616(T[0])){ if (r.s === -1) continue; let a = m.get(r.k); if (!a) m.set(r.k, a = []); a.push(r); } return m; }
function c6Year(t){ const pi = w6Prod(t); return pi != null ? CARDS.prods[pi][2].slice(0, 4) : ''; }
async function c6Load(){
  if (C6.data) return;
  const [d] = await Promise.all([
    fetch('data/catalogo616.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('nocat'); return r.json(); }),
    w6Index()]);
  C6.data = d; W6.z3k = null;
}
async function c6Open(st, uni){
  if (C6.on || C6.busy) return;
  C6.busy = true; BB('catalogo616-apri');
  try { await c6Load(); }
  catch (e){ C6.busy = false; toast('Non riesco a caricare il catalogo dei luoghi adesso'); return; }
  C6.busy = false;
  const el = c6Dom(); el.hidden = false; C6.on = true;
  c6SetUni(uni || '616');
  if (typeof st === 'string'){ C6.st = st; C6.shut.clear(); }
  c6Chips(); c6Prog(); c6List();
}
function c6SetUni(u){
  C6.uni = c6Unis().some(x => x[0] === u) ? u : '616'; C6.shut.clear();
  $('.c6-tt small', C6.el).textContent = c6UniName(C6.uni) + (C6.uni === '616' ? ' · luoghi e posizioni' : ' · luoghi');
}
async function c6OpenPlace(k){ const p = C6.data && c6Place(k); await c6Open(undefined, p ? c6Uni(p.zona) : '616'); if (C6.on && c6Place(k)) c6Edit({ k }); }
function c6Close(){ if (C6.ed) c6EdClose(); C6.on = false; if (C6.el) C6.el.hidden = true; if (W6.on){ W6.dirty = 2; G6.dirty = 3; G6.pts = null; } }
window.__c6 = C6; window.__c6open = c6Open; window.__c6edits = () => doc && doc.cat616; // per le prove nel sandbox
function c6Dom(){
  if (C6.el) return C6.el;
  const el = document.createElement('div'); el.id = 'c6'; el.hidden = true;
  el.innerHTML = `<header class="c6-top"><button class="c6-back" type="button" data-a="x"><svg class="i"><use href="#i-back"/></svg><span>Indietro</span></button><div class="c6-tt"><small>Terra-616 · bozza da correggere</small><b>Catalogo dei luoghi</b></div></header>
    <div class="c6-prog"><div class="c6-pt"></div><div class="bar"><i></i></div></div>
    <div class="c6-tools"><div class="c6-seg"><button type="button" data-v="t" class="on">Per titolo</button><button type="button" data-v="z">Per zona</button></div>
      <label class="c6-q"><svg class="i"><use href="#i-search"/></svg><input type="search" placeholder="Cerca un luogo, una città, un titolo…" enterkeyhint="search" autocomplete="off" aria-label="Cerca nel catalogo"></label>
      <div class="c6-chips"></div></div>
    <div class="c6-list"></div>
    <aside class="c6-ed" hidden></aside>`;
  $('#app').insertBefore(el, $('#cardWrap'));
  C6.el = el;
  for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'click', 'dblclick', 'wheel', 'touchstart', 'touchmove', 'touchend']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  const inp = $('.c6-q input', el); let qt = 0;
  inp.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { C6.q = inp.value.trim(); C6.shut.clear(); c6List(); $('.c6-list', el).scrollTop = 0; }, 180); });
  el.addEventListener('click', c6Click);
  el.addEventListener('change', e => {
    if (e.target.matches('.c6-usel')){ c6SetUni(e.target.value); c6Prog(); c6List(); $('.c6-list', el).scrollTop = 0; return; }
    if (e.target.matches('.c6-sel')){ C6.st = e.target.value; C6.shut.clear(); c6List(); $('.c6-list', el).scrollTop = 0; return; }
    const f = e.target.closest('[data-f]'); if (f && f.dataset.f !== 'cerca' && C6.ed && !C6.ed.add) c6Commit();
  });
  el.addEventListener('input', e => { if (e.target.matches('[data-f="cerca"]')) c6Sug(e.target.value); });
  return el;
}
function c6Chips(){
  const T = C6.data.tipi;
  $('.c6-chips', C6.el).innerHTML = `<select class="c6-sel c6-usel" aria-label="Universo">${c6Unis().map(([u, n]) => `<option value="${esc(u)}">${esc(n)}</option>`).join('')}</select><select class="c6-sel c6-vsel" aria-label="Quali voci"><option value="">Tutte le voci</option><option value="todo">Da controllare</option><option value="dv">Da verificare (?)</option><option value="ok">Confermate</option><option value="no">Tolte</option><option value="me">Corrette o aggiunte</option><option value="np">Sulla Terra, senza punto</option><option value="pr">Sulla Terra, punto solo città o regione</option></select>` +
    Object.keys(T).map(k => `<button type="button" class="c6-chip${C6.tipi.has(k) ? ' on' : ''}" data-tipo="${k}" style="--c:${C6_COL[k]}"><i>${C6_IC[k]}</i>${esc(T[k])}</button>`).join('');
  $('.c6-vsel', C6.el).value = C6.st; $('.c6-usel', C6.el).value = C6.uni;
}
function c6Prog(){
  if (!C6.el) return;
  let n = 0, done = 0, dv = 0, me = 0; const ks = new Set();
  const ts = new Set();
  for (const T of C6.data.titoli) for (const r of c6Rows(T[0])){ if (c6Uni(r.p.zona) !== C6.uni) continue; ts.add(T[0]); n++; ks.add(r.k); if (r.s) done++; else if (r.dv) dv++; if (r.added || r.edited) me++; }
  $('.c6-pt', C6.el).innerHTML = `<b>${done}</b> di ${n} voci controllate · ${dv} da verificare · ${C6.uni === '616' ? C6.data.titoli.length + ' titoli' : ts.size === 1 ? '1 titolo' : ts.size + ' titoli'} · ${ks.size === 1 ? '1 luogo' : ks.size + ' luoghi'}${me ? ` · ${me} tue correzioni` : ''}`;
  $('.c6-prog .bar i', C6.el).style.width = (n ? done / n * 100 : 0).toFixed(1) + '%';
}
function c6Pass(r){
  if (C6.tipi.size && !C6.tipi.has(r.p.tipo)) return false;
  switch (C6.st){
    case 'todo': return !r.s;
    case 'dv': return r.dv;
    case 'ok': return r.s === 1;
    case 'no': return r.s === -1;
    case 'me': return r.added || r.edited || r.p.fixed;
    case 'np': return 'rmi'.includes(r.p.tipo) && r.p.lat == null && w6Has(c6Uni(r.p.zona));
    case 'pr': return 'rmi'.includes(r.p.tipo) && r.p.lat != null && (r.p.prec === 'c' || r.p.prec === 'r');
  }
  return true;
}
const c6ZoneName = z => (C6.data.zone.find(x => x[0] === z) || [z, z])[1];
const c6Match = (r, q) => !q || c6Norm([r.p.nome, r.p.dove, r.nota, r.t, c6ZoneName(r.p.zona)].join(' ')).includes(q);
const c6Mark = (s, dv) => s === 1 ? '✓' : s === -1 ? '✕' : dv ? '?' : '';
const c6UTag = p => { const u = c6Uni(p.zona); return u === C6.uni ? '' : `<em class="c6-un">${esc(c6UniName(u))}</em>`; };
const c6Cls = (s, dv) => s === 1 ? ' ok' : s === -1 ? ' no' : dv ? ' dv' : '';
function c6RowHtml(r){
  const p = r.p;
  return `<button type="button" class="c6-r${c6Cls(r.s, r.dv)}" data-t="${esc(r.t)}" data-k="${esc(r.k)}"><span class="c6-ic" style="--c:${C6_COL[p.tipo] || '#999'}">${C6_IC[p.tipo] || '•'}</span><span class="c6-rt"><b>${esc(p.nome)}${c6UTag(p)}${w6Keys3d().has(r.k) ? '<em class="c6-3d">3D</em>' : ''}${r.added ? '<em class="c6-me">AGGIUNTO</em>' : ''}</b><small>${esc(p.dove)}</small>${r.nota ? `<span>${esc(r.nota)}</span>` : ''}</span><span class="c6-st">${c6Mark(r.s, r.dv)}</span></button>`;
}
function c6PlaceHtml(e){
  const p = e.p, rs = e.rows, ok = rs.every(r => r.s === 1), no = rs.every(r => r.s === -1), dv = rs.some(r => r.dv), ts = rs.map(r => r.t);
  const s = ok ? 1 : no ? -1 : 0;
  return `<button type="button" class="c6-r${c6Cls(s, dv)}" data-k="${esc(p.k)}"><span class="c6-ic" style="--c:${C6_COL[p.tipo] || '#999'}">${C6_IC[p.tipo] || '•'}</span><span class="c6-rt"><b>${esc(p.nome)}${c6UTag(p)}${w6Keys3d().has(p.k) ? '<em class="c6-3d">3D</em>' : ''}${p.mine ? '<em class="c6-me">AGGIUNTO</em>' : ''}</b><small>${esc(p.dove)}</small><span class="c6-zt">${ts.length === 1 ? 'In 1 titolo' : `In ${ts.length} titoli`}: ${esc(ts.slice(0, 4).join(' · '))}${ts.length > 4 ? ' …' : ''}</span></span><span class="c6-st">${c6Mark(s, dv)}</span></button>`;
}
function c6List(){
  if (!C6.el || !C6.data) return;
  const box = $('.c6-list', C6.el), q = c6Norm(C6.q), filt = c6Filt();
  let h = '';
  if (C6.view === 't'){
    for (const T of C6.data.titoli){
      const t = T[0], every = c6Rows(t), all = every.filter(c6InU), rows = all.filter(r => c6Pass(r) && c6Match(r, q)), tq = !!q && c6Norm(t).includes(q) && !C6.tipi.size && !C6.st;
      const oth = q ? [] : c6Unis().filter(([u]) => u !== C6.uni).map(([u, n]) => [u, n, every.filter(r => c6Uni(r.p.zona) === u).length]).filter(x => x[2]);
      if (filt && !rows.length && !tq) continue;
      const open = filt ? !C6.shut.has(t) : C6.open.has(t), done = all.filter(r => r.s).length;
      h += `<section class="c6-t${open ? ' open' : ''}"><button type="button" class="c6-th" data-a="tog" data-t="${esc(t)}"><em>${esc(c6Year(t))}</em><b>${esc(t)}</b><span class="n">${all.length}</span><span class="pg"><i style="width:${all.length ? Math.round(done / all.length * 100) : 0}%"></i></span></button>`;
      if (open) h += `<div class="c6-tb">${T[1] ? `<p class="c6-tn">${esc(T[1])}</p>` : ''}${(filt && rows.length ? rows : all).map(c6RowHtml).join('')}${oth.length ? `<div class="c6-ou"><small>Negli altri universi</small>${oth.map(([u, n, k]) => `<button type="button" data-a="uni" data-u="${esc(u)}" data-t="${esc(t)}">${esc(n)}<i>${k}</i></button>`).join('')}</div>` : ''}<button type="button" class="c6-add" data-a="add" data-t="${esc(t)}"><svg class="i"><use href="#i-plus"/></svg>Aggiungi un luogo</button></div>`;
      h += '</section>';
    }
  } else {
    const byK = new Map();
    for (const T of C6.data.titoli) for (const r of c6Rows(T[0]).filter(c6InU)){ let e = byK.get(r.k); if (!e) byK.set(r.k, e = { p: r.p, rows: [] }); e.rows.push(r); }
    for (const [zk, zn] of C6.data.zone){
      const zq = !!q && c6Norm(zn).includes(q);
      const items = [...byK.values()].filter(e => e.p.zona === zk && e.rows.some(c6Pass) && (!q || zq || e.rows.some(r => c6Match(r, q)))).sort((a, b) => a.p.nome.localeCompare(b.p.nome, 'it'));
      if (!items.length) continue;
      const open = filt ? !C6.shut.has('z:' + zk) : C6.zopen.has(zk);
      h += `<section class="c6-t c6-z${open ? ' open' : ''}"><button type="button" class="c6-th" data-a="ztog" data-z="${esc(zk)}"><b>${esc(zn)}</b><span class="n">${items.length}</span></button>`;
      if (open) h += `<div class="c6-tb">${items.map(c6PlaceHtml).join('')}</div>`;
      h += '</section>';
    }
  }
  box.innerHTML = h || '<p class="c6-empty">Nessun luogo trovato.</p>';
}
function c6Click(e){
  const b = e.target.closest('button'); if (!b || !C6.el.contains(b)) return;
  if (b.closest('.c6-ed')){ c6EdClick(b); return; }
  const filt = c6Filt();
  if (b.dataset.a === 'x'){ c6Close(); return; }
  if (b.dataset.a === 'uni'){ c6SetUni(b.dataset.u); C6.open.add(b.dataset.t); $('.c6-usel', C6.el).value = C6.uni; c6Prog(); c6List(); const h = [...C6.el.querySelectorAll('.c6-th')].find(x => x.dataset.t === b.dataset.t); if (h) h.scrollIntoView({ block: 'start' }); return; }
  if (b.dataset.v){ C6.view = b.dataset.v; for (const x of C6.el.querySelectorAll('.c6-seg button')) x.classList.toggle('on', x === b); c6List(); $('.c6-list', C6.el).scrollTop = 0; return; }
  if (b.dataset.tipo){ const k = b.dataset.tipo; if (C6.tipi.has(k)) C6.tipi.delete(k); else C6.tipi.add(k); b.classList.toggle('on', C6.tipi.has(k)); C6.shut.clear(); c6List(); return; }
  if (b.dataset.a === 'tog' || b.dataset.a === 'ztog'){
    const id = b.dataset.a === 'tog' ? b.dataset.t : b.dataset.z, set = b.dataset.a === 'tog' ? C6.open : C6.zopen;
    if (filt){ const s = b.dataset.a === 'tog' ? id : 'z:' + id; if (C6.shut.has(s)) C6.shut.delete(s); else C6.shut.add(s); }
    else if (set.has(id)) set.delete(id); else set.add(id);
    c6List(); return;
  }
  if (b.dataset.a === 'add'){ c6Edit({ t: b.dataset.t, add: true }); return; }
  if (b.classList.contains('c6-r')) c6Edit(b.dataset.t ? { t: b.dataset.t, k: b.dataset.k } : { k: b.dataset.k });
}
/* ---- the sheet where a place or a line is corrected ---- */
const c6Opts = (sel, list) => list.map(([v, l]) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(l)}</option>`).join('');
function c6Edit(ctx){ if (C6.ed) c6Commit(); C6.ed = ctx; c6EdRender(); }
function c6EdClose(){ c6Commit(); C6.ed = null; const box = C6.el && $('.c6-ed', C6.el); if (box) box.hidden = true; }
function c6EdRender(){
  const ctx = C6.ed, box = $('.c6-ed', C6.el); if (!ctx){ box.hidden = true; return; }
  const D = C6.data, tipi = Object.entries(D.tipi), zone = D.zone.map(z => [z[0], z[1]]), X = '<button class="x" type="button" data-e="close" aria-label="Chiudi"><svg class="i"><use href="#i-close"/></svg></button>';
  let h;
  if (ctx.add){
    h = `<header><div><small>${esc(c6Year(ctx.t))} · ${esc(ctx.t)}</small><b>Aggiungi un luogo</b></div>${X}</header>
      <label>È già nel catalogo?<input data-f="cerca" type="search" placeholder="Cerca per nome o città" autocomplete="off"></label><div class="c6-sug"></div>
      <div class="c6-or">oppure un luogo nuovo</div>
      <label>Nome<input data-f="nome" placeholder="es. Baxter Building" autocomplete="off"></label>
      <label>Dove<input data-f="dove" placeholder="indirizzo, quartiere, città" autocomplete="off"></label>
      <div class="c6-2"><label>Tipo<select data-f="tipo">${c6Opts('m', tipi)}</select></label><label>Zona<select data-f="zona">${c6Opts(C6.uni === '616' ? 'nyc-mid' : (D.zone.find(z => z[3] === C6.uni) || ['nyc-mid'])[0], zone)}</select></label></div>
      <label>Cosa succede qui<textarea data-f="nota" rows="3"></textarea></label>
      <button class="c6-big" type="button" data-e="create">Aggiungi a questo titolo</button>`;
  } else {
    const p = c6Place(ctx.k), r = p && ctx.t ? c6Rows(ctx.t).find(x => x.k === ctx.k) : null;
    if (!p || (ctx.t && !r)){ C6.ed = null; box.hidden = true; return; }
    const where = c6Where(ctx.k), in3 = w6Keys3d().has(p.k);
    const badges = [r && r.dv ? '<span class="b dv">? da verificare</span>' : '', r && r.s === 1 ? '<span class="b ok">✓ confermato</span>' : '', r && r.s === -1 ? '<span class="b no">✕ tolto da questo titolo</span>' : '',
      p.fixed ? '<span class="b me">luogo corretto da te</span>' : '', p.mine ? '<span class="b me">luogo aggiunto da te</span>' : '', in3 ? '<span class="b w3">già nel Mondo 616</span>' : ''].join('');
    const geo = p.lat != null ? `${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}` : '';
    h = `<header><span class="c6-ic" style="--c:${C6_COL[p.tipo] || '#999'}">${C6_IC[p.tipo] || '•'}</span><div><small>${esc(ctx.t ? c6Year(ctx.t) + ' · ' + ctx.t : 'Luogo · ' + c6ZoneName(p.zona))}</small><b>${esc(p.nome)}</b></div>${X}</header>
      ${badges ? `<div class="c6-badges">${badges}</div>` : ''}
      ${r ? `<div class="c6-act"><button type="button" data-e="ok" class="ok${r.s === 1 ? ' on' : ''}">✓ Giusto</button><button type="button" data-e="no" class="no${r.s === -1 ? ' on' : ''}">✕ Non c'è: togli</button></div>
      <label>Cosa succede qui in questo titolo<textarea data-f="nota" rows="3">${esc(r.nota)}</textarea></label>` : ''}
      <label>Nome<input data-f="nome" value="${esc(p.nome)}" autocomplete="off"></label>
      <label>Dove<input data-f="dove" value="${esc(p.dove)}" autocomplete="off"></label>
      <div class="c6-2"><label>Tipo<select data-f="tipo">${c6Opts(p.tipo, tipi)}</select></label><label>Zona<select data-f="zona">${c6Opts(p.zona, zone)}</select></label></div>
      <p class="c6-hint">Nome, dove, tipo, zona e posizione valgono in tutti i titoli in cui compare.</p>
      ${'rmix'.includes(p.tipo) && w6Has(c6Uni(p.zona)) ? `<div class="c6-geo"><h4>Posizione sulla Terra</h4>${geo ? `<p><b>${esc(geo)}</b>${p.prec ? ` · ${esc(C6_PREC[p.prec] || p.prec)}` : ''}</p>` : '<p><b>Nessun punto</b></p>'}${p.fonte ? `<p class="c6-hint">${esc(p.fonte)}</p>` : ''}
        ${geo ? `<a class="c6-big c6-maps" href="https://maps.apple.com/?ll=${p.lat},${p.lon}&q=${encodeURIComponent(p.nome)}&z=${p.prec === 'e' ? 17 : p.prec === 'q' ? 14 : p.prec === 'c' ? 11 : 6}" target="_blank" rel="noopener">Apri in Mappe</a>` : ''}
        <label>Correggi la posizione<input data-f="ll" inputmode="decimal" placeholder="lat, lon (es. 40.7484, -73.9857) o un link di Mappe" value="${p.llFix || (p.mine && p.lat != null) ? esc(p.lat + ', ' + p.lon) : ''}" autocomplete="off"></label></div>` : ''}
      ${r && !r.added && (r.edited || r.s !== r.s0) ? '<button type="button" class="c6-reset" data-e="reset">↺ Questa voce come nel catalogo</button><br>' : ''}
      ${p.fixed ? '<button type="button" class="c6-reset" data-e="resetp">↺ Luogo come nel catalogo (nome, dove, posizione)</button>' : ''}
      ${where.length ? `<h4>Compare in ${where.length === 1 ? '1 titolo' : where.length + ' titoli'}</h4><div class="c6-wh">${where.map(w => `<button type="button" data-e="go" data-t="${esc(w.t)}" class="${w.t === ctx.t ? 'cur' : ''}${w.s === 1 ? ' ok' : w.s === -1 ? ' no' : ''}"><em>${esc(c6Year(w.t))}</em>${esc(w.t)}</button>`).join('')}</div>` : ''}
      ${'rmi'.includes(p.tipo) && p.lat != null && w6Has(c6Uni(p.zona)) ? `<button type="button" class="c6-big" data-e="fly">Vedi nel Mondo ${esc(c6Uni(p.zona))}</button>` : ''}`;
  }
  box.innerHTML = h; box.hidden = false; box.scrollTop = 0;
}
// "40.7484, -73.9857", "40,7484 -73,9857" with a space, or a maps link with ll=, q=, @lat,lon
function c6ParseLL(v){
  const m = String(v).replace(/%2C/gi, ',').match(/(-?\d{1,2}(?:\.\d+))\s*,\s*(-?\d{1,3}(?:\.\d+))/) || String(v).match(/(-?\d{1,2}(?:[.,]\d+))\s+(-?\d{1,3}(?:[.,]\d+))/);
  if (!m) return null;
  const lat = parseFloat(m[1].replace(',', '.')), lon = parseFloat(m[2].replace(',', '.'));
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? [Math.round(lat * 1e6) / 1e6, Math.round(lon * 1e6) / 1e6] : null;
}
// what is written in the sheet goes into doc.cat616 (only what differs from the catalogue)
function c6Commit(){
  const ctx = C6.ed, box = C6.el && $('.c6-ed', C6.el); if (!ctx || ctx.add || !box || box.hidden) return false;
  const val = f => { const x = box.querySelector(`[data-f="${f}"]`); return x ? x.value.trim() : null; };
  if (!c6Base(ctx.k)) return false;
  const e = c6E(); let ch = false;
  const nome = val('nome'), dove = val('dove'), tipo = val('tipo'), zona = val('zona');
  if (C6.data.luoghi[ctx.k]){
    const b = C6.data.luoghi[ctx.k], o = e.p[ctx.k] || {};
    const set = (f, v, bv) => { if (v == null || (f === 'nome' && !v)) return; const cur = o[f] != null ? o[f] : bv; if (v === cur) return; ch = true; if (v === bv) delete o[f]; else o[f] = v; };
    set('nome', nome, b[0]); set('dove', dove, b[1]); set('zona', zona, b[2]); set('tipo', tipo, b[3]);
    const llv = val('ll');
    if (llv != null){
      const ll = c6ParseLL(llv), cur = Array.isArray(o.ll) ? o.ll.join(',') : '';
      if (llv === '' && cur){ delete o.ll; ch = true; }
      else if (ll && ll.join(',') !== cur){ o.ll = ll; ch = true; }
      else if (llv && !ll) toast('Non riconosco la posizione: scrivi lat, lon');
    }
    if (Object.keys(o).length) e.p[ctx.k] = o; else delete e.p[ctx.k];
  } else {
    const a = e.nuovi[ctx.k];
    if (a){
      const nv = [nome || a[0], dove != null ? dove : a[1], zona || a[2], tipo || a[3]]; if (nv.some((v, i) => v !== a[i])){ for (let i = 0; i < 4; i++) a[i] = nv[i]; ch = true; }
      const llv = val('ll'), ll = llv ? c6ParseLL(llv) : null;
      if (ll && (ll[0] !== a[4] || ll[1] !== a[5])){ a[4] = ll[0]; a[5] = ll[1]; a[6] = 'e'; ch = true; }
      else if (llv === '' && a[4] != null){ a[4] = a[5] = null; a[6] = ''; ch = true; }
    }
  }
  if (ctx.t){
    const r = c6Rows(ctx.t).find(x => x.k === ctx.k), nota = val('nota');
    if (r && nota != null && nota !== r.nota){ if (nota === r.nota0 && !r.added) delete e.n[r.id]; else e.n[r.id] = nota; ch = true; }
  }
  if (ch){ c6Changed(); const hb = box.querySelector('header b'); if (hb && nome) hb.textContent = nome; } else c6Tidy();
  return ch;
}
function c6Unlink(t, k){
  const e = c6E(), a = e.add[t] || [], i = a.indexOf(k);
  if (i >= 0) a.splice(i, 1); if (!a.length) delete e.add[t];
  delete e.s[t + '|' + k]; delete e.n[t + '|' + k];
  if (e.nuovi[k] && !Object.values(e.add).some(l => l.includes(k))){ delete e.nuovi[k]; delete e.p[k]; }
}
function c6AddLink(t, k, nota){
  const e = c6E();
  if (!c6Rows(t).some(r => r.k === k)) (e.add[t] = e.add[t] || []).push(k);
  const id = t + '|' + k; e.s[id] = 1; if (nota) e.n[id] = nota;
  C6.open.add(t); C6.shut.delete(t); C6.ed = { t, k };
  c6Changed(); c6EdRender();
}
function c6Sug(q){
  const box = C6.el.querySelector('.c6-ed .c6-sug'); if (!box) return;
  q = c6Norm(q.trim()); if (q.length < 2){ box.innerHTML = ''; return; }
  const ps = [...Object.keys(C6.data.luoghi), ...Object.keys(c6O('nuovi'))].map(c6Place).filter(p => p && c6Norm(p.nome + ' ' + p.dove).includes(q)).slice(0, 8);
  box.innerHTML = ps.map(p => `<button type="button" data-e="pick" data-k="${esc(p.k)}"><span class="c6-ic" style="--c:${C6_COL[p.tipo] || '#999'}">${C6_IC[p.tipo] || '•'}</span><span><b>${esc(p.nome)}</b><small>${esc(p.dove)}</small></span></button>`).join('') || '<p class="c6-hint">Nessun luogo con questo nome: aggiungilo qui sotto come nuovo.</p>';
}
function c6EdClick(b){
  const ctx = C6.ed, a = b.dataset.e, box = $('.c6-ed', C6.el); if (!ctx || !a) return;
  if (a === 'close'){ c6EdClose(); return; }
  if (a === 'pick'){ c6AddLink(ctx.t, b.dataset.k, box.querySelector('[data-f="nota"]').value.trim()); return; }
  if (a === 'create'){
    const v = f => box.querySelector(`[data-f="${f}"]`).value.trim(), nome = v('nome');
    if (!nome){ toast('Scrivi almeno il nome del luogo'); box.querySelector('[data-f="nome"]').focus(); return; }
    const k = 'u-' + Date.now().toString(36); c6E().nuovi[k] = [nome, v('dove'), v('zona'), v('tipo'), null, null, ''];
    c6AddLink(ctx.t, k, v('nota')); return;
  }
  c6Commit();
  const e = c6E(), r = ctx.t ? c6Rows(ctx.t).find(x => x.k === ctx.k) : null;
  if (a === 'ok' || a === 'no'){
    if (!r){ c6Tidy(); return; }
    if (a === 'no' && r.added){ c6Unlink(ctx.t, ctx.k); C6.ed = null; c6Changed(); c6EdRender(); toast('Luogo tolto da questo titolo'); return; }
    // "Giusto" conferma sempre (per togliere la conferma c'è "come nel catalogo"); "Togli" una seconda volta rimette la voce
    const nv = a === 'ok' ? 1 : r.s === -1 ? (r.s0 || 0) : -1, set = nv !== r.s && nv !== 0;
    if (nv === r.s0) delete e.s[r.id]; else e.s[r.id] = nv;
    c6Changed();
    // controllata una voce, si passa alla prossima ancora da controllare dello stesso titolo
    if (set){
      const un = c6Uni(r.p.zona), rows = c6Rows(ctx.t).filter(x => c6Uni(x.p.zona) === un), i = rows.findIndex(x => x.k === ctx.k), nx = rows.slice(i + 1).find(x => !x.s) || rows.slice(0, i).find(x => !x.s);
      if (nx) C6.ed = { t: ctx.t, k: nx.k }; else { C6.ed = null; toast(`${ctx.t}: tutte le voci controllate`); }
    }
    c6EdRender(); return;
  }
  if (a === 'reset'){ if (r){ delete e.s[r.id]; delete e.n[r.id]; } c6Changed(); c6EdRender(); return; }
  if (a === 'resetp'){ delete e.p[ctx.k]; c6Changed(); c6EdRender(); return; }
  c6Tidy();
  if (a === 'go'){ C6.ed = { t: b.dataset.t, k: ctx.k }; c6EdRender(); return; }
  if (a === 'fly') c6Fly(ctx.k);
}
// from the catalogue: to the place in the Mondo 616 (opened if needed)
async function c6Fly(k){
  c6Close();
  if (!W6.on){ await w6Open({ k }); return; }
  if (W6.busy) return;
  { const u = c6Place(k) && c6Uni(c6Place(k).zona); if (u && u !== W6.uni && w6Has(u) && window.w6To){ w6To(u, { k }); return; } }
  g6Sel(k, true);
}
// keys: Esc closes the sheet, then the catalogue; nothing reaches the map below while it is open
window.addEventListener('keydown', e => {
  if (!C6.on) return;
  if (e.key === 'Escape'){ e.preventDefault(); if (C6.ed) c6EdClose(); else c6Close(); }
  e.stopImmediatePropagation();
}, true);

