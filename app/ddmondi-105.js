'use strict';
/* Sacred Timeline — Doomsday nel multiverso 3D e nel Mondo 616. Script classico, caricato dopo app/mondi e app/doomsday (needMondi).
   1 il Cuore dei Mondi · 2 le Incursioni da riavvolgere e Battleworld · 3 il cimitero degli universi · 4 l'altra Terra · 5 il cielo del Mondo 616 */
const IW = { on: false, w: 0, play: false, t: new Map(), n: 0, H: null, deb: null, bw: null, O: null, roll: 0, pick: null, last: '' };
const iwV = (x, y, z) => new M3.T.Vector3(x, y, z);
const iwMesh = (W, geo, o) => { const m = W.add3(new M3.T.Mesh(geo, W.mat3(o))); m.frustumCulled = false; return m; };
const IW_BB = `varying vec2 vUv; uniform float uSz; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy * uSz; gl_Position = projectionMatrix * mv; }`;

/* ================= 1. the Heart of the Worlds, in the trunk: pull it out and the tree dies from the trunk up; put it back and it lives again ================= */
const IW_HY = 350, IW_HS = 84;
function iwHeartBuild(W, T){
  const P = [[0, 1], [-0.5, 0.55], [-0.95, 0.05], [-1, -0.45], [-0.6, -0.85], [-0.18, -0.72], [0, -0.42], [0.18, -0.72], [0.6, -0.85], [1, -0.45], [0.95, 0.05], [0.5, 0.55]], I = [[-0.45, -0.3], [0.45, -0.3], [0, 0.15], [-0.3, 0.3], [0.3, 0.3]], D = [0.4, 0.4, 0.5, 0.36, 0.36], pos = [];
  const F = [[0, 1, 3], [1, 2, 3], [2, 3, 0], [3, 4, 0], [4, 5, 0], [5, 6, 0], [6, 7, 1], [7, 8, 1], [8, 9, 1], [9, 10, 1], [10, 11, 4], [11, 0, 4]].map(([a, b, i]) => [[...P[a], 0], [...P[b], 0], [...I[i], D[i]]]);
  const p = i => [...P[i], 0], q = i => [...I[i], D[i]]; F.push([q(3), p(2), q(0)], [q(4), p(10), q(1)], [p(6), q(0), q(2)], [p(6), q(1), q(2)], [q(0), q(3), q(2)], [q(1), q(4), q(2)], [p(0), q(3), q(2)], [p(0), q(4), q(2)]);
  const n = v3.cross; for (const s of [1, -1]) for (const f of F){ const v = f.map(a => [a[0], -a[1], a[2] * s]), k = n(v3.sub(v[1], v[0]), v3.sub(v[2], v[0])); if (k[2] * s < 0) v.reverse(); for (const a of v) pos.push(...a); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const u = { uT: W.u.uT, uBe: { value: 0 }, uDim: { value: 1 }, uBl: W.u.uBl };
  const m = iwMesh(W, g, { uniforms: u, vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; vP = position; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uT; uniform float uBe; uniform float uBl; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec3 n = normalize(vN), v = normalize(vV); float l = max(0.0, dot(n, normalize(vec3(-0.5, 0.7, 0.6)))), f = pow(1.0 - abs(dot(n, v)), 2.0), k = 0.5 + 0.5 * sin(uT * 1.9 + vP.x * 5.0 + vP.y * 7.0);
      vec3 c = mix(vec3(0.0, 0.2, 0.1), vec3(0.16, 1.0, 0.52), l * 0.85 + 0.12 * k) + vec3(0.5, 1.0, 0.72) * (pow(l, 14.0) * 1.1 + f * 0.7) + vec3(0.2, 0.75, 0.42) * uBe * 0.75; gl_FragColor = vec4(c * (1.0 - 0.86 * uBl), 1.0); }` }); m.layers.enable(1); // it takes part in the glow of the tree
  const gl = iwMesh(W, new T.PlaneGeometry(1, 1), { uniforms: { uSz: { value: 400 }, uA: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, vertexShader: IW_BB, fragmentShader: `uniform float uA; varying vec2 vUv; void main(){ float r = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(vec3(0.2, 1.0, 0.52) * (exp(-r * r * 6.0) * 0.6 + exp(-r * 12.0) * 0.5) * uA, 1.0); }` });
  const NF = 18, NS = 14, fp = new Float32Array(NF * NS * 6), fc = new Float32Array(NF * NS * 6), fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('color', new T.BufferAttribute(fc, 3));
  const fm = new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending }); W.mats.push(fm); const fl = W.add3(new T.LineSegments(fg, fm)); fl.frustumCulled = false; fl.renderOrder = 8; gl.renderOrder = 7; m.renderOrder = 9;
  const old = IW.H; IW.H = { m, gl, fl, fp, fc, NF, NS, u, off: old ? old.off : DD.to > 0.5, pos: null, grab: null, spark: [], R: Array.from({ length: NF }, (_, i) => [i * 2.4, (i * 0.618) % 1, 0.4 + (i * 0.37) % 0.6]) };
}
// the heart sits on the side of the trunk you are looking at
function iwHome(){ const c = M3.cam.position, l = Math.hypot(c.x, c.z) || 1; return [c.x / l * 66, IW_HY, c.z / l * 66]; }
function iwHeart(now, t, dt, mo, grow){
  const H = IW.H; if (!H) return; const W = M3.W, home = iwHome(), vis = smooth(0.12, 0.3, grow); H.m.visible = H.gl.visible = H.fl.visible = vis > 0.01; if (!H.m.visible) return;
  const cam = M3.cam, rt = iwV(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
  if (!H.pos) H.pos = H.off ? v3.add(home, [rt.x * 230, 210, rt.z * 230]) : home.slice();
  if (!H.grab){ const to = H.off ? v3.add(home, [rt.x * 235 + Math.sin(t * 0.7) * 18, 215 + Math.sin(t * 1.1) * 22, rt.z * 235]) : home, k = 1 - Math.exp(-dt * (H.off ? 1.6 : 8)); H.pos = v3.lerp(H.pos, to, k); }
  const D = v3.len(v3.sub(H.pos, home));
  if (H.grab){
    if (!H.off && D > 235){ H.off = true; H.cut = now; ddSet(1); if (navigator.vibrate) navigator.vibrate(80); toast('L\'Albero muore. Rimetti il Cuore al suo posto per salvarlo'); for (let i = 0; i < 46; i++) H.spark.push([home[0], home[1], home[2], (Math.random() - 0.5) * 420, (Math.random() - 0.2) * 360, (Math.random() - 0.5) * 420, now]); }
    else if (H.off && now - (H.cut || 0) > 500 && D < 100){ H.off = false; H.grab = null; ddSet(0); if (navigator.vibrate) navigator.vibrate([30, 60, 30]); toast('L\'Albero rinasce'); }
  }
  // the beat: two strokes, and the light runs up to the tips of the branches
  const T0 = 1.35, b = t % T0, be = Math.exp(-Math.pow((b - 0.1) * 11, 2)) + 0.6 * Math.exp(-Math.pow((b - 0.34) * 11, 2)); W.u.uBeat.value = H.off || reduced() ? 9 : b / T0 * 1.25 - 0.08;
  const s = IW_HS * (1 + be * 0.14) * vis * (H.off ? 1.12 : 1); H.m.position.set(...H.pos); H.m.scale.setScalar(s); H.m.rotation.set(0.12 * Math.sin(t * 0.9), Math.atan2(cam.position.x - H.pos[0], cam.position.z - H.pos[2]) + 0.35 * Math.sin(t * 0.6), 0.06 * Math.sin(t * 0.7)); H.u.uBe.value = be;
  H.gl.position.set(...H.pos); H.gl.material.uniforms.uSz.value = s * (6.6 + be * 1.6); H.gl.material.uniforms.uA.value = (0.75 + be * 0.4) * vis * (0.3 + 0.7 * smooth(250, 1300, v3.len(v3.sub([cam.position.x, cam.position.y, cam.position.z], H.pos)))); // close to it the halo would hide the bark
  // the threads that hold it
  const st = !H.off ? clamp(1 - D / 235, 0, 1) : 0; H.fl.visible = st > 0 && D > 4;
  if (H.fl.visible){ let o = 0; H.R.forEach(([a, y, w]) => {
    const p0 = [Math.cos(a) * 46, IW_HY + (y - 0.5) * 150, Math.sin(a) * 46], p2 = v3.add(H.pos, [Math.cos(a) * 34, (y - 0.5) * 70, Math.sin(a) * 34]), p1 = v3.add(v3.lerp(p0, p2, 0.5), [Math.cos(a * 2) * 60 * st, (y - 0.5) * 120 * st + Math.sin(t * 9 + a) * 5, Math.sin(a * 2) * 60 * st]); let q = p0;
    for (let i = 1; i <= H.NS; i++){ const e = i / H.NS, v = 1 - e, n = [0, 1, 2].map(j => p0[j] * v * v + 2 * p1[j] * v * e + p2[j] * e * e); H.fp.set(q, o); H.fp.set(n, o + 3); const c = (0.25 + 0.75 * st) * w; for (const z of [0, 3]){ H.fc[o + z] = 0.45 * c; H.fc[o + z + 1] = c; H.fc[o + z + 2] = 0.62 * c; } o += 6; q = n; } }); H.fl.geometry.attributes.position.needsUpdate = true; H.fl.geometry.attributes.color.needsUpdate = true; }
}
function iwHeartScreen(){ const H = IW.H; if (!H || !H.pos || !M3.W) return null; const q = m3Project(H.pos); return q ? { x: q.x, y: q.y, r: Math.max(30, IW_HS * 1.25 * q.f / q.z), z: q.z } : null; }
(() => {
  const at = e => { const r = stageRect; return { x: e.clientX - r.left, y: e.clientY - r.top }; }; let id = null;
  const ok = () => MV.on && MV.d3 && !MV.anim && !window.__w6on && M3.cv;
  window.addEventListener('pointerdown', e => {
    if (!ok() || e.target !== M3.cv || M3.ctl.ptrs.size || M3.ctl.fly) return; const p = at(e), s = iwHeartScreen(); if (!s || Math.hypot(p.x - s.x, p.y - s.y) > s.r) return;
    id = e.pointerId; IW.H.grab = { dx: s.x - p.x, dy: s.y - p.y, z: s.z }; IW.H.moved = 0; e.stopImmediatePropagation(); e.preventDefault(); try { M3.cv.setPointerCapture(id); } catch {}
  }, true);
  window.addEventListener('pointermove', e => {
    if (id == null || e.pointerId !== id) return; e.stopImmediatePropagation(); const H = IW.H, g = H && H.grab; if (!g) return; H.moved = 1; const p = at(e), c = M3.cam, v = iwV((p.x + g.dx) / stageRect.width * 2 - 1, 1 - (p.y + g.dy) / stageRect.height * 2, 0.5).unproject(c).sub(c.position).normalize(), f = iwV(0, 0, -1).applyQuaternion(c.quaternion); const k = g.z / Math.max(0.1, v.dot(f)); H.pos = [c.position.x + v.x * k, c.position.y + v.y * k, c.position.z + v.z * k];
  }, true);
  const up = e => { if (id == null || e.pointerId !== id) return; id = null; e.stopImmediatePropagation(); const H = IW.H; if (H){ H.grab = null; if (!H.moved && !H.off) toast('Tiralo via dal tronco'); } };
  window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
})();
HOOK.leva.push(v => { if (IW.H && !IW.H.grab) IW.H.off = v > 0.5; });

/* ================= 2. the Incursions, back and forth: the universes fall one by one until Battleworld ================= */
document.head.insertAdjacentHTML('beforeend', `<style>
.ddiwb{position:absolute;z-index:18;left:14px;top:52px;height:32px;padding:0 13px;border-radius:999px;border:1px solid var(--rule);background:rgb(var(--hu) / .92);color:var(--ink-2);font:600 12.5px/1 var(--font-ui);display:none;align-items:center;gap:6px}
#stage.ruled .ddiwb{top:80px}
#stage.mv3:not(.mv-morph) .ddiwb{display:inline-flex}
#stage.mv-iw .m3stick,#stage.mv-iw .m3ud,#stage.mv-iw .corner,#stage.mv-iw .mvlist,#stage.mv-iw .ddiwb,#stage.mv-iw .ddlev,#stage.mv-iw .mvp{display:none!important}
.ddiw{position:absolute;z-index:25;left:50%;bottom:max(14px,env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(520px,calc(100% - 20px));display:grid;grid-template-columns:46px minmax(0,1fr) 40px;gap:4px 12px;align-items:center;padding:12px 12px 10px;border-radius:16px;background:rgb(var(--hu) / .95);border:1px solid var(--rule);box-shadow:0 16px 40px rgba(0,0,0,.6)}
.ddiw[hidden]{display:none}
.ddiw button{width:46px;height:46px;border-radius:50%;border:1px solid var(--rule);background:var(--hull-2);color:var(--ink);display:grid;place-items:center;padding:0}.ddiw .pl{background:var(--flare);border-color:var(--flare);color:var(--flare-ink)}.ddiw .x{width:40px;height:40px;background:none;border:0}
.ddiw .t{display:grid;grid-template-columns:auto minmax(0,1fr);gap:1px 11px;align-items:center;min-width:0;color:var(--ink-2);font:600 14px/1.25 var(--font-ui)}.ddiw .t b{grid-row:1/3;font:800 38px/1 var(--font-display);color:var(--ink);font-variant-numeric:tabular-nums;min-width:1.65em;text-align:right}.ddiw .t em{font-style:normal;min-height:1.25em;color:#ff7a4d;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.ddiw input{grid-column:1/-1;-webkit-appearance:none;appearance:none;width:100%;height:38px;margin:0;background:none;touch-action:none}
.ddiw input::-webkit-slider-runnable-track{height:8px;border-radius:4px;background:linear-gradient(90deg,var(--flare),#e2402f 55%,#d9b25a)}.ddiw input::-webkit-slider-thumb{-webkit-appearance:none;width:30px;height:30px;margin-top:-11px;border-radius:50%;background:#f2f4ee;border:4px solid #1b2420;box-shadow:0 2px 10px rgba(0,0,0,.6)}
.ddiw input::-moz-range-track{height:8px;border-radius:4px;background:linear-gradient(90deg,var(--flare),#e2402f 55%,#d9b25a)}.ddiw input::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#f2f4ee;border:4px solid #1b2420}
.ddwash{position:absolute;inset:0;z-index:24;background:#fff6eb;opacity:0;pointer-events:none}
.mvp-d{margin-top:9px;padding:9px 11px;border-radius:10px;border:1px solid rgb(255 106 58 / .45);background:rgb(255 106 58 / .1);font-size:13.5px;color:var(--ink-2)}.mvp-d b{color:var(--ink);font-size:15px}.mvp-d p{margin:3px 0 0}.mvp-d button{margin-top:8px;height:32px;padding:0 13px;border-radius:999px;border:1px solid var(--rule);background:var(--hull-2);font-weight:600;font-size:13px}
@media (max-width:640px){.ddiwb{top:96px;left:50%;transform:translateX(-50%)}#stage.ruled .ddiwb{top:124px}}
</style>`);
stage.insertAdjacentHTML('beforeend', `<div class="ddwash" id="ddWash"></div><button class="ddiwb" id="ddIwB" type="button">Riavvolgi le Incursioni</button><div class="ddiw" id="ddIw" hidden><button class="pl" type="button" aria-label="Fai scorrere"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></button><div class="t"><b></b><span>universi vivi</span><em></em></div><button class="x" type="button" aria-label="Chiudi"><svg class="i"><use href="#i-close"/></svg></button><input type="range" min="0" max="1000" value="0" aria-label="Incursioni: avanti e indietro"></div>`);
const ddIw = $('#ddIw'), ddWash = $('#ddWash'), IW_P = { play: 'M8 5v14l11-7z', stop: 'M7 5h4v14H7zM13 5h4v14h-4z' };
function iwOrder(){ // who falls when: the smallest first, the ones the film shows in their place
  const n = new Map(); for (const c of CARDS.cards) n.set(c.uc, 0); for (const o of M3.W.L.sys){ const uc = o.s.U.uc; n.set(uc, (n.get(uc) || 0) + o.s.n); } const keep = new Set(['616', '828', ...DEAD_UNI]);
  const L = [...n].filter(([u]) => !keep.has(u)).sort((a, b) => (Math.log2(a[1] + 1) + (hashStr(a[0] + 'iw') % 100) / 45) - (Math.log2(b[1] + 1) + (hashStr(b[0] + 'iw') % 100) / 45)).map(x => x[0]);
  IW.t = new Map([['1438', 0.03]]); L.forEach((u, i) => IW.t.set(u, 0.07 + 0.7 * Math.pow(i / Math.max(1, L.length - 1), 0.82))); if (n.has('1127')) IW.t.set('1127', 0.8); if (n.has('10005')) IW.t.set('10005', 0.855); IW.n = n.size;
}
const iwName = uc => { const U = [...META.uni.values()].find(u => u.uc === uc), l = U && (uniLabel(uc) || uc); return !U ? uc : /^\d+$/.test(l) ? 'Terra-' + l : uniName(U); };
function iwUi(){
  let alive = IW.n, last = '', lt = -1; for (const [u, t] of IW.t) if (IW.w >= t + 0.012){ alive--; if (t > lt){ lt = t; last = u; } } const end = IW.w > 0.965; if (end) alive = 0;
  $('b', ddIw).textContent = end ? 1 : alive; $('.t span', ddIw).textContent = end ? 'mondo solo' : 'universi vivi'; $('em', ddIw).textContent = end ? 'Battleworld' : IW.w > 0.9 ? '616 contro 828' : last ? 'Cade ' + iwName(last) : ''; if (document.activeElement !== $('input', ddIw) || IW.play) $('input', ddIw).value = IW.w * 1000;
}
function iwPlay(on){ IW.play = on; $('.pl path', ddIw).setAttribute('d', on ? IW_P.stop : IW_P.play); $('.pl', ddIw).setAttribute('aria-label', on ? 'Ferma' : 'Fai scorrere'); }
function iwOpen(){ if (!M3.W || !ddBuild()) return; MV.sel = null; $('#mvP').hidden = true; M3.ctl.orbit = null; IW.pick = null; IW.on = true; IW.w = 0; iwOrder(); iwBwBuild(); stage.classList.add('mv-iw'); ddIw.hidden = false; iwUi(); m3FlyTo(m3Home(), 1200, () => { if (IW.on) iwPlay(true); }); }
function iwShut(){ if (!IW.on) return; IW.on = false; iwPlay(false); ddIw.hidden = true; stage.classList.remove('mv-iw'); ddWash.style.opacity = 0; }
$('#ddIwB').addEventListener('click', iwOpen);
ddIw.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('x')) iwShut(); else { if (!IW.play && IW.w >= 0.999) IW.w = 0; iwPlay(!IW.play); } });
$('input', ddIw).addEventListener('input', e => { iwPlay(false); IW.w = e.target.value / 1000; iwUi(); });
for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'wheel']) ddIw.addEventListener(t, e => e.stopPropagation(), { passive: true });
// Battleworld: the planet of patches, painted once by the same drawing as its room
function iwBwBuild(){
  const W = M3.W, T = M3.T; if (W.bw) return;
  if (!IW.bwC){ try { const cv = ddMk(COARSE ? 1024 : 2048, COARSE ? 512 : 1024), g = new DdGl(cv), b = ddBwData(); g.tex('V', { data: b.v, w: b.n, h: 1 }, { near: 1 }); g.draw('bw', { T: 4, U: b.u, V: 'V', M0: [1, 0, 0], M1: [0, 1, 0], M2: [0, 0, 1], Se: -1, Zo: 1, Fl: 1, O: [0, 0] }); const c = ddMk(cv.width, cv.height); c.getContext('2d').drawImage(cv, 0, 0); g.free(); IW.bwC = c; } catch (e){ console.error(e); return; } }
  const tx = new T.CanvasTexture(IW.bwC); tx.wrapS = T.RepeatWrapping; W.bwTx = tx;
  W.bw = iwMesh(W, new T.SphereGeometry(1, 72, 44), { uniforms: { uM: { value: tx }, uA: { value: 1 } }, vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D uM; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vec3 n = normalize(vN); float l = smoothstep(-0.2, 0.8, dot(n, normalize(vec3(-0.5, 0.6, 0.65)))), f = pow(1.0 - max(0.0, dot(n, normalize(vV))), 3.0); gl_FragColor = vec4(texture2D(uM, vUv).rgb * (0.12 + 1.15 * l) + vec3(1.0, 0.76, 0.38) * f * (0.25 + l), 1.0); }` });
  W.bwG = iwMesh(W, new T.PlaneGeometry(1, 1), { uniforms: { uSz: { value: 1 }, uA: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: IW_BB, fragmentShader: `uniform float uA; varying vec2 vUv; void main(){ float r = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.7, 0.32) * (exp(-r * r * 5.0) * 0.55 + exp(-r * 5.0) * 0.18) * smoothstep(1.0, 0.7, r) * uA, 1.0); }` });
  W.bw.visible = W.bwG.visible = false;
}
const IW_M = [0, 1190, 0]; // where the last two Earths meet
function iwSystems(now, t, dt){
  const W = M3.W, w = IW.w, x = DD.x; let ch = false;
  for (const o of W.L.sys){
    const uc = o.s.U.uc; let dk = 0; if (IW.on){ if (uc === '616' || uc === '828') dk = smooth(0.955, 0.968, w); else { const q = IW.t.get(uc); dk = q == null ? 0 : smooth(q, q + 0.034, w); } } else { const i = DEAD_UNI.indexOf(uc); if (i >= 0) dk = smooth(0.08 + i * 0.28, 0.4 + i * 0.28, x); }
    if (o.dk0 == null) o.dk0 = -1; o.dk = IW.on ? dk : o.dk == null ? dk : o.dk + clamp(dk - o.dk, -dt * 1.4, dt * 1.4); if (Math.abs(o.dk - o.dk0) > 0.001){ o.dk0 = o.dk; ch = true; iwDebSet(o); }
    // the two that collide
    const end = uc === '828' || (uc === '616' && o.s.isSL); if (end){ if (!o.p0) o.p0 = o.p.slice(); const k = IW.on ? smooth(0.865, 0.955, w) : 0, to = v3.add(IW_M, [uc === '828' ? o.rs3 * 0.8 + 18 : -18 - o.rs3 * 0.8, 0, 0]); o.p = k > 0 ? v3.lerp(o.p0, to, k * k) : o.p0.slice(); o.mvd = k; }
    const gone = o.dk > 0.35 || (o.mvd || 0) > 0.02; if (gone !== !!o.gone){ o.gone = gone; iwOrbits(o, gone); }
  }
  if (ch && IW.deb) IW.deb.g.attributes.aK.needsUpdate = true;
  if (W.bw){ const k = IW.on ? smooth(0.962, 1, w) : 0; W.bw.visible = W.bwG.visible = k > 0.001; if (k > 0){ const s = 205 * (k < 1 ? ease.back(k) : 1); W.bw.position.set(...IW_M); W.bw.scale.setScalar(Math.max(0.001, s)); W.bw.rotation.set(0.2, t * 0.16, 0); W.bwG.position.set(...IW_M); W.bwG.material.uniforms.uSz.value = s * 5.2; W.bwG.material.uniforms.uA.value = k; } }
  if (IW.on){ const f = Math.exp(-Math.pow((w - 0.962) * 130, 2)); ddWash.style.opacity = f < 0.01 ? 0 : f.toFixed(3); const sh = smooth(0.9, 0.955, w) * (1 - smooth(0.97, 1, w)) * 6; if (sh > 0.05 && !reduced()){ M3.cam.position.x += Math.sin(now * 0.07) * sh; M3.cam.position.y += Math.cos(now * 0.083) * sh; M3.cam.updateMatrixWorld(); IW.shk = [Math.sin(now * 0.07) * sh, Math.cos(now * 0.083) * sh]; } }
}
// orbits and belts of a universe that is gone
function iwOrbits(o, off){
  const W = M3.W, a = W.orbits.geometry.attributes.aG; if (!o.ob){ o.ob = [Infinity, -1]; let i = 0; for (const q of W.L.sys) for (const p of q.pl){ const n = 72 * 2; if (q === o){ o.ob[0] = Math.min(o.ob[0], i); o.ob[1] = Math.max(o.ob[1], i + n); } i += n; } }
  for (let i = o.ob[0]; i < o.ob[1]; i++) a.array[i] = off ? 9 : o.g || 0; a.needsUpdate = true;
}

/* ================= 3. the graveyard: every piece of a dead universe was somebody ================= */
function iwDebrisBuild(W, T){
  const by = new Map(); if (CARDS) CARDS.cards.forEach((c, i) => { if (!by.has(c.uc)) by.set(c.uc, []); by.get(c.uc).push(i); });
  const used = new Map(), C = [], O = [], K = [], S = [], Q = []; let n = 0;
  for (const o of W.L.sys){
    const uc = o.s.U.uc, all = by.get(uc) || [], from = used.get(uc) || 0, mine = all.filter(i => uniKey(CARDS.cards[i]) === o.s.key), src = mine.length ? mine : all.slice(from), m = clamp(src.length, 10, COARSE ? 60 : 90), r = mvRng(hashStr('detriti|' + o.s.key)), R = Math.max(o.R3 * 0.82, o.rs3 * 4.2);
    o.db = { i: n, n: m, ci: [], R }; for (let j = 0; j < m; j++){ o.db.ci.push(j < src.length ? src[j] : -1); const q = [R * (0.3 + 0.75 * Math.sqrt(r())), r() * 6.2832, (r() + r() - 1) * R * 0.34, (0.4 + r()) * (r() < 0.12 ? -1 : 1)]; Q.push(q); C.push(...o.p); O.push(...q); K.push(0); S.push(0.6 + r() * 1.1, r(), r()); n++; }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(C, 3)); g.setAttribute('aO', new T.Float32BufferAttribute(O, 4)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 1)); g.setAttribute('aS', new T.Float32BufferAttribute(S, 3));
  const m = W.add3(new T.Points(g, W.mat3({ uniforms: { ...W.u, uPick: { value: -1 }, uPx: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: `${M3_SW} uniform float uFog; uniform float uPx; attribute vec4 aO; attribute float aK; attribute vec3 aS; varying vec3 vS; varying float vA; varying float vT;
    void main(){ vec3 c = position + sway(position); float a = aO.y + uT * 0.05 * aO.w, e = 1.0 - pow(1.0 - aK, 3.0); vec3 p = c + vec3(cos(a) * aO.x, aO.z, sin(a) * aO.x) * (0.06 + 0.94 * e); vec4 mv = viewMatrix * vec4(p, 1.0); float fd = length(mv.xyz); vA = smoothstep(0.0, 0.12, aK) * (0.35 + 0.65 * exp(-fd * fd * uFog)); vS = aS; vT = uT;
      gl_PointSize = aK < 0.01 ? 0.0 : clamp(aS.x * 1500.0 / -mv.z, 1.6, 22.0) * uPx; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vS; varying float vA; varying float vT; void main(){ float t = vS.y * 6.28 + vT * (vS.z - 0.5) * 1.6, c = cos(t), s = sin(t); vec2 p = mat2(c, -s, s, c) * (gl_PointCoord * 2.0 - 1.0); float d = max(max(abs(p.x) * 1.15 + p.y * 0.35, abs(p.y) * 1.5 - p.x * 0.25), -p.x * 0.9 - p.y * 0.7); if (d > 0.82) discard;
      float l = clamp(0.5 - p.y * 0.55 + p.x * 0.3, 0.0, 1.0), e = smoothstep(0.5, 0.82, d) * (0.5 + 0.5 * sin(vT * (1.0 + vS.z * 2.0) + vS.y * 20.0)); gl_FragColor = vec4(mix(vec3(0.11, 0.09, 0.085), vec3(0.52, 0.44, 0.4), l) + vec3(1.0, 0.36, 0.08) * e, vA); }` })));
  m.frustumCulled = false; m.renderOrder = 4; IW.deb = { m, g, Q }; for (const o of W.L.sys){ o.dk0 = -1; o.gone = false; o.ob = null; }
}
function iwDebSet(o){ if (!IW.deb || !o.db) return; const a = IW.deb.g.attributes.aK.array; for (let i = o.db.i; i < o.db.i + o.db.n; i++) a[i] = o.dk; }
function iwDebPos(o, j, t){ const q = IW.deb.Q[o.db.i + j], c = m3Pos(o, t), a = q[1] + t * 0.05 * q[3], e = 1 - Math.pow(1 - o.dk, 3), k = 0.06 + 0.94 * e; return [c[0] + Math.cos(a) * q[0] * k, c[1] + q[2] * k, c[2] + Math.sin(a) * q[0] * k]; }
M3_TAP.push(p => {
  if (IW.on){ if (M3.W.bw && M3.W.bw.visible){ const q = m3Project(IW_M); if (q && Math.hypot(q.x - p.x, q.y - p.y) < 205 * q.f / q.z) ddPlay('bw'); } return true; }
  if (iwOtherTap(p)) return true;
  const o = M3.ctl.orbit; if (!o || (o.dk || 0) < 0.6 || !IW.deb) return false; const t = m3Time(performance.now()); let b = 26, bj = -1;
  for (let j = 0; j < o.db.n; j++){ const q = m3Project(iwDebPos(o, j, t)); if (!q) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < b){ b = d; bj = j; } }
  if (bj < 0) return false; IW.pick = { o, j: bj, ci: o.db.ci[bj] }; iwPanel(o); return true;
});
function iwPanel(o){
  const P = $('#mvP'); if (P.hidden || MV.sel !== o.s) return; let el = $('.mvp-d', P); if (!el){ $('.mvp-h', P).insertAdjacentHTML('afterend', '<div class="mvp-d"></div>'); el = $('.mvp-d', P); }
  const k = IW.pick && IW.pick.o === o ? IW.pick : null; if (!k){ el.innerHTML = `<b>Universo distrutto</b><p>Ogni detrito era qualcuno. Toccane uno per sapere chi.</p>`; return; }
  if (k.ci < 0){ el.innerHTML = '<b>Polvere</b><p>Di questo pezzo l\'archivio non sa più niente.</p>'; return; }
  const c = CARDS.cards[k.ci], ts = [...new Set((c.ap || []).map(a => CARDS.prods[a[0]][1]))]; el.innerHTML = `<b>${esc(c.n)}${c.a ? ' · ' + esc(c.a) : ''}</b><p>${ts.length ? 'L\'hai incontrato in ' + esc(ts.slice(0, 4).join(', ')) + (ts.length > 4 ? ` e altri ${ts.length - 4}` : '') : 'Nessun titolo in archivio'}</p><button type="button" data-ci="${k.ci}">Apri il fascicolo</button>`;
}
$('#mvP').addEventListener('click', e => { const b = e.target.closest('[data-ci]'); if (b){ e.stopImmediatePropagation(); openCard(+b.dataset.ci, true); } }, true);

/* ================= 4. the other Earth: near the 616 or the 828 it fills half the sky. Make it bigger and you fall on it: above becomes below ================= */
const IW_EARTH = `uniform sampler2D D; uniform sampler2D N; uniform float uMd; uniform float uT; uniform float uA; uniform float uHeat; uniform vec3 uL; uniform vec4 uGr; varying vec3 vP; varying vec3 vN; varying vec3 vV; varying vec3 vW;
  float h3(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  float f3(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * n3(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
  void main(){ vec3 m = normalize(vP), n = normalize(vN), v = normalize(vV); float hz = -dot(v, uGr.xyz) - uGr.w; if (hz < 0.0) discard; vec2 u = vec2(atan(uMd > 0.5 ? -m.x : m.x, m.z) / 6.28318 + 0.5, 0.5 + asin(clamp(m.y, -1.0, 1.0)) / 3.14159);
    vec3 k = texture2D(D, u).rgb, nt = texture2D(N, u).rgb; vec3 k2 = mix(dot(k, vec3(0.4, 0.5, 0.1)) * vec3(1.5, 1.02, 0.55), vec3(0.03, 0.3, 0.28) + k * 0.7, smoothstep(0.02, 0.11, k.b - k.r)); k = mix(k, k2, uMd);
    float cl = smoothstep(0.46, 0.78, f3(m * 2.4 + vec3(uT * 0.012, 0.0, 0.0) + f3(m * 4.0) * 1.1)), lit = smoothstep(-0.12, 0.45, dot(n, uL)); vec3 c = k * lit * 1.75; c = mix(c, vec3(0.95) * (lit + 0.03), cl * 0.78); c += nt * vec3(1.5, 1.15, 0.7) * (1.0 - lit) * (1.0 - cl);
    float r = 1.0 - abs(2.0 * f3(m * 5.0 + uT * 0.03) - 1.0); c += pow(r, 9.0) * uHeat * vec3(3.4, 1.0, 0.25) * smoothstep(0.2, 1.0, -n.y); vec3 at = mix(vec3(0.35, 0.65, 1.0), vec3(0.35, 1.0, 0.85), uMd); c += at * pow(1.0 - max(0.0, dot(n, v)), 3.0) * (0.15 + lit * 0.9); float al = uA * smoothstep(0.0, 0.05, hz); gl_FragColor = vec4((1.0 - exp(-c * 1.5)) * al, al); }`;
const IW_EV = `varying vec3 vP; varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
function iwEarthMat(T, mat){ // one Earth, with the textures of the opening
  const px = new T.DataTexture(new Uint8Array([8, 20, 40, 255]), 1, 1); px.needsUpdate = true; const u = { D: { value: px }, N: { value: px }, uMd: { value: 1 }, uT: { value: 0 }, uA: { value: 0 }, uHeat: { value: 0.5 }, uGr: { value: new T.Vector4(0, 0, 0, -1) }, uL: { value: new T.Vector3(-0.5, 0.35, 0.75).normalize() } };
  const L = new T.TextureLoader(); for (const [k, f] of [['D', 'app/terra-v1.webp'], ['N', 'app/notte-v1.webp']]) L.load(f, t => { t.wrapS = T.RepeatWrapping; t.generateMipmaps = false; t.minFilter = T.LinearFilter; u[k].value = t; G6 && (G6.dirty = 3); });
  return { u, m: mat({ uniforms: u, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false, vertexShader: IW_EV, fragmentShader: IW_EARTH }) };
}
function iwOtherBuild(W, T){ const e = iwEarthMat(T, W.mat3), m = W.add3(new T.Mesh(new T.SphereGeometry(1, 72, 44), e.m)); m.frustumCulled = false; m.renderOrder = -6; m.visible = false; IW.O = { m, u: e.u, a: 0, g: 0, dir: null, o: null, an: null }; }
const iwTwin = o => { const uc = o && o.s.U.uc, L = M3.W.L.sys; return !o ? null : o.s.isSL ? L.find(q => q.s.U.uc === '828') || null : uc === '828' ? L.find(q => q.s.isSL) || null : null; };
const IW_OD = 900; let IW_OR = 470;
function iwOther(now, t, dt){
  const O = IW.O; if (!O) return; const ctl = M3.ctl, cam = M3.cam, o = ctl.orbit, tw = iwTwin(o), f = iwV(0, 0, -1).applyQuaternion(cam.quaternion), up = iwV(0, 1, 0).applyQuaternion(cam.quaternion), rt = iwV(1, 0, 0).applyQuaternion(cam.quaternion); IW.roll = 0;
  // high on the right of what the panel leaves free, as wide as half the sky
  const port = stageRect.height > stageRect.width, place = () => { const F = stageRect.height / 2 / Math.tan(M3_FOV * Math.PI / 360); IW_OR = IW_OD * Math.sin(Math.atan((port ? stageRect.width * 0.56 : stageRect.height * 0.42) / F)); return iwV(...m3Ray(stageRect.width * (port ? 0.8 : 0.74), stageRect.height * (port ? 0.15 : 0.24))); };
  if (o !== O.o && !O.an){ O.o = o; O.g = 0; O.st = now; } if (tw && !O.an && now - (O.st || 0) < 1500) O.dir = place();
  let D = IW_OD, dir = O.dir;
  if (O.an){ // the fall
    const k = clamp((now - O.an.t0) / 2900, 0, 1), A = k < 0.5, e = A ? ease.in3(k * 2) : ease.in3((1 - k) * 2);
    if (!A && !O.an.sw){ O.an.sw = true; const d = O.an.to; MV.sel = d.s; mvSelect0(d.s, false); ctl.orbit = d; ctl.oR = Math.max(d.R3 * 2, d.rs3 * 8); ctl.oPitch = 0.25; O.o = d; O.st = now + 1400; O.u.uMd.value = d.s.U.uc === '828' ? 0 : 1; }
    if (!A) O.dir = place();
    D = ddMix(IW_OD / (1 + (O.an.g || 0) * (A ? 1 : 0)), IW_OR * 1.03, e); dir = O.dir.clone().lerp(f, e * 0.96).normalize(); IW.roll = (A ? e : -e) * Math.PI / 2; ddWash.style.opacity = Math.exp(-Math.pow((k - 0.5) * 11, 2)).toFixed(3);
    if (k >= 1){ O.an = null; O.g = 0; ddWash.style.opacity = 0; toast(O.o.s.isSL ? 'Sei sulla Terra-616: lassù c\'è la 828' : 'Sei sulla Terra-828: lassù c\'è la 616'); }
  } else { if (tw) O.u.uMd.value = tw.s.U.uc === '828' ? 1 : 0;
    if (tw && ctl.pinch && ctl.zoom < 0){ const s = iwOtherScreen(); if (s && Math.hypot(ctl.pinch.m[0] - s.x, ctl.pinch.m[1] - s.y) < s.r){ O.g += -ctl.zoom * 0.9; ctl.zoom = 0; if (O.g > 0.7) iwFall(); } } else if (!ctl.pinch) O.g *= Math.exp(-dt * 4); D = IW_OD / (1 + O.g); }
  O.a += ((tw && !IW.on && (O.an || !MV.anim) ? 1 : 0) - O.a) * Math.min(1, dt * 2.2); O.m.visible = O.a > 0.01 && !!dir; if (!O.m.visible) return;
  const c = cam.position; O.m.position.set(c.x + dir.x * D, c.y + dir.y * D, c.z + dir.z * D); O.m.scale.setScalar(IW_OR); O.m.rotation.set(0.35, t * 0.018 + 1.1, 0.2); O.u.uT.value = t; O.u.uA.value = O.a; O.u.uHeat.value = 0.25 + 0.75 * DD.x; O.D = D; O.at = [O.m.position.x, O.m.position.y, O.m.position.z];
}
function iwOtherScreen(){ const O = IW.O; if (!O || !O.m.visible || O.a < 0.4 || !O.at) return null; const q = m3Project(O.at); return q ? { x: q.x, y: q.y, r: IW_OR * q.f / Math.sqrt(Math.max(1, O.D * O.D - IW_OR * IW_OR)) } : null; }
function iwFall(){ const O = IW.O, to = iwTwin(M3.ctl.orbit); if (!O || O.an || !to) return; $('#mvP').hidden = false; O.an = { t0: performance.now(), to, g: O.g, sw: false }; if (navigator.vibrate) navigator.vibrate(30); }
function iwOtherTap(p){ const s = iwOtherScreen(); if (!s || Math.hypot(p.x - s.x, p.y - s.y) > s.r || m3Hit(p)) return false; iwFall(); return true; }

/* ---- all of it, in the frame of the 3D multiverse ---- */
M3_BUILT.push((W, T) => { IW.pick = null; iwHeartBuild(W, T); iwDebrisBuild(W, T); iwOtherBuild(W, T); if (IW.on) iwBwBuild(); });
M3_PRE.push((now, t, dt, cur, mo, grow) => {
  if (mo && IW.on) iwShut(); const W = M3.W;
  if (IW.on && IW.play){ IW.w = Math.min(1, IW.w + dt / (IW.w > 0.86 ? 22 : 17)); if (IW.w >= 1) iwPlay(false); iwUi(); }
  W.u.uDead.value = IW.on ? smooth(0.25, 0.95, IW.w) : DD.x; if (IW.deb) IW.deb.m.material.uniforms.uPx.value = M3.sz ? M3.sz[2] : 1;
  iwHeart(now, t, dt, mo, IW.on ? grow * (1 - smooth(0.5, 0.75, IW.w)) : grow); iwSystems(now, t, dt); if (!mo) iwOther(now, t, dt); else if (IW.O) IW.O.m.visible = false;
  if (IW.roll){ M3.cam.rotateZ(IW.roll); M3.cam.updateMatrixWorld(); }
});
M3_POST.push((now, t) => { // what is drawn flat over it
  if (IW.shk){ M3.cam.position.x -= IW.shk[0]; M3.cam.position.y -= IW.shk[1]; IW.shk = null; }
  const o = M3.ctl.orbit, c = mvx, d = ovDpr(); if (o && (o.dk || 0) > 0.6 && MV.sel === o.s && !$('#mvP').hidden && !$('.mvp-d', $('#mvP'))) iwPanel(o);
  const H = IW.H; if (H && H.spark.length){ H.spark = H.spark.filter(s => now - s[6] < 1100); c.globalCompositeOperation = 'lighter'; for (const s of H.spark){ const k = (now - s[6]) / 1100, e = 1 - Math.pow(1 - k, 2), q = m3Project([s[0] + s[3] * e, s[1] + s[4] * e - 200 * k * k, s[2] + s[5] * e]); if (!q) continue; c.globalAlpha = 1 - k; c.drawImage(ddDot('110,255,170'), (q.x - 7) * d, (q.y - 7) * d, 14 * d, 14 * d); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  if (IW.pick && o === IW.pick.o && !MV.anim){ const q = m3Project(iwDebPos(o, IW.pick.j, t)); if (q){ const r = (13 + 2 * Math.sin(now / 260)) * d; c.strokeStyle = '#ffb48a'; c.lineWidth = 2 * d; c.beginPath(); c.arc(q.x * d, q.y * d, r, 0, 6.2832); c.stroke(); if (IW.pick.ci >= 0){ c.font = `700 ${13 * d}px Barlow,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4 * d; c.lineJoin = 'round'; c.strokeStyle = 'rgba(0,0,0,.8)'; const n = CARDS.cards[IW.pick.ci].n; c.strokeText(n, q.x * d, q.y * d - r - 11 * d); c.fillStyle = '#fff'; c.fillText(n, q.x * d, q.y * d - r - 11 * d); } } } else if (IW.pick && o !== IW.pick.o) IW.pick = null;
});

/* ================= 5. the sky of the Mondo 616 with the lever down: red, and the other Earth above the horizon ================= */
G6_BUILT.push((T, mat, add) => {
  const e = iwEarthMat(T, mat), m = new T.Mesh(new T.SphereGeometry(1, 72, 44), e.m); m.frustumCulled = false; m.visible = false; // drawn with the opaque things, behind the globe and the ground
  e.m.transparent = false; e.m.blending = T.CustomBlending; e.m.blendSrc = T.OneFactor; e.m.blendDst = T.OneMinusSrcAlphaFactor; add(m, 0.5); IW.S = { m, u: e.u, x: DD.x };
});
G6_PRE.push((now, dt, hk, C, rt, up) => {
  const S = IW.S, uc = w6U().uc, x = uc === '616' || w6U().inc ? DD.x : 0; if (!S || !G6.su) return; S.u.uMd.value = uc === '828' ? 0 : 1; if (S.x !== x){ S.x = x; G6.dirty = 4; } G6.su.uInc.value = x; const red = $('.w6-red', W6.el); if (red) red.style.opacity = (x * 0.3).toFixed(2); const sky = $('.dd-sky', W6.el); { const hd = x < 0.5 || uc !== '616'; if (sky && sky.hidden !== hd) sky.hidden = hd; } const bk = $('.w6-back span', W6.el), bt = MV.on ? 'Multiverso' : 'Mappa'; if (bk && bk.textContent !== bt) bk.textContent = bt; S.m.visible = x > 0.01 && (uc === '616' || uc === '828'); if (!S.m.visible) return;
  // from the ground it hangs over the horizon, always in the same direction; from far away it looms over the edge of the globe
  const A = g6Axes(G6.lat, G6.lon), az = 0.1, el = 0.13, tv = G6.su.uTan.value, g = [0, 1, 2].map(i => (A.E[i] * Math.sin(az) + A.N[i] * Math.cos(az)) * Math.cos(el) + A.U[i] * Math.sin(el)), port = W6.el.clientHeight > W6.el.clientWidth, s = C.clone().multiplyScalar(-1).addScaledVector(up, tv.y * (port ? 0.66 : 0.5)).addScaledVector(rt, tv.x * (port ? 0.42 : 0.6)).normalize(), k = smooth(60, 900, hk), dir = iwG(g).lerp(s, k).normalize(), R = ddMix(0.2, port ? tv.x * 0.5 : tv.y * 0.42, k);
  const c = G6.cam.position, q = G6.cam.far * 0.7; S.m.position.set(c.x + dir.x * q, c.y + dir.y * q, c.z + dir.z * q); S.m.scale.setScalar(q * R); S.m.lookAt(c); S.u.uT.value = now / 1000; if (k < 1) S.u.uGr.value.set(C.x, C.y, C.z, G6.su.uHz.value); else S.u.uGr.value.set(0, 0, 0, -1); S.u.uA.value = x * ddMix(0.86, 1, k); S.u.uL.value.copy(dir).multiplyScalar(-0.75).addScaledVector(rt, -0.5).addScaledVector(up, 0.35).normalize();
  if (!reduced()) G6.dirty = Math.max(G6.dirty || 0, (++S.n || (S.n = 1)) % 3 ? 0 : 1);
});
const iwG = a => new W6.T.Vector3(a[0], a[1], a[2]);
{ const w6Dom0 = w6Dom; w6Dom = function(){ const el = w6Dom0(); if (!$('.w6-red', el)){ $('.m6-ctl', el).insertAdjacentHTML('beforeend', '<button class="dd-sky" type="button" aria-label="L\'altra Terra nel cielo vero" hidden><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="#ff9a78" stroke-width="2" stroke-linecap="round"><circle cx="14" cy="8.5" r="5.5"/><path d="M2.5 20.5h19M5 16.5l1.6 1.6"/></svg></button>'); $('.dd-sky', el).addEventListener('click', () => ddPlay('cielo')); }
  if (!$('.w6-red', el)) $('.g6-ov', el).insertAdjacentHTML('beforebegin', '<div class="w6-red" style="position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(130% 75% at 50% 0%,rgb(190 34 16 / .6),rgb(90 8 6 / .18) 55%,transparent 82%)"></div>'); return el; }; }
HOOK.leva.push(() => { G6.dirty = 4; });
