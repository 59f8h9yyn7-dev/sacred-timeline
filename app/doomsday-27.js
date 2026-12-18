'use strict';
/* Sacred Timeline — Avengers: Doomsday. Script classico: usa le variabili di index.html e si carica da solo dopo la mappa (needApp('doomsday')).
   1 chi cade, chi è prigioniero, chi è su Battleworld · 2 la leva · 3 la mappa · 4 la corda di Battleworld · 5 la cenere dei rami ·
   6 la ragnatela · 7 «inginocchiati» · 8 i fascicoli · 9 il motore grafico · 10 sala dei trofei, Battleworld, le facce di Stark ·
   11 l'apertura · 12 il pannello Vista. Chi è caduto, prigioniero o su Battleworld lo dicono i fascicoli (stato e nota di Doomsday), non questo file. */

/* ================= 1. who falls, who is a prisoner, who lives on Battleworld: read from the dossiers ================= */
const DDKEY = 'stl-doomsday-v1', DD_T = 'Avengers: Doomsday', SW_T = 'Avengers: Secret Wars';
const DD = { x: 0, to: 0, v: 0.9, drag: false, web: false, key: '', pi: -1, logo: null, sw: null, fate: new Map(), rows: [], lines: [], patch: [], parts: [], t: 0, pluck: new Map(), rope: null, pick: null, kneel: 0, kneelTo: 0 };
try { const o = JSON.parse(store.get(DDKEY) || '{}'); DD.x = DD.to = o.x ? 1 : 0; DD.web = !!o.web; } catch {}
const ddSave = () => store.set(DDKEY, JSON.stringify({ x: DD.to >= 0.5 ? 1 : 0, web: DD.web }));
const ddS = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const ddMix = (a, b, k) => a + (b - a) * k;
const ddHex = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const ddRnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const DEAD_UNI = ['1438', '1127', '10005']; // in the order they go, before 616 and 828
const DD_REBORN = new Set(['828:reed-richards', '828:susan-storm', '828:johnny-storm', '828:ben-grimm']);
function ddFateOf(c){
  if (DD.pi < 0) return null;
  const a = (c.ap || []).find(x => x[0] === DD.pi); if (!a) return null;
  const s = c.s || '', n = a[4] || '', fem = /a\b/.test(s.split(/[\s(,;]/)[0]) || /prigioniera/i.test(s + n);
  if (/battleworld/i.test(s)) return { k: 'gold', st: DD_REBORN.has(c.id) ? (c.id === '828:susan-storm' ? 'Rinata' : 'Rinato') : '', n };
  if ((/^decedut/i.test(s) && /doomsday/i.test(s)) || /\bsi sacrifica\b/i.test(n)) return { k: 'ash', st: /sacrifica/i.test(n) ? (fem ? 'Sacrificata' : 'Sacrificato') : '', n };
  if (/prigionier|sala dei trofei/i.test(s + ' ' + n)) return { k: 'glass', st: fem || /^(susan|peggy)/i.test(c.n) ? 'Catturata' : 'Catturato', n };
  return null;
}
// where the words of one line sit on the map
function ddRow(it, li){
  const parts = textParts(it), tx = parts[li]; if (!tx || !tx.trim()) return null;
  const b = lineBox(it, li); mctx.font = fontStr(it, it.s);
  const w0 = mctx.measureText(tx).width, room = (it.a === 'c' ? it.w : it.w - 4) - 1, tw = it.w > 12 && w0 > room ? w0 * Math.max(0.72, room / w0) : w0;
  const cl = it.x + 4, cr = it.x + it.w - 4, x0 = tw > cr - cl ? cl : it.a === 'c' ? (cl + cr) / 2 - tw / 2 : it.a === 'r' ? cr - tw : cl;
  return [x0 - 4, b.y, Math.min(x0 + tw, it.x + it.w) + 4, b.b];
}
function ddBuild(){
  if (!CARDS || !META.ready || !doc) return false;
  const key = META.v + '|' + cv + '|' + (CHR.on ? 1 : 0); if (DD.key === key) return DD.pi >= 0;
  DD.key = key; DD.pi = CARDS.prods.findIndex(p => p[1] === DD_T); DD.fate.clear(); DD.rows = []; DD.lines = []; DD.rope = null; DD.web0 = null;
  if (DD.pi < 0) return false;
  DD.logo = byId.get(CARDS.prods[DD.pi][0]) || null;
  DD.sw = doc.items.find(i => i.t === 'img' && i.tt === SW_T) || byId.get((CARDS.prods.find(p => p[1] === SW_T) || [])[0]) || null;
  CARDS.cards.forEach((c, ci) => {
    const f = ddFateOf(c); if (!f) return; DD.fate.set(ci, f);
    for (const a of c.ap){
      const it = byId.get(a[1]); if (!it || it.t !== 'text') continue;
      const li = Math.min(a[2], textParts(it).length - 1), b = ddRow(it, li); if (!b) continue;
      const here = a[0] === DD.pi, mut = here && /haazareth/i.test(textParts(it)[li]);
      DD.rows.push({ b, k: mut ? 'mut' : f.k, o: (hashStr(c.id + a[1]) % 1000) / 1000, here, ci });
    }
  });
  // the branches of the universes that are gone, and their labels
  for (const uc of DEAD_UNI){
    for (const [k, U] of META.uni){ if (U.uc !== uc) continue; const inf = META.lineInfo.get(k); if (inf) for (const id of inf.lines){ const l = byId.get(id); if (l) DD.lines.push({ uc, l }); } }
  }
  ddPatches(); ddRopeBuild();
  return true;
}

/* ================= 2. the lever: one for the whole app ================= */
document.head.insertAdjacentHTML('beforeend', `<style id="ddCss">
.ddlev{position:absolute;z-index:19;left:max(12px,env(safe-area-inset-left,0px));top:104px;width:46px;height:46px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;outline:none;cursor:grab}
#stage.ruled .ddlev{top:132px}
.ddlev .tr{position:absolute;left:0;top:0;width:46px;height:174px;border-radius:23px;background:rgb(var(--hu) / .95);border:1px solid var(--rule);box-shadow:0 12px 30px rgba(0,0,0,.5);opacity:0;transform:scaleY(.27);transform-origin:50% 0;transition:opacity .16s,transform .22s cubic-bezier(.2,.9,.3,1);pointer-events:none}
.ddlev .tr::before{content:"";position:absolute;left:20px;top:23px;bottom:23px;width:6px;border-radius:3px;background:linear-gradient(var(--flare),#b3362a 60%,#d9b25a)}
.ddlev.open .tr{opacity:1;transform:none}
.ddlev .lb{position:absolute;left:56px;padding:6px 11px;border-radius:8px;background:rgb(var(--hu) / .95);border:1px solid var(--rule);color:var(--ink-2);font:700 13px/1 var(--font-ui);white-space:nowrap;opacity:0;transform:translateX(-6px);transition:opacity .16s,transform .2s;pointer-events:none}
.ddlev .l0{top:10px}.ddlev .l1{top:136px}.ddlev.open .lb{opacity:1;transform:none}.ddlev .lb.on{color:var(--ink);border-color:var(--flare)}
.ddlev .kn{position:absolute;left:0;top:0;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 28%,var(--hull-3),var(--hull) 70%);border:2px solid var(--flare);box-shadow:0 6px 18px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.14);display:grid;place-items:center;color:var(--ink);transform:translateY(calc(var(--k,0) * 128px))}
.ddlev:not(.open) .kn{transform:none}
.ddlev svg{width:28px;height:28px;display:block}.ddlev .ea{transition:transform .3s}.ddlev.down .ea1{transform:translate(2.6px,1.4px)}.ddlev.down .ea2{transform:translate(-2.6px,-1.4px)}
.ddlev.down .kn{border-color:#e2402f;box-shadow:0 6px 18px rgba(0,0,0,.55),0 0 18px rgb(226 64 47 / .55)}
.ddlev:focus-visible{outline:none!important}.ddlev:focus-visible .kn{outline:2px solid var(--flare);outline-offset:3px}
#stage.editing .ddlev,#stage.mv-morph .ddlev,#today:not([hidden])~.ddlev{display:none}
#stage.mv-on:not(.mv3) .ddlev{top:150px}
#stage.mv-on:not(.mv3) #mvC{filter:var(--ddf,none)}
.ddred{position:absolute;inset:0;z-index:5;pointer-events:none;opacity:0;background:radial-gradient(120% 70% at 50% 0%,rgb(190 34 16 / .5),rgb(90 8 6 / .16) 55%,transparent 80%)}
</style>`);
stage.insertAdjacentHTML('beforeend', `<div class="ddred" id="ddRed"></div><div class="ddlev" id="ddLev" role="slider" tabindex="0" aria-label="Leva di Doomsday" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0" aria-valuetext="Prima di Doomsday"><div class="tr"></div><span class="lb l0">Prima di Doomsday</span><span class="lb l1">Dopo Doomsday</span><div class="kn"><svg viewBox="0 0 28 28" aria-hidden="true"><g class="ea ea1"><circle cx="9.6" cy="11" r="6.4" fill="#4d9be0"/><path d="M5.4 8.6c2-.9 3.4.1 4.4 1.4 1 1.2-.3 2.6-1.8 2.9-1.6.3-3.6-.6-4-1.8z" fill="#5d8f52"/></g><g class="ea ea2"><circle cx="18.4" cy="17" r="6.4" fill="#59bdb4"/><path d="M17 12.6c2.2-.4 4.6 1 5 2.8.3 1.500-2 1.700-3.300 1.200-1.500-.6-3-3.400-1.700-4z" fill="#c69a5b"/></g></svg></div></div>`);
const ddLev = $('#ddLev'), ddRed = $('#ddRed');
function ddLevUi(){
  const on = DD.x > 0.5; ddLev.style.setProperty('--k', DD.x.toFixed(4)); ddLev.classList.toggle('down', on);
  ddLev.setAttribute('aria-valuenow', on ? 1 : 0); ddLev.setAttribute('aria-valuetext', on ? 'Dopo Doomsday' : 'Prima di Doomsday');
  $('.l0', ddLev).classList.toggle('on', !on); $('.l1', ddLev).classList.toggle('on', on);
  ddRed.style.opacity = MV.on ? (DD.x * 0.75).toFixed(3) : (DD.x * (TEMA.day ? 0.22 : 0.34)).toFixed(3);
  stage.style.setProperty('--ddf', DD.x > 0.004 ? `grayscale(${(DD.x * 0.82).toFixed(3)}) sepia(${(DD.x * 0.35).toFixed(3)}) brightness(${(1 - DD.x * 0.3).toFixed(3)})` : 'none');
}
let ddRaf = 0, ddLast = 0;
function ddTick(now){
  ddRaf = 0; const dt = Math.min(0.05, (now - ddLast) / 1000 || 0.016); ddLast = now;
  const was = DD.x, d = DD.to - DD.x;
  if (!DD.drag && Math.abs(d) > 0.0005) DD.x = Math.abs(d) < dt * 0.6 ? DD.to : DD.x + Math.sign(d) * dt * 0.6;
  else if (DD.drag) DD.x += d * Math.min(1, dt * 14);
  if (Math.abs(DD.kneelTo - DD.kneel) > 0.0005) DD.kneel += clamp(DD.kneelTo - DD.kneel, -dt * 0.9, dt * 0.9); else DD.kneel = DD.kneelTo;
  if (was !== DD.x){ ddLevUi(); if (!MV.on) ddSpawn(was, DD.x); }
  DD.parts = DD.parts.filter(p => now - p.t0 < p.dur);
  if (!MV.on) schedule();
  if (ddBusy()) ddGo();
}
const ddBusy = () => Math.abs(DD.to - DD.x) > 0.0005 || DD.drag || DD.parts.length > 0 || Math.abs(DD.kneelTo - DD.kneel) > 0.0005 || DD.pluck.size > 0;
function ddGo(){ if (!ddRaf){ ddRaf = requestAnimationFrame(ddTick); if (performance.now() - ddLast > 200) ddLast = performance.now(); } }
function ddSet(v, quick){
  const a = DD.to; DD.to = v; ddSave(); if (quick || reduced()){ DD.x = v; }
  ddLevUi(); ddGo();
  if (a !== v){ hook('leva', v); if (cardView && cardView.t === 'card' && !$('#cardWrap').hidden) refreshCard(); }
}
HOOK.leva = [];
(() => {
  let s = null, hideT = 0;
  const open = on => { clearTimeout(hideT); if (on) ddLev.classList.add('open'); else hideT = setTimeout(() => ddLev.classList.remove('open'), 900); };
  ddLev.addEventListener('pointerdown', e => {
    e.stopPropagation(); e.preventDefault(); try { ddLev.setPointerCapture(e.pointerId); } catch {}
    s = { y: e.clientY, x0: DD.x, mv: 0 }; open(true); ddLev.focus({ preventScroll: true });
  });
  ddLev.addEventListener('pointermove', e => {
    e.stopPropagation(); if (!s) return; const dy = e.clientY - s.y; s.mv = Math.max(s.mv, Math.abs(dy)); if (s.mv < 5) return;
    DD.drag = true; DD.to = clamp(s.x0 + dy / 128, 0, 1); ddGo();
  });
  const up = e => {
    e.stopPropagation(); if (!s) return; const tap = s.mv < 5, x0 = s.x0; s = null; DD.drag = false;
    const to = tap ? (x0 > 0.5 ? 0 : 1) : DD.to > (x0 > 0.5 ? 0.72 : 0.28) ? 1 : 0;
    DD.to = x0 > 0.5 ? 1 : 0; ddSet(to); open(false);
    if (navigator.vibrate) navigator.vibrate(24);
  };
  ddLev.addEventListener('pointerup', up); ddLev.addEventListener('pointercancel', up);
  for (const t of ['touchstart', 'click', 'dblclick', 'wheel']) ddLev.addEventListener(t, e => e.stopPropagation(), { passive: true });
  ddLev.addEventListener('keydown', e => { const k = e.key; if (k === 'ArrowDown' || k === 'End') ddSet(1); else if (k === 'ArrowUp' || k === 'Home') ddSet(0); else if (k === 'Enter' || k === ' ') ddSet(DD.to ? 0 : 1); else return; e.preventDefault(); e.stopPropagation(); open(true); open(false); });
})();

/* ================= 3. the map: ash, glass, gold ================= */
let ddNoise = null, ddNoiseDay = null;
// letters eaten away: the same grain at ten depths
function ddNoiseGet(){
  if (ddNoise && ddNoiseDay === TEMA.day) return ddNoise;
  ddNoiseDay = TEMA.day; const W = 256, H = 48, R = ddRnd(77), small = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h); for (let i = 0; i < w * h; i++){ const v = R() * 255; im.data.set([v, v, v, 255], i * 4); } x.putImageData(im, 0, 0); return c; };
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
  [[64, 12, 1], [128, 24, 0.5], [256, 48, 0.33]].forEach(([w, h, a]) => { x.globalAlpha = a; x.drawImage(small(w, h), 0, 0, W, H); });
  const D = x.getImageData(0, 0, W, H).data, v = new Float32Array(W * H); for (let i = 0; i < W * H; i++) v[i] = D[i * 4] / 255;
  const s = Float32Array.from(v).sort(), bg = TEMA.day ? [247, 239, 217] : [5, 4, 5];
  return ddNoise = Array.from({ length: 10 }, (_, n) => {
    const t = s[Math.floor(W * H * (n + 1) / 12)], o = document.createElement('canvas'); o.width = W; o.height = H; const y = o.getContext('2d'), im = y.createImageData(W, H);
    for (let i = 0; i < W * H; i++){ const a = clamp((t - v[i]) * 26 + 0.5, 0, 1); im.data.set([bg[0], bg[1], bg[2], a * 235], i * 4); } y.putImageData(im, 0, 0); return o;
  });
}
const ddV = r => clamp(DD.x * 1.5 - r.o * 0.5, 0, 1);
const DD_TONE = { ash: ['#a89a8f', '#75674c'], glass: ['#6dffb4', '#12784b'], gold: ['#ffd76e', '#a87408'], mut: ['#c99bff', '#7a3fc0'] };
// drawn on the map itself, right after its tiles: multiplying keeps the black sky black and tints only the letters (on a light sky: the opposite)
HOOK.frame.push(now => {
  if (editing || MV.on || MV.anim || !ddBuild()) return;
  const x = DD.x, c = mctx2, d = dprNow, z = view.z, X = v => (v * z + view.tx) * d, Y = v => (v * z + view.ty) * d, day = TEMA.day, vr = viewWorld();
  if (DD.kneel > 0.001) ddKneelDraw(c, d, X, Y, vr);
  if (x <= 0.001) return;
  c.save(); c.globalCompositeOperation = day ? 'screen' : 'multiply';
  for (const { l } of DD.lines){
    const a = Math.min(l.x1, l.x2), b = Math.max(l.x1, l.x2), e = Math.min(l.y1, l.y2), f = Math.max(l.y1, l.y2), p = Math.max(9, 5 / z);
    if (b + p < vr[0] || a - p > vr[2] || f + p < vr[1] || e - p > vr[3]) continue;
    c.fillStyle = day ? ddHex('#000000', '#8d7f69', x) : ddHex('#ffffff', '#4a3e37', x); c.fillRect(X(a - p), Y(e - p), (b - a + p * 2) * z * d, (f - e + p * 2) * z * d);
  }
  const N = ddNoiseGet(), vis = [];
  for (const r of DD.rows){
    const [x0, y0, x1, y1] = r.b; if (x1 < vr[0] || x0 > vr[2] || y1 < vr[1] || y0 > vr[3]) continue;
    const v = ddV(r); if (v <= 0) continue; vis.push(r);
    c.fillStyle = ddHex(day ? '#000000' : '#ffffff', DD_TONE[r.k][day ? 1 : 0], v); c.fillRect(X(x0), Y(y0), (x1 - x0) * z * d, (y1 - y0) * z * d);
  }
  c.globalCompositeOperation = 'source-over';
  if (z > 0.3) for (const r of vis){
    if (r.k !== 'ash') continue;
    const v = ddV(r), lv = Math.min(9, Math.floor(v < 1 ? v * 4 + Math.sin(v * Math.PI) * 7 : r.here ? 3 : 2)), [x0, y0, x1, y1] = r.b, w = Math.min(256, (x1 - x0) * 1.15), sx = r.o * (256 - w);
    c.drawImage(N[lv], sx, 6, w, 24, X(x0), Y(y0), (x1 - x0) * z * d, (y1 - y0) * z * d);
  }
  ddRopeUnder(c, d, X, Y, x, day);
  c.restore(); DD.vis = vis;
});
const ddGlow = new Map();
function ddDot(rgb){ let s = ddGlow.get(rgb); if (s) return s; s = document.createElement('canvas'); s.width = s.height = 48; const x = s.getContext('2d'), g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, `rgba(255,255,255,1)`); g.addColorStop(0.18, `rgba(${rgb},.95)`); g.addColorStop(0.5, `rgba(${rgb},.28)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 48, 48); ddGlow.set(rgb, s); return s; }
// above the map: embers, the light on the glass, sparkles of gold
FXH.push((c, d, X, Y, now) => {
  if (MV.on || !DD.logo) return false;
  const x = DD.x, z = view.z, t = now / 1000, still = reduced(), day = TEMA.day, add = day ? 'source-over' : 'lighter';
  let anim = false;
  if (DD.web && !MV.on) anim = ddWebDraw(c, d, X, Y, now) || anim;
  if (x > 0.001){
    anim = ddRopeDraw(c, d, X, Y, now, x) || anim;
    ddPatchDraw(c, d, X, Y, now, x);
    const row = 20 * z;
    if (row > 4.5) for (const r of DD.vis || []){
      const v = ddV(r), [x0, y0, x1, y1] = r.b, L = X(x0), T = Y(y0), W = (x1 - x0) * z * d, H = (y1 - y0) * z * d, R = ddRnd(1 + Math.floor(r.o * 9999)); R();
      if (r.k === 'glass'){
        c.save(); c.beginPath(); c.roundRect(L - 3 * z * d, T + H * 0.05, W + 6 * z * d, H * 0.9, H * 0.2); c.globalAlpha = v;
        const g = c.createLinearGradient(L, T, L + H, T + H); g.addColorStop(0, day ? 'rgba(30,140,90,.16)' : 'rgba(150,255,208,.20)'); g.addColorStop(0.5, day ? 'rgba(30,140,90,.05)' : 'rgba(70,220,150,.05)'); g.addColorStop(1, day ? 'rgba(30,140,90,.14)' : 'rgba(120,255,190,.13)');
        c.fillStyle = g; c.fill(); c.lineWidth = Math.max(0.7 * d, 0.7 * z * d); c.strokeStyle = day ? 'rgba(18,120,75,.5)' : 'rgba(160,255,214,.45)'; c.stroke(); c.clip();
        const p = ((t / 5.5 + r.o) % 1) * (W + H * 5) - H * 2.5; c.globalCompositeOperation = 'lighter'; c.globalAlpha = v * 0.5; c.beginPath(); c.moveTo(L + p, T); c.lineTo(L + p + H * 0.9, T); c.lineTo(L + p + H * 0.2, T + H); c.lineTo(L + p - H * 0.7, T + H); c.closePath(); c.fillStyle = 'rgba(230,255,244,.5)'; c.fill(); c.restore();
      } else if (r.k === 'ash'){
        const n = r.here ? 7 : 3; c.globalCompositeOperation = add;
        for (let i = 0; i < n; i++){ const px = L + R() * W, py = T + H * (0.3 + R() * 0.5), f = 0.5 + 0.5 * Math.sin(t * (1.2 + R() * 2.2) + R() * 6.28), hot = v < 1 ? Math.sin(v * Math.PI) : 0, s = H * (0.22 + 0.3 * R()) * (1 + hot * 1.6); c.globalAlpha = v * f * f * (0.55 + hot); c.drawImage(ddDot('255,110,36'), px - s / 2, py - s / 2, s, s); }
      } else if (r.k === 'gold'){
        c.globalCompositeOperation = add; for (let i = 0; i < 3; i++){ const px = L + R() * W, py = T + H * (0.3 + R() * 0.4), f = Math.pow(0.5 + 0.5 * Math.sin(t * (0.8 + R()) + R() * 6.28), 6), s = H * 0.8; c.globalAlpha = v * f * 0.9; c.drawImage(ddDot('255,206,96'), px - s / 2, py - s / 2, s, s); }
      } else if (r.k === 'mut'){
        const f = Math.sin(t * 1.7) > 0.86 ? 0.5 + 0.5 * Math.sin(t * 60) : 0; if (f > 0){ c.globalCompositeOperation = add; c.globalAlpha = f * 0.5 * v; c.fillStyle = '#8a3dff'; c.fillRect(L, T + H * 0.1, W, H * 0.8); }
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    anim = true;
  }
  // O08: the ash knows where to go
  if (DD.parts.length){
    c.globalCompositeOperation = add;
    for (const p of DD.parts){
      const u = (now - p.t0) / p.dur; if (u <= 0 || u >= 1) continue;
      let wx, wy, a;
      if (p.to){ const e = u * u * (3 - 2 * u), q = 1 - e; wx = q * q * p.x + 2 * q * e * p.cx + e * e * p.to[0]; wy = q * q * p.y + 2 * q * e * p.cy + e * e * p.to[1] + Math.sin(u * 9 + p.s * 9) * 5 * q; a = Math.min(1, u * 6) * Math.min(1, (1 - u) * 8); }
      else { wx = p.x + p.vx * u + Math.sin(u * 5 + p.s * 9) * 6 * u; wy = p.y + p.vy * u + 46 * u * u; a = Math.min(1, u * 8) * (1 - u); }
      const s = (1 + p.s * 1.6) * Math.max(0.7, Math.min(1.6, z)) * d; c.globalAlpha = a * 0.95;
      c.fillStyle = p.to ? p.c : u < 0.35 ? '#ff9a4a' : day ? '#7a6a52' : '#a89a8e'; c.fillRect(X(wx) - s / 2, Y(wy) - s / 2, s, s);
      if (p.to && p.s > 0.86){ const g = 12 * d; c.globalAlpha = a * 0.6; c.drawImage(ddDot(p.g), X(wx) - g / 2, Y(wy) - g / 2, g, g); }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  return anim && !still;
});
// grains leave the names of Doomsday while they crumble: Loki's go to Doom, who took the Heart of the Worlds; James' light the rope of Battleworld
function ddSpawn(a, b){
  if (b <= a || reduced() || !DD.rows.length || editing) return;
  const now = performance.now(), vr = viewWorld(), far = view.z < 0.16;
  const at = id => { const r = DD.rows.find(r => r.here && CARDS.cards[r.ci].id === id); return r ? [(r.b[0] + r.b[2]) / 2, (r.b[1] + r.b[3]) / 2, r.b[2] - r.b[0]] : null; };
  const doom = at('DOOM:victor-von-doom'), R = Math.random;
  for (const r of DD.rows){
    if (!r.here || r.k !== 'ash' || far) continue; const v0 = clamp(a * 1.5 - r.o * 0.5, 0, 1), v1 = clamp(b * 1.5 - r.o * 0.5, 0, 1); if (v1 <= v0) continue;
    const [x0, y0, x1, y1] = r.b; if (x1 < vr[0] - 300 || x0 > vr[2] + 300 || y1 < vr[1] - 300 || y0 > vr[3] + 300) continue;
    const id = CARDS.cards[r.ci].id, to = id === '616:loki-2012' ? doom : null, rope = id === '828:james-rogers' && DD.rope;
    let n = (v1 - v0) * (to || rope ? 170 : 90); n = Math.floor(n) + (R() < n % 1 ? 1 : 0);
    for (let i = 0; i < n && DD.parts.length < 1100; i++){
      const x = x0 + R() * (x1 - x0), y = y0 + (0.25 + R() * 0.5) * (y1 - y0), s = R(), p = { x, y, s, t0: now + R() * 120, dur: 1300 + R() * 1200 };
      if (to){ p.to = [to[0] + (R() - 0.5) * to[2] * 0.8, to[1] + (R() - 0.5) * 8]; p.cx = ddMix(x, to[0], 0.4) + 150 + R() * 90; p.cy = ddMix(y, to[1], 0.5) + (R() - 0.5) * 120; p.dur = 2100 + R() * 1300; p.c = s > 0.5 ? '#8dffb9' : '#3fdc8a'; p.g = '90,255,160'; }
      else if (rope){ const q = DD.rope.P[Math.floor((0.3 + R() * 0.7) * (DD.rope.P.length - 1))]; p.to = [q[0], q[1]]; p.cx = ddMix(x, q[0], 0.3) + 60; p.cy = y - 60 - R() * 90; p.dur = 2100 + R() * 1500; p.c = '#ffe6a8'; p.g = '255,214,120'; }
      else { p.vx = 60 + R() * 120; p.vy = -50 - R() * 60; }
      DD.parts.push(p);
    }
  }
}

/* ================= 4. the rope of Battleworld: every universe of the map, twisted into one line up to Secret Wars ================= */
function ddRopeBuild(){
  const A = DD.logo, B = DD.sw; DD.rope = null; if (!A || !B || B.x - A.x < 300 || B.x - A.x > 4000 || Math.abs(B.y - A.y) > 600) return;
  const r = A.x + A.w, y = A.y, Q = [[r - 2, y + A.h * 0.5], [r + 60, y + 26], [r + 118, y - 26], [r + 220, y - 58], [ddMix(r, B.x, 0.5), y - 68], [B.x - 190, y - 58], [B.x - 60, y - 34], [B.x + B.w * 0.42, y + 1]];
  // a smooth line through those points, measured so that the twist is even
  const P = []; for (let i = 0; i < Q.length - 1; i++){ const p0 = Q[Math.max(0, i - 1)], p1 = Q[i], p2 = Q[i + 1], p3 = Q[Math.min(Q.length - 1, i + 2)]; for (let k = 0; k < 26; k++){ const t = k / 26, t2 = t * t, t3 = t2 * t; P.push([0, 1].map(j => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3))); } } P.push(Q[Q.length - 1]);
  let L = 0; const S = [0]; for (let i = 1; i < P.length; i++){ L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); S.push(L); }
  const us = [...META.uni.values()].map(U => ({ U, n: (META.lineInfo.get(U.key) || { prods: [] }).prods.length })), by = new Map();
  for (const o of us){ const e = by.get(o.U.uc); if (!e || o.n > e.n) by.set(o.U.uc, o); }
  const pick = ['616', '828', '10005', '1127', '1438', '41578'], T = [...by.values()].sort((a, b) => (pick.includes(b.U.uc) - pick.includes(a.U.uc)) || b.n - a.n).slice(0, 33);
  const off = (i, s, e) => { // thread i at s: where it lies across the rope and whether it passes in front
    const u = s / L, fr = 1 - ddS(0, 0.26, u), st = i % 3, w = s / 46, a = w + st * 2.094, b = w * 2.3 + i * 1.7, fan = ((i * 0.618) % 1 - 0.5) * 92;
    return [ddMix(Math.sin(a) * 5.4 + Math.sin(b) * 3.1, fan, fr * fr), Math.cos(a) * 1.4 + Math.cos(b) * 0.6 + (fr > 0.5 ? 1 : 0)];
  };
  const th = T.map((o, i) => {
    const F = new Path2D(), K = new Path2D(), pts = []; let last = 0;
    for (let k = 0; k < P.length; k++){
      const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, [q, z] = off(i, S[k]), p = [P[k][0] + nx * q, P[k][1] + ny * q]; pts.push(p);
      const g = z > 0 ? F : K; if (k){ g.moveTo(pts[k - 1][0], pts[k - 1][1]); g.lineTo(p[0], p[1]); } last = z;
    }
    return { U: o.U, n: o.n, F, K, pts };
  });
  DD.rope = { P, S, L, th, x0: P[0][0], x1: P[P.length - 1][0], y0: y - 110, y1: y + A.h, A, B };
}
// the 616 goes dark between the two films; its titles stay where they are
function ddRopeUnder(c, d, X, Y, x, day){
  const R = DD.rope; if (!R) return; const z = view.z, y = R.A.y, a = R.A.x + R.A.w, b = R.B.x - 50;
  c.globalCompositeOperation = day ? 'screen' : 'multiply'; c.fillStyle = day ? ddHex('#000000', '#b9ab90', x) : ddHex('#ffffff', '#5a4f49', x);
  const p = 3.4; for (const l of doc.items){ if (l.t !== 'line') continue; const m = Math.min(l.x1, l.x2), n = Math.max(l.x1, l.x2); if (n < a || m > b || Math.min(l.y1, l.y2) < y - 4 || Math.max(l.y1, l.y2) > y + R.A.h + 4) continue; const L = Math.max(m, a), M = Math.min(n, b); if (M < L) continue; c.fillRect(X(L - p), Y(Math.min(l.y1, l.y2) - p), (M - L + 2 * p) * z * d, (Math.abs(l.y2 - l.y1) + 2 * p) * z * d); }
  c.globalCompositeOperation = 'source-over';
}
function ddRopeDraw(c, d, X, Y, now, x){
  const R = DD.rope; if (!R) return false; const z = view.z, vr = viewWorld(); if (R.x1 < vr[0] - 40 || R.x0 > vr[2] + 40 || R.y0 > vr[3] || R.y1 < vr[1]) return false;
  const k = ddS(0.3, 1, x), day = TEMA.day, N = R.P.length, end = R.x0 + (R.x1 - R.x0) * ddS(0.35, 1, x);
  c.save(); c.beginPath(); c.rect(X(R.x0 - 12), Y(R.y0 - 60), (end - R.x0 + 14) * z * d, (R.y1 - R.y0 + 160) * z * d); c.clip();
  c.setTransform(z * d, 0, 0, z * d, view.tx * d, view.ty * d); c.lineCap = 'round';
  const gold = day ? '#a87408' : '#ffe9b4', w = Math.max(1.5, 1.1 / z), thin = 16 * z < 5;
  if (thin){ c.strokeStyle = gold; c.lineWidth = 2.2 / z; c.globalAlpha = k; c.beginPath(); R.P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore(); return false; }
  const grad = (t, dark) => { const key = dark ? 'gk' : 'gf'; if (t[key] && t.day === day) return t[key]; const g = c.createLinearGradient(R.x0, 0, R.x1, 0), u = t.U.color, G = dark ? (day ? '#7a5208' : '#8d6a2a') : gold; g.addColorStop(0, ddHex(u, dark ? '#000000' : '#ffffff', dark ? 0.55 : 0.1)); g.addColorStop(0.3, ddHex(u, dark ? '#000000' : G, dark ? 0.5 : 0.2)); g.addColorStop(0.85, G); g.addColorStop(1, dark ? G : day ? '#c9962a' : '#fffaf0'); t[key] = g; t.day = day; return g; };
  const sel = DD.pick && now < DD.pick.until ? DD.pick.i : -1;
  c.globalAlpha = k * 0.5; c.strokeStyle = day ? 'rgba(168,116,8,.25)' : 'rgba(255,214,130,.16)'; c.lineWidth = 26; c.beginPath(); R.P.forEach((p, i) => i < N * 0.22 ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1])); c.stroke();
  for (const [f, dark] of [['K', 1], ['F', 0]]) R.th.forEach((t, i) => { c.globalAlpha = k * (sel < 0 ? (dark ? 0.75 : 0.95) : sel === i ? 1 : 0.2); c.strokeStyle = grad(t, dark); c.lineWidth = w * (sel === i ? 1.8 : 1); c.stroke(t[f]); });
  if (sel >= 0){ c.globalAlpha = k; c.strokeStyle = R.th[sel].U.color; c.lineWidth = w * 1.6; c.stroke(R.th[sel].F); c.stroke(R.th[sel].K); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = day ? 'source-over' : 'lighter';
  if (!reduced()) for (let i = 0; i < 5; i++){ const u = ((now / 5200 + i / 5) % 1), q = R.P[Math.min(N - 1, Math.floor(u * N))], s = 26 * z * d * (0.7 + 0.3 * Math.sin(i * 3)); c.globalAlpha = k * Math.sin(u * Math.PI) * 0.8; c.drawImage(ddDot('255,220,130'), X(q[0]) - s / 2, Y(q[1]) - s / 2, s, s); }
  // the torn end of the 616
  c.globalCompositeOperation = 'source-over'; c.restore(); return true;
}
function ddRopeHit(p){
  const R = DD.rope; if (!R || DD.x < 0.5 || 16 * view.z < 5) return -1; const w = s2w(p.x, p.y), tol = Math.max(9, 9 / view.z);
  if (w.x < R.x0 - 4 || w.x > R.x1 + 4 || w.y < R.y0 - 30 || w.y > R.y1 + 30) return -1;
  let b = tol, bi = -1; R.th.forEach((t, i) => { for (const q of t.pts){ const e = Math.hypot(q[0] - w.x, q[1] - w.y); if (e < b){ b = e; bi = i; } } }); return bi;
}
function ddRopeTip(i, p){ DD.pick = { i, until: performance.now() + 2600 }; hoverUni = null; branchTip(DD.rope.th[i].U.key, p); clearTimeout(tipT); tipT = setTimeout(hideTip, 2600); schedule(); }

/* ================= 5. embers under the ash: rub the burnt end of a branch with a finger ================= */
const DD_END = {
  '10005': ['Terra-10005', 'Crolla in Avengers: Doomsday', 'Sotto l\'attacco delle Sentinelle', 'Non ce l\'hanno fatta: Bestia, Ciclope, Nightcrawler'],
  '1127': ['Terra-1127', 'Distrutta all\'inizio di Avengers: Doomsday', 'Per mano di Magneto, che fa cadere la bomba', 'C\'era ancora: Spider-Man'],
  '1438': ['Terra-1438', 'Distrutta da un\'Incursione', 'Prima che cominci Avengers: Doomsday', 'Unico superstite: Tony Stark'],
};
function ddPatches(){
  const old = new Map(DD.patch.map(p => [p.uc, p])); DD.patch = [];
  for (const uc of DEAD_UNI){
    const W = 236, H = 78; let box = null;
    const ls = DD.lines.filter(o => o.uc === uc && o.l.y1 === o.l.y2).map(o => o.l).sort((a, b) => Math.max(b.x1, b.x2) - Math.max(a.x1, a.x2))[0];
    if (ls){ const x = Math.max(ls.x1, ls.x2); box = [x - 8, ls.y1 - H / 2, x - 8 + W, ls.y1 + H / 2]; }
    else { const t = doc.items.find(i => i.t === 'text' && (i.txt || '').replace(/\s+/g, '') === 'U-' + uc && DD.logo && Math.abs(i.x - DD.logo.x) < 900); if (t) box = t.a === 'r' ? [t.x - W - 8, t.y + t.h / 2 - H / 2, t.x - 8, t.y + t.h / 2 + H / 2] : [t.x + t.w + 2, t.y + t.h / 2 - H / 2, t.x + t.w + 2 + W, t.y + t.h / 2 + H / 2]; }
    if (!box) continue;
    const o = old.get(uc) || { uc, cv: null, mk: null, rub: 0 }; o.box = box; DD.patch.push(o);
  }
}
const DDP = 3; // pixels of the plaque for each unit of the map
function ddPatchMake(p){
  const W = (p.box[2] - p.box[0]) * DDP, H = (p.box[3] - p.box[1]) * DDP, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, R = ddRnd(+p.uc + 9);
  p.txt = mk(); let c = p.txt.getContext('2d'); const T = DD_END[p.uc];
  c.save(); c.beginPath(); c.roundRect(6, 6, W - 12, H - 12, 18); c.fillStyle = '#140f0d'; c.fill(); c.strokeStyle = '#5a3a26'; c.lineWidth = 3; c.stroke(); c.restore();
  c.textBaseline = 'middle'; c.fillStyle = '#ffb27a'; c.font = '800 48px "Big Shoulders Display","Arial Narrow",sans-serif'; c.fillText(T[0].toUpperCase(), 34, 52);
  T.slice(1).forEach((s, i) => { let z = 31; c.font = `600 ${z}px Barlow,"Helvetica Neue",Arial,sans-serif`; while (c.measureText(s).width > W - 64 && z > 18) c.font = `600 ${--z}px Barlow,"Helvetica Neue",Arial,sans-serif`; c.fillStyle = i ? '#d9cdc2' : '#fff4ea'; c.fillText(s, 34, 104 + i * 42); });
  // the ash: an uneven patch, thicker in the middle, with flakes
  p.ash = mk(); c = p.ash.getContext('2d');
  for (let i = 0; i < 900; i++){ const x = R() * W, y = H / 2 + (R() + R() + R() - 1.5) / 1.5 * H * 0.62, r = 9 + R() * 30, g = 34 + R() * 46 | 0; c.fillStyle = `rgba(${g + 6},${g + 1},${g - 3},${0.35 + R() * 0.5})`; c.beginPath(); c.ellipse(x, y, r, r * (0.3 + R() * 0.5), R() * 3, 0, 6.29); c.fill(); }
  c.globalCompositeOperation = 'destination-in'; const g = c.createRadialGradient(0, 0, 0.55, 0, 0, 1); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.translate(W / 2, H / 2); c.scale(W / 2, H / 2); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over';
  p.em = Array.from({ length: 26 }, () => [0.06 + R() * 0.88, 0.2 + R() * 0.6, R() * 6.28, 0.6 + R() * 1.6, R()]);
  p.cv = mk(); p.W = W; p.H = H; p.tx = 0; ddPatchPaint(p);
}
function ddPatchPaint(p){ const c = p.cv.getContext('2d'); c.clearRect(0, 0, p.W, p.H); if (p.mk){ c.drawImage(p.mk, 0, 0); c.globalCompositeOperation = 'source-in'; c.drawImage(p.txt, 0, 0); c.globalCompositeOperation = 'source-over'; } const a = document.createElement('canvas'); a.width = p.W; a.height = p.H; const x = a.getContext('2d'); x.drawImage(p.ash, 0, 0); if (p.mk){ x.globalCompositeOperation = 'destination-out'; x.drawImage(p.mk, 0, 0); } c.drawImage(a, 0, 0); }
function ddPatchDraw(c, d, X, Y, now, x){
  const vr = viewWorld(), z = view.z; if (z < 0.05) return;
  for (const p of DD.patch){
    const b = p.box; if (b[2] < vr[0] || b[0] > vr[2] || b[3] < vr[1] || b[1] > vr[3]) continue; if (!p.cv) ddPatchMake(p);
    const L = X(b[0]), T = Y(b[1]), W = (b[2] - b[0]) * z * d, H = (b[3] - b[1]) * z * d, near = ddS(0.25, 0.9, z), t = now / 1000;
    c.globalAlpha = x; c.imageSmoothingQuality = 'high'; c.drawImage(p.cv, L, T, W, H); c.globalCompositeOperation = TEMA.day ? 'source-over' : 'lighter';
    for (const [u, v, f, s, q] of p.em){ const a = Math.pow(0.5 + 0.5 * Math.sin(t * s + f), 2), r = (5 + 9 * q) * z * d * (0.8 + near * 0.6); c.globalAlpha = x * a * (0.25 + 0.75 * near) * (p.rub > 0.4 ? 0.35 : 1); c.drawImage(ddDot('255,96,30'), L + u * W - r, T + v * H - r, r * 2, r * 2); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (p.rub < 0.02 && z > 0.45){ c.globalAlpha = x * ddS(0.45, 0.7, z); c.font = `600 ${Math.min(13, 11 * z + 3) * d}px Barlow, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = TEMA.day ? '#fff6e6' : '#f2ddcd'; c.shadowColor = '#000'; c.shadowBlur = 5 * d; c.fillText('Strofina la cenere', L + W / 2, T + H / 2); c.shadowBlur = 0; c.globalAlpha = 1; }
  }
}
function ddPatchAt(p){ if (DD.x < 0.5 || view.z < 0.3) return null; const w = s2w(p.x, p.y); return DD.patch.find(o => w.x > o.box[0] && w.x < o.box[2] && w.y > o.box[1] && w.y < o.box[3]) || null; }
function ddRub(o, a, b){
  if (!o.cv) ddPatchMake(o);
  if (!o.mk){ o.mk = document.createElement('canvas'); o.mk.width = o.W; o.mk.height = o.H; }
  const c = o.mk.getContext('2d'), q = p => { const w = s2w(p.x, p.y); return [(w.x - o.box[0]) * DDP, (w.y - o.box[1]) * DDP]; }, A = q(a), B = q(b), r = clamp(19 / view.z, 12, 34) * DDP * 0.6, n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / (r * 0.3)));
  for (let i = 0; i <= n; i++){ const x = ddMix(A[0], B[0], i / n), y = ddMix(A[1], B[1], i / n), g = c.createRadialGradient(x, y, r * 0.3, x, y, r); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  o.rub = Math.min(1, o.rub + Math.hypot(B[0] - A[0], B[1] - A[1]) / (o.W * 3) + 0.004); ddPatchPaint(o);
  const now = performance.now(); for (let i = 0; i < 3; i++){ const w = s2w(b.x, b.y); DD.parts.push({ x: w.x + (Math.random() - 0.5) * 20, y: w.y, s: Math.random(), t0: now, dur: 700 + Math.random() * 600, vx: (Math.random() - 0.5) * 60, vy: -10 - Math.random() * 30 }); }
  ddGo(); schedule();
}

/* ================= 6. the web: from each universe of the film, a thread stretched to Doomsday ================= */
function ddWebBuild(){
  DD.web0 = []; if (!DD.logo) return; const by = new Map();
  CARDS.cards.forEach(c => { if (!(c.ap || []).some(a => a[0] === DD.pi)) return; const k = c.uc; if (!by.has(k)) by.set(k, []); by.get(k).push(c); });
  const day = CARDS.prods[DD.pi][2];
  for (const [uc, cs] of by){
    // the title those characters come from: the one that shares the most of them
    const n = new Map(); for (const c of cs) for (const pi of new Set(c.ap.filter(a => /[fcn]/.test(a[3])).map(a => a[0]))) if (pi !== DD.pi && CARDS.prods[pi][2] < day) n.set(pi, (n.get(pi) || 0) + 1);
    const top = [...n].sort((a, b) => b[1] - a[1] || CARDS.prods[b[0]][2].localeCompare(CARDS.prods[a[0]][2]))[0]; if (!top) continue;
    const lg = byId.get(CARDS.prods[top[0]][0]), U = [...META.uni.values()].find(u => u.uc === uc); if (!lg || !U) continue;
    DD.web0.push({ uc, U, pi: top[0], a: [lg.x + lg.w / 2, lg.y + lg.h / 2], cs: cs.map(c => c.a && c.a.length < 22 ? c.a.split(' / ')[0] : c.n) });
  }
}
function ddWebDraw(c, d, X, Y, now){
  if (!DD.web0) ddWebBuild(); const W = fxC.width, H = fxC.height, B = [X(DD.logo.x + DD.logo.w / 2), Y(DD.logo.y + DD.logo.h / 2)], day = TEMA.day; let anim = false;
  c.lineCap = 'round';
  for (const t of DD.web0){
    const A = [X(t.a[0]), Y(t.a[1])], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 30 * d) continue;
    const v = ddClip(A, B, W, H); if (!v) continue;
    const pl = DD.pluck.get(t.uc), s = pl ? (now - pl) / 1000 : 99, nx = -(B[1] - A[1]) / l, ny = (B[0] - A[0]) / l, [u0, u1] = v, vl = (u1 - u0) * l;
    const amp = s < 4.5 ? Math.min(30 * d, vl * 0.07) * Math.exp(-s * 1.25) : 0, hot = s < 5 ? Math.exp(-s * 0.7) : 0; if (s > 5.2) DD.pluck.delete(t.uc); else anim = true;
    const pt = u => { const q = (u - u0) / (u1 - u0 || 1), o = amp * (Math.sin(q * Math.PI) * Math.sin(s * 43) + 0.4 * Math.sin(q * Math.PI * 3) * Math.sin(s * 101)); return [A[0] + (B[0] - A[0]) * u + nx * o, A[1] + (B[1] - A[1]) * u + ny * o]; };
    c.beginPath(); const N = amp > 0.3 ? 60 : 1; for (let i = 0; i <= N; i++){ const p = pt(u0 + (u1 - u0) * i / N); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
    c.globalAlpha = 0.16 + hot * 0.5; c.strokeStyle = t.U.color; c.lineWidth = (5 + hot * 8) * d; c.stroke(); c.globalAlpha = 0.85; c.lineWidth = (1.3 + hot) * d; c.strokeStyle = hot > 0.4 && !day ? '#ffffff' : t.U.color; c.stroke();
    if (s < 5 && !DD.mute){ // who went through it runs along the thread
      c.font = `700 ${13 * d}px Barlow, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const n = Math.min(9, t.cs.length);
      for (let i = 0; i < n; i++){ const q = s / 4.2 * (1 + n * 0.09) - i * 0.13; if (q <= 0 || q >= 1) continue; const p = pt(u0 + (u1 - u0) * (q * q * (3 - 2 * q))), a = Math.min(1, q * 7, (1 - q) * 7), w = c.measureText(t.cs[i]).width + 18 * d, o = (i % 2 ? 15 : -15) * d; c.globalAlpha = a * 0.94; c.beginPath(); c.roundRect(p[0] - w / 2, p[1] + o - 11 * d, w, 22 * d, 11 * d); c.fillStyle = day ? '#fffaf0' : '#0d1311'; c.fill(); c.strokeStyle = t.U.color; c.lineWidth = 1.4 * d; c.stroke(); c.fillStyle = day ? '#33260a' : '#ffffff'; c.fillText(t.cs[i], p[0], p[1] + o + 0.5 * d); }
    }
  }
  c.globalAlpha = 1; return anim;
}
// the visible stretch of a segment, as fractions of it
function ddClip(A, B, W, H){ let a = 0, b = 1; const dx = B[0] - A[0], dy = B[1] - A[1]; for (const [p, q] of [[-dx, A[0]], [dx, W - A[0]], [-dy, A[1]], [dy, H - A[1]]]){ if (p === 0){ if (q < 0) return null; continue; } const r = q / p; if (p < 0){ if (r > b) return null; if (r > a) a = r; } else { if (r < a) return null; if (r < b) b = r; } } return [a, b]; }
function ddWebAt(p){
  if (!DD.web || !DD.web0 || !DD.logo) return null; const B = w2s(DD.logo.x + DD.logo.w / 2, DD.logo.y + DD.logo.h / 2); let best = null, bd = 15;
  for (const t of DD.web0){ const A = w2s(t.a[0], t.a[1]), l2 = (B.x - A.x) ** 2 + (B.y - A.y) ** 2; if (l2 < 900) continue; const u = clamp(((p.x - A.x) * (B.x - A.x) + (p.y - A.y) * (B.y - A.y)) / l2, 0, 1), e = Math.hypot(p.x - A.x - (B.x - A.x) * u, p.y - A.y - (B.y - A.y) * u); if (e < bd){ bd = e; best = t; } } return best;
}
function ddWebSet(on){
  DD.web = on; ddSave(); if (!ddBuild()) return; if (on){ ddWebBuild(); const b = { x: Math.min(...DD.web0.map(t => t.a[0]), DD.logo.x), y: Math.min(...DD.web0.map(t => t.a[1]), DD.logo.y), r: DD.logo.x + DD.logo.w, b: Math.max(...DD.web0.map(t => t.a[1]), DD.logo.y + DD.logo.h) }; pushBack(); flyTo(fitBox(b, 0.08, 0.5), 700); setTimeout(() => { DD.web0.forEach((t, i) => setTimeout(() => { DD.mute = true; DD.pluck.set(t.uc, performance.now()); ddGo(); }, i * 160)); }, 800); toast('Tocca un filo per pizzicarlo'); }
  schedule();
}
const FO = { st: '', T: 0, th: null }; // the fold (11c)
const PT = { path: [], sp: [], p: null, raf: 0, hot: 0, last: 0, cv: null, gl: null }; // the portal (11b)
// fingers on the rope, on the ash, on the threads: before the map takes them as a drag
(() => {
  let s = null;
  const inMap = e => e.target && e.target.closest && e.target.closest('#stage') && !e.target.closest('button,input,a,aside,section,.ddlev,.chr,.mini,.layp,.mvp,.rail,.insp,.corner,.p1hint,.banner,.onboard');
  window.addEventListener('pointerdown', e => {
    s = null; if (!DD.logo || editing || MV.on || p1Busy() || !inMap(e) || ptrs.size) return; const p = evPt(e), o = ddPatchAt(p);
    if (o){ s = { k: 'ash', o, p, id: e.pointerId }; ddRub(o, p, p); e.stopImmediatePropagation(); e.preventDefault(); return; }
    const i = ddRopeHit(p); if (i >= 0){ s = { k: 'rope', p, id: e.pointerId }; ddRopeTip(i, p); e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (foGrab(p)){ s = { k: 'filo', p, id: e.pointerId }; e.stopImmediatePropagation(); e.preventDefault(); return; }
    s = { k: 'tap', p, t: performance.now(), id: e.pointerId }; { const q = s, L = e.button === 0 && foAt(p); clearTimeout(FO.T); if (L) FO.T = setTimeout(() => { if (s !== q || ptrs.size !== 1 || q.far || FO.st) return; drag = null; stage.classList.remove('panning'); stopMotion(); q.k = 'fold'; PT.path = []; foStart(L); }, 430); } PT.path = [[e.clientX, e.clientY, performance.now()]]; PT.hot = 0;
  }, true);
  window.addEventListener('pointermove', e => {
    if (!s || e.pointerId !== s.id) return; if (s.k === 'fold') return; if (s.k === 'filo'){ e.stopImmediatePropagation(); foPull(evPt(e)); return; } if (s.k === 'tap'){ const a = evPt(e); if (Math.hypot(a.x - s.p.x, a.y - s.p.y) > 8) s.far = true; if (ptrs.size < 2) ptMove(e); else PT.path = []; return; } const p = evPt(e); e.stopImmediatePropagation();
    if (s.k === 'ash'){ ddRub(s.o, s.p, p); s.p = p; } else { const i = ddRopeHit(p); if (i >= 0) ddRopeTip(i, p); }
  }, true);
  const up = e => {
    if (!s || e.pointerId !== s.id) return; const q = s; s = null; PT.path = []; clearTimeout(FO.T); if (q.k === 'fold'){ FO.hold = false; return; } if (q.k === 'filo'){ e.stopImmediatePropagation(); foBack(); return; } if (q.k !== 'tap'){ e.stopImmediatePropagation(); return; }
    const p = evPt(e); if (Math.hypot(p.x - q.p.x, p.y - q.p.y) > 9 || performance.now() - q.t > 400 || (CARDS && (cardAt(p) || logoAt(p)))) return;
    const t = ddWebAt(p); if (t){ if (DD.mute){ DD.mute = false; DD.pluck.clear(); } DD.pluck.set(t.uc, performance.now()); ddGo(); schedule(); branchTip(t.U.key, p); clearTimeout(tipT); tipT = setTimeout(hideTip, 2600); }
  };
  window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
})();

/* ================= 7. «inginocchiati» ================= */
const ddTmp = document.createElement('canvas');
function ddKneelDraw(c, d, X, Y, vr){
  if (!DD.logo) return; const z = view.z, cx = DD.logo.x + DD.logo.w / 2, cy = DD.logo.y, reach = Math.max(900, (vr[2] - vr[0]) * 0.8), bg = TEMA.day ? '#f7efd9' : '#070607', L = [];
  for (const it of doc.items){ if (it.t !== 'img' || !it.f || it === DD.logo || it.fit === 'cells' || it.h > 100 || it.w > 420 || it.w < 20) continue; if (it.x + it.w < vr[0] || it.x > vr[2] || it.y + it.h < vr[1] || it.y > vr[3] || it.w * z < 7) continue; L.push(it); if (L.length > 90) break; }
  for (const it of L){
    const far = Math.min(1, Math.hypot(it.x + it.w / 2 - cx, it.y - cy) / reach), k = ddS(0, 1, clamp(DD.kneel * 1.7 - far * 0.7, 0, 1)); if (k <= 0.002) continue;
    const x0 = Math.round(X(it.x - 3)), y0 = Math.round(Y(it.y - 2)), w = Math.round((it.w + 6) * z * d), h = Math.round((it.h + 4) * z * d); if (w < 2 || h < 2) continue;
    if (ddTmp.width < w || ddTmp.height < h){ ddTmp.width = Math.max(ddTmp.width, w); ddTmp.height = Math.max(ddTmp.height, h); }
    const t = ddTmp.getContext('2d'); t.clearRect(0, 0, w, h); t.drawImage(c.canvas, x0, y0, w, h, 0, 0, w, h);
    c.fillStyle = bg; c.fillRect(x0, y0, w, h * 0.94); const dir = it.x + it.w / 2 < cx ? 1 : -1;
    c.save(); c.translate(x0 + w / 2, y0 + h); c.transform(1, 0, -dir * 0.55 * k, 1 - 0.5 * k, 0, 0); c.globalAlpha = 1 - 0.25 * k; c.drawImage(ddTmp, 0, 0, w, h, -w / 2, -h, w, h); c.restore();
  }
}
(() => {
  let t = 0; const inp = $('#q');
  inp.addEventListener('input', () => {
    const v = inp.value.normalize('NFD').replace(/[\u0300-\u036f\s!.]/g, '').toLowerCase(); clearTimeout(t);
    if (v === 'inginocchiati' && !DD.kneelTo) t = setTimeout(() => {
      if (!ddBuild()){ toast('Un attimo: sto ancora aprendo l\'archivio'); return; }
      $('#results').hidden = true; inp.value = ''; inp.dispatchEvent(new Event('input')); inp.blur(); if (MV.on) mvInstantOff();
      const z = 0.34; pushBack(); flyTo({ z, tx: stageRect.width / 2 - (DD.logo.x + DD.logo.w / 2) * z, ty: stageRect.height * 0.5 - DD.logo.y * z }, 900);
      setTimeout(() => { DD.kneelTo = 1; ddGo(); }, 950); setTimeout(() => toast('Così va meglio.'), 2300);
    }, 350);
    else if (v === 'mai' && DD.kneelTo) t = setTimeout(() => { $('#results').hidden = true; inp.value = ''; inp.dispatchEvent(new Event('input')); inp.blur(); DD.kneelTo = 0; ddGo(); toast('Ve ne pentirete.'); }, 350);
  });
})();

/* ================= 8. the dossiers ================= */
document.head.insertAdjacentHTML('beforeend', `<style>
@font-face{font-family:Latveriano;src:url(data:font/woff;base64,d09GRgABAAAAAAicAAoAAAAADkgAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAABPUy8yAAABZAAAADQAAABgRWbj92NtYXAAAAHIAAAAiQAAAMIHbCeWZ2x5ZgAAAqwAAATqAAAJXgeQITVoZWFkAAAA9AAAADYAAAA2L7De92hoZWEAAAEsAAAAIAAAACQFOAGPaG10eAAAAZgAAAAvAAAAqE5cAABsb2NhAAACVAAAAFYAAABWNSAy221heHAAAAFMAAAAGAAAACAAMAAWbmFtZQAAB5gAAABXAAAAaTAgVghwb3N0AAAH8AAAAKkAAAEtfZVjjgABAAAAAQAAMDyEg18PPPUAAQPoAAAAAOdJzeMAAAAA50nN4wAS/20B9gLkAAAAAwACAAAAAAAAeJxjYGRgYA76b8HAwMTBwMCgwviEgZEBFWgBAEP6Asx4nGNgZGBg0GIQYWBlAAEmBjQAAAc2AEd4nGNgZrzHOIGBlYGFgQBoYGBgRubb29vbMzAwKChIMgf9t2BgYG5h+IWmRYGBAQAZjQaCeJxj/MLAwCjBwMDEQTxmPI9DfA+R+r0YGBhX4lfDsImBgeEGAwPjNAgbAArGB6QAeJxFjbEKgmAAhD/zp7khgqDkRyQbIlobFOox2nqN3sYX8Bl0K2hqa7OtwKmt6cRf0rvhbvi4A0aAD0zx8VwaciDCYjBYYrbsOXGh4MadB08qPtR8+dm5BI7asOPAmYJrT70HSq/2S7VKZTqCUqVKFIICBVpWE/ffbv216NuMQTFrVow7N/mjLA4AAAAAAAAAAAAAIgBHAGwAiACrAMkA7QESATQBWwGMAaABwAHgAgUCIQI9AlkCdwKhAsEC4wL7AxEDLwNcA34DiwOeA7UD0QP7BB0EMwRbBH0EiQSWBKMErwAAeJyFlV+IE1cYxe+5YxysVpmM46AprMMah22lbowxpo5ELbtgEMV9GFtRX2y1WEoR6T7Yh9KWfbBgKaKuiAjW1j9gKy0UqrtNsRL6sk2s7bBuGXCzqA876EPVpRTmTrl3ZrJJ3LaE5GaSzMn3/e75ziWziBqM4CmtEYnIZC5ZQIiqdCqqLpt6XpfzSlY5aGe8glf2Ct5Rm9b8Mt3EFKfonHSKzg26yS+TWSQZ1DFF69MaupJVJFWWVFWXuF7KXjzeO14e7x0ftTvoIz8pETaUQS/z0NPNruMNP0kfEaFUw1R7NRJX4WqimjmR0s+8miR95HejN8OG0M+ud6OH/cLliURSQR0PG0qiIkPJKkjriZSN5TZbi89fYHtENfyJpROrJ8istvviXgzNSHMuCTOdsjfgAtuJYXsz27UQX4QKD6317Cq2s2un1p4iEtGCUTymY/G/q00s9lf7quVqX/U5m475mk49fwX1dF+jf7EnmNegebeJQXR3XulUZEMzdrklt+yWXM1+F6vZCL3LDnXhKDuDo13s0FZ2ACdvrRM6v7bp8C5gAoZm8PcZ0UeF7SvhNBvgF1swn/1Jq9YyP9VF7/tFC8etiMloMxMYuZAHV8plNYyynbjATtuLuMqQTY9ZEFi3Wdhx5w7f2dBnv7dxTcjpRMJMJyAjZa/C+cVsN4bZ7sU4zz7G5QLbEdJ9XF5TvlJeUz7DPijiQ5IgyWCkpTeVEKiyBMlUJSmvQtUlXZdNLHFLLpZHvNgfbsn92it4MbFL4VIS4PCaWDY7RYcQSg4EdZyNem54YMyucOKiKJywCJGivu41dhryHGqCw9kiGsAE21HAZfadTe+J6tklsfSJ3eY+rWKKTjT7FDAhCSIYYA96sMTBkh72IERRY/2r8Am7JJaGX/+Fq6RklTauq+xWpP41zGNPSDQxo60Tw3uWxMQIzz+Pl5ey27Hh2W83MzcFgXoLgbwu8/zgblWj5Nhj0wVO0cFCp+i8GM66RPYHLs5N/x+i+ZK0zhzO2VvZ38sw+/socvzblZUVBJOTRGrzdVgnZED0quF0ie3DQNQlC438kgiFmWai3TUzOOa/3DKDAwBzDpWRzmqdeBru/WehE9YdOUK/bPZAV+Qgt2kyCKJ54CsmmmcBNXFFzzYmgZ0rrylztzb3RXToUCAjGbLgL7Pp/S4/Jc0XOAglqcDFROxukfhpPXHQniucEuXqq0L7mSzTm9JYi7Jstp0UGSbRMNE6sJ1dJdGcTrMJ59TM6yYnzjX4GWPmdQx7Be8Ht+Qec0vuj17B+9YreLjlFJ2LLey/corOFT6g/5fTRs6YzukNPJwaMS16Uy1CQMaCOlYKDXH3WGgazvNwUMenzdPPH4ftt+zGecF/1UymwSVm0kKEPHsiqVF+ct8fDIMTwzat8fxmFy2cCOck8Uynamv+xv22ZnDcNk/iSHG9WN+2yEz04moSgmLOiCvaZy8SMrU4znGSHcDrFqEk09y9qEQy1fBM+anaV6VVqzvqfYa54x4VXXCnGzkj8ur7ooeB8KLCL0Ln0huWEo7yipnrj+uOqWAwLDzmEe7bNw0YBGRjUCeD5D2x+7msttHuOH6cu0IN3iEV8hH/PC+b+crebXv3TnVMEZAMXsGb6OffhOfnajaCfqGF+2QwdJKqdeYGbVqbnPwHydDZ0gAAeJwtxsEJg0AUQMFZI0g8CIG0kBaswpMd/MMigigsav2iZA6Ph1ovuSXt01ul0XpJ9Vvy9fl/pfMbYj9zmWPdxjwdSxSDsDtlxSysNqNscliEcgHaog6mAHicfcvHdcUwDAVRzsd3zjnn7JVAEZJYEfrvwOc14FnM7pZV+b/fUoqxwlizwSZbbLPDLnvsc8AhRxxzwilnnHPBJVdcc8Mtd9zzwCNPPPPCK2+888EnX3zzY9lny75Y9r5OHwbNtaqNWtNCm7RZWzQJl3AJl3AJl3AJl3AJl3CJKlElarVsi2XrljFYhltGtYzRMpplhGVMljFbtsmyNcsWlmP/A2YSKOYAAAA=) format("woff");font-display:block}
.cd-stamp.capt{color:#0f7a55;border-style:solid;border-width:3px;border-radius:999px;padding:5px 13px 4px}
.cd-stamp.sacr{color:#7c4a00;border-style:double;border-width:5px}
.cd-stamp.reb{color:#2a7a3c;border-width:3px;top:33%}
.cd-stamp.struck{color:var(--red);opacity:.62;top:21%;transform:translateX(-50%) rotate(7deg)!important;animation:none!important}
.cd-stamp.struck::after{content:"";position:absolute;left:-9%;right:-9%;top:44%;height:3px;border-radius:3px;background:#20304f;transform:rotate(-4deg);box-shadow:0 5px 0 -1px #20304f}
.card .cd-stamp.ink{background:rgba(252,247,232,.86);opacity:.96;-webkit-mask:var(--inkm);mask:var(--inkm)}
.card.opening .cd-stamp.ink{animation:ddHit .4s cubic-bezier(.2,1.5,.4,1) .5s both}
@keyframes ddHit{0%{opacity:0;transform:translateX(-50%) rotate(-3deg) scale(3.4)}62%{opacity:1;transform:translateX(-50%) rotate(-12deg) scale(.93)}100%{opacity:.93;transform:translateX(-50%) rotate(-11deg) scale(1)}}
.card.opening.ddhit .cd-page{animation:ddQuake .36s linear .74s}
@keyframes ddQuake{0%,100%{transform:none}15%{transform:translate(-3px,4px) rotate(-.25deg)}35%{transform:translate(4px,-2px) rotate(.2deg)}55%{transform:translate(-2px,2px)}78%{transform:translate(1px,-1px)}}
.cd-ph .shot.frost::after,.cd-ph .shot.gilt::after{content:"";position:absolute;inset:0;pointer-events:none}
.cd-ph .shot{position:relative}
.cd-ph .shot.frost::after{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='210'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='turbulence' baseFrequency='.035 .05' numOctaves='5' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .9 0 0 0 0 1 0 0 0 0 .96 -3.4 0 0 0 1.25'/%3E%3C/filter%3E%3Crect width='160' height='210' filter='url(%23f)'/%3E%3C/svg%3E") center/cover,radial-gradient(ellipse at 50% 44%,transparent 30%,rgba(190,255,228,.5) 74%,rgba(228,255,244,.85));-webkit-mask:radial-gradient(ellipse at 50% 42%,transparent 34%,#000 82%);mask:radial-gradient(ellipse at 50% 42%,transparent 34%,#000 82%);animation:ddFrost 1.6s ease-out .9s both}
@keyframes ddFrost{from{opacity:0}}
.cd-ph .shot.frost img{filter:saturate(.55) hue-rotate(18deg) brightness(.96)}
.cd-ph .shot.gilt::after{box-shadow:inset 0 0 0 3px #c9962a,inset 0 0 0 5px #fff1c4,inset 0 0 26px 4px rgba(214,160,46,.75)}
.cd-ph .shot.viola img,.cd-ph .shot.viola .cd-mono{filter:hue-rotate(230deg) saturate(2.6) contrast(1.25)}
.dd-b{display:flex;align-items:center;gap:8px;margin:10px 0 0;border:1.5px solid var(--acc);background:var(--acc-soft);color:var(--acc);border-radius:999px;padding:7px 14px;font:700 13px/1 var(--font-ui)}
.dd-bs{display:flex;flex-wrap:wrap;gap:0 8px}
#card.dd-iron{--fold:#39423e;--fold-2:#1f2623;--fold-ink:#dfe9e2;--acc:#1c6b45;--acc-soft:rgba(28,107,69,.1);--paper:#dfe2d8;--paper-2:#cdd2c5;--ink:#141b17;--ink-2:#3b4740;--ink-3:#66736a;background:linear-gradient(115deg,#4b5651,#242c28 30%,#3a4540 52%,#1b211e 78%,#39433e)}
#card.dd-iron .cd-seal{visibility:hidden}
.dd-lat{font-family:Latveriano,var(--type)!important;letter-spacing:.06em;color:#1c6b45}
.dd-lock{position:absolute;inset:0;z-index:30;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none}
.dd-lock .an{position:absolute;top:0;bottom:0;width:50.2%;background:linear-gradient(100deg,#2b3430,#46524c 34%,#262e2a 62%,#333e39);box-shadow:inset 0 0 0 2px #0d1210,inset 0 0 60px rgba(0,0,0,.55);transition:transform .9s cubic-bezier(.7,0,.3,1) .25s}
.dd-lock .an::before{content:"";position:absolute;inset:14px;border:2px solid #5d6b64;border-radius:4px;box-shadow:inset 0 0 0 5px #1b2320;background:radial-gradient(circle at 10px 10px,#7d8b84 0 4px,transparent 5px),radial-gradient(circle at calc(100% - 10px) 10px,#7d8b84 0 4px,transparent 5px),radial-gradient(circle at 10px calc(100% - 10px),#7d8b84 0 4px,transparent 5px),radial-gradient(circle at calc(100% - 10px) calc(100% - 10px),#7d8b84 0 4px,transparent 5px)}
.dd-lock .sx{left:0}.dd-lock .dx{right:0}.dd-lock.ok .sx{transform:translateX(-101%)}.dd-lock.ok .dx{transform:translateX(101%)}
.dd-lock .sg{position:absolute;left:50%;top:44%;width:min(58vw,250px);aspect-ratio:1;transform:translate(-50%,-50%) rotate(var(--sgr,0deg));cursor:grab;transition:opacity .3s,scale .3s;filter:drop-shadow(0 8px 18px rgba(0,0,0,.6))}
.dd-lock.ok .sg{opacity:0;scale:1.25}
.dd-lock p{position:absolute;left:0;right:0;top:calc(44% + min(29vw,125px) + 22px);margin:0;text-align:center;color:#c8d4cc;font:600 15px/1.35 var(--font-ui);padding:0 24px;transition:opacity .2s}.dd-lock.ok p{opacity:0}
.dd-lock .x{position:absolute;right:10px;top:8px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(0,0,0,.35);color:#dfe9e2;display:grid;place-items:center}
@media (prefers-reduced-motion:reduce){.card.opening .cd-stamp.ink,.card.opening.ddhit .cd-page,.cd-ph .shot.frost::after{animation:none}}
</style>`);
const DD_IRON = c => /von doom|haazareth/i.test(c.n) || /^DOOM:/.test(c.id);
const ddSeal = () => { // the seal of Latveria, drawn for this archive: a mountain under a crown of spikes, inside a toothed ring
  let t = ''; for (let i = 0; i < 24; i++) t += `<path d="M0-96l5 10-5 8-5-8z" transform="rotate(${i * 15})"/>`;
  return `<svg viewBox="-100 -100 200 200" aria-hidden="true"><defs><linearGradient id="ddsg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fb0a7"/><stop offset=".45" stop-color="#45534c"/><stop offset="1" stop-color="#7f9188"/></linearGradient></defs><g fill="url(#ddsg)">${t}<path fill-rule="evenodd" d="M0-80a80 80 0 1 0 .1 0zM0-66a66 66 0 1 1-.1 0z"/></g><circle r="64" fill="#141b18"/><g fill="none" stroke="#45b97c" stroke-width="5" stroke-linejoin="miter"><path d="M-46 34L-20-10-8 8 8-22 46 34z"/><path d="M-34-26l10-18 10 14 14-24 14 24 10-14 10 18"/></g><path d="M0 34v-18" stroke="#45b97c" stroke-width="5"/><circle cy="-88" r="5" fill="#45b97c"/></svg>`;
};
HOOK.card.push((v, el) => {
  el.classList.remove('dd-iron', 'ddhit'); if (DD.mut){ clearInterval(DD.mut.iv); DD.mut.io && DD.mut.io.disconnect(); DD.mut = null; }
  if (v.t !== 'card' || !ddBuild()) return;
  const c = CARDS.cards[v.ci], f = DD.fate.get(v.ci), shot = $('.cd-ph .shot', el), st = $('.cd-stamp', el), dd = $('.cd-facts .st dd', el), B = [];
  // Q03: stamps with a weight. Before the film everyone of them was still alive
  if (f && DD.to < 0.5){
    if (!/^decedut/i.test(c.s || '') || /doomsday/i.test(c.s)){ if (st){ st.className = 'cd-stamp live'; st.textContent = 'In vita'; } if (dd) dd.innerHTML = '<span class="sd live"></span>In vita<small>prima di Avengers: Doomsday</small>'; }
  } else if (f){
    const cls = /^Cattur/.test(f.st) ? 'capt' : /^Sacri/.test(f.st) ? 'sacr' : /^Rinat/.test(f.st) ? 'reb' : 'dead', seed = Math.floor(Math.random() * 900);
    if (st && (f.st || f.k === 'ash')){
      if (f.st) st.textContent = f.st; st.className = 'cd-stamp ink ' + cls;
      st.style.setProperty('--inkm', `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='70'%3E%3Cfilter id='m' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.09 .16' numOctaves='3' seed='${seed}'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5.5 4.1'/%3E%3C/filter%3E%3Crect width='220' height='70' filter='url(%23m)'/%3E%3C/svg%3E") 0 0/100% 100%`);
      st.style.marginLeft = (seed % 9 - 4) + 'px'; el.classList.add('ddhit');
      if (cls === 'reb') st.insertAdjacentHTML('beforebegin', `<span class="cd-stamp dead struck">${f.st === 'Rinata' ? 'Deceduta' : 'Deceduto'}</span>`);
    }
    if (shot){ if (cls === 'capt') shot.classList.add('frost'); if (cls === 'sacr') shot.classList.add('gilt'); }
  }
  // the doors to the special rooms
  const pr = ddTrophies().indexOf(v.ci); if (pr >= 0) B.push(`<button class="dd-b" data-dd="trofei" data-i="${pr}">Nella sala dei trofei</button>`);
  const fc = ddFaces(c); if (fc) B.push(`<button class="dd-b" data-dd="facce">Inclina: ${esc(fc.b.n)}</button>`);
  if (/tony stark/i.test(c.n + ' ' + (c.a || '')) || /^DOOM:victor/.test(c.id)) B.push('<button class="dd-b" data-dd="stark">Le facce di Stark</button>');
  if (B.length){ const at = $('.cd-route', el) || $('.cd-tl', el) || $('.cd-subj', el); if (at) at.insertAdjacentHTML('afterend', `<div class="dd-bs">${B.join('')}</div>`); }
  if (DD_IRON(c)) ddIron(c, el);
  // Q08: the report that lies, only from the line of Doomsday where Mobius is not Mobius
  const ln = cardCtx && byId.get(cardCtx.tid); if (ln && /haazareth/i.test(textParts(ln)[cardCtx.i] || '') && !/haazareth/i.test(c.n)) ddLie(el, shot);
});
$('#card').addEventListener('click', e => { const b = e.target.closest('[data-dd]'); if (!b) return; e.stopPropagation(); const k = b.dataset.dd; if (k === 'trofei') ddPlay('vetro', { i: +b.dataset.i }); else if (k === 'facce') ddPlay('lente', { ci: cardOpen }); else if (k === 'stark') ddPlay('stark'); });
/* Q05: an iron folder. Turn the seal to open it; the words come in Latverian and translate while you look at them */
const DD_OPENED = new Set();
function ddIron(c, el){
  el.classList.add('dd-iron');
  const read = () => { // word by word, from the top
    const W = []; for (const p of $$('.cd-nm,.cd-aka,.cd-txt,.cd-facts dd', el)){ const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), ns = []; while (tw.nextNode()) if (tw.currentNode.nodeValue.trim()) ns.push(tw.currentNode); for (const n of ns){ const fr = document.createDocumentFragment(); n.nodeValue.split(/(\s+)/).forEach(w => { if (!w.trim()){ fr.append(w); return; } const s = document.createElement('span'); s.className = 'dd-lat'; s.textContent = w; s.setAttribute('aria-label', w); fr.append(s); W.push(s); }); n.replaceWith(fr); } }
    const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting){ io.unobserve(e.target); const i = W.indexOf(e.target); setTimeout(() => e.target.classList.remove('dd-lat'), 500 + (i % 60) * 26 + Math.random() * 700); } }, { root: $('.cd-scroll', el) });
    W.forEach(w => io.observe(w));
  };
  if (reduced()) return; if (DD_OPENED.has(c.id)){ return; }
  if (DD.unlocked){ DD_OPENED.add(c.id); read(); return; }
  el.insertAdjacentHTML('beforeend', `<div class="dd-lock"><div class="an sx"></div><div class="an dx"></div><div class="sg" role="button" tabindex="0" aria-label="Gira il sigillo per aprire">${ddSeal()}</div><p>Gira il sigillo per aprire la cartella</p><button class="x" data-c="close" aria-label="Chiudi"><svg class="i"><use href="#i-close"/></svg></button></div>`);
  const L = $('.dd-lock', el), g = $('.sg', L); let a0 = null, r = 0;
  const ang = e => { const b = L.getBoundingClientRect(); return Math.atan2(e.clientY - (b.top + b.height * 0.44), e.clientX - (b.left + b.width / 2)); };
  const open = () => { if (L.classList.contains('ok')) return; L.classList.add('ok'); DD.unlocked = true; DD_OPENED.add(c.id); if (navigator.vibrate) navigator.vibrate([20, 50, 60]); read(); setTimeout(() => L.remove(), 1250); };
  for (const t of ['touchstart', 'touchend']) L.addEventListener(t, e => e.stopPropagation(), { passive: true });
  g.addEventListener('pointerdown', e => { a0 = ang(e); try { g.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); });
  g.addEventListener('pointermove', e => { if (a0 == null) return; const a = ang(e); let q = a - a0; q = Math.atan2(Math.sin(q), Math.cos(q)); a0 = a; r += q; g.style.setProperty('--sgr', (r * 57.3).toFixed(1) + 'deg'); if (Math.abs(r) > 2.4){ a0 = null; open(); } });
  const up = () => { if (a0 == null) return; a0 = null; if (Math.abs(r) < 0.06){ g.animate([{ rotate: '0deg' }, { rotate: '14deg' }, { rotate: '0deg' }], { duration: 420, easing: 'ease-out' }); } };
  g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); } });
}
const DD_LIES = [["esperto di varianti di Loki", "che non ha mai incontrato un Loki"], ["riesce a tornare", "non è mai tornato"], ["aiuta Loki a salvare il Telaio Temporale", "guarda il Telaio Temporale esplodere"], ["varianti a cui è stata cancellata la memoria", "volontari, e lo sa da sempre"], ["padre di due figli", "senza nessuno che lo aspetti"], ["vende moto d'acqua", "non ha mai visto il mare"], ["va a vedere da lontano la sua vita precedente", "cancella la sua vita precedente"]];
function ddLie(el, shot){
  const ps = $$('.cd-txt', el), nm = $('.cd-nm', el), real = nm ? nm.textContent : '', M = DD.mut = { n: 0 }; if (!ps.length) return;
  const todo = []; for (const [a, b] of DD_LIES) for (const p of ps) if (p.textContent.includes(a)) todo.push([p, a, b]);
  const swap = () => { const i = todo.findIndex(([p]) => !p._see); if (i < 0) return; const [p, a, b] = todo.splice(i, 1)[0]; const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); while (tw.nextNode()) if (tw.currentNode.nodeValue.includes(a)){ tw.currentNode.nodeValue = tw.currentNode.nodeValue.replace(a, b); M.n++; break; } };
  M.io = new IntersectionObserver(es => { for (const e of es) e.target._see = e.isIntersecting; }, { root: $('.cd-scroll', el), threshold: 0.02 }); ps.forEach(p => { p._see = true; M.io.observe(p); });
  const flick = n => { let k = 0; const f = () => { const on = k % 2 === 0 && k < n * 2; if (shot) shot.classList.toggle('viola', on); if (nm) nm.textContent = on ? 'Haazareth Amethyst' : real; if (++k <= n * 2) setTimeout(f, 60 + Math.random() * 90); }; f(); };
  M.iv = setInterval(() => { swap(); if (Math.random() < (M.n ? 0.22 : 0.08)) flick(2); }, 1500);
  for (const p of ps) p.addEventListener('click', () => { if (M.n) flick(5); });
}

/* ================= 9. the drawing engine of the special rooms: one program per scene, freed when the room closes ================= */
const DG_BASE = `precision highp float;uniform vec2 R;uniform float T;
#define S(a,b,x) smoothstep(a,b,x)
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 cov(vec2 u,float a){float r=R.x/R.y;u-=.5;if(r>a)u.y*=a/r;else u.x*=r/a;return u+.5;}
vec3 star(vec2 p){vec3 c=vec3(0);for(int i=0;i<2;i++){vec2 q=p*(26.+30.*float(i)),d=floor(q);float h=h1(d+float(i)*31.);vec2 o=vec2(h1(d+7.),h1(d+13.))-.5;c+=S(.07,.0,length(fract(q)-.5-o*.7))*step(.8,h)*(.25+.75*h1(d+3.))*mix(vec3(1,.85,.7),vec3(.75,.85,1),h1(d+5.));}return c;}
`;
const DG_PLANET = `uniform sampler2D D,N;
vec4 planet(vec2 p,vec3 C,float sp,float ti,float md,vec3 L,vec2 dir,float heat){
 vec2 q=(p-C.xy)/C.z;float d=length(q),px=2./(min(R.x,R.y)*C.z);vec3 at=md>.5?vec3(.35,1.,.85):vec3(.35,.65,1.);
 if(d>1.+px){float g=exp(-(d-1.)*9.)*(.35+.65*S(-.6,.8,dot(q/d,L.xy)));return vec4((at*.55+vec3(1.,.25,.1)*heat*S(.2,1.,dot(q/d,dir)))*g*S(1.6,1.,d),0.);}
 vec3 n=vec3(q,sqrt(max(0.,1.-d*d))),m=n;m.yz=ro(ti)*m.yz;m.xz=ro(sp)*m.xz;if(md>.5)m.x=-m.x;
 vec2 u=vec2(atan(m.x,m.z)/6.28318+.5,.5-asin(clamp(m.y,-1.,1.))/3.14159);vec3 k=texture2D(D,u).rgb,nt=texture2D(N,u).rgb;
 if(md>.5){float o=S(.02,.11,k.b-k.r);k=mix(dot(k,vec3(.4,.5,.1))*vec3(1.5,1.02,.55),vec3(.03,.3,.28)+k*.7,o);}
 float cl=S(.46,.78,f3(m*2.4+vec3(T*.012,0,0)+f3(m*4.)*1.1)),lit=S(-.12,.45,dot(n,L));
 vec3 c=k*lit*1.75+pow(max(0.,dot(reflect(-L,n),vec3(0,0,1))),30.)*S(.02,.1,k.b-k.r)*.35;c=mix(c,vec3(.95)*(lit+.03),cl*.78);c+=nt*vec3(1.5,1.15,.7)*(1.-lit)*(1.-cl);
 float f=length(n.xy)*dot(n.xy/(length(n.xy)+.001),dir),z=S(.3,1.,f)*heat;if(z>.01){float r=1.-abs(2.*f3(m*5.+T*.03)-1.);c=mix(c,c*.35,z);c+=pow(r,9.)*z*vec3(5.,1.6,.4)+z*z*vec3(1.1,.28,.08)*(.6+.4*sin(T*5.));}
 c+=at*pow(1.-n.z,3.)*(.15+lit*.9);return vec4(c,S(1.+px,1.-px,d));}
`;
const DG_FS = {
  inc: DG_PLANET + `uniform vec3 A,B;uniform float sA,sB,X,F;
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y),ab=B.xy-A.xy;float dl=length(ab),gp=dl-A.z-B.z;vec2 dir=ab/dl,sd=vec2(-dir.y,dir.x),mid=A.xy+dir*(A.z+gp*.5);
 float md=length(p-mid),nb=fb(p*1.5+vec2(T*.02,0)+fb(p*2.6-T*.015)*.9);vec3 c=star(p+.5)*(1.-.55*X);
 c+=vec3(.95,.13,.06)*X*(.12+nb*nb*1.6)*exp(-md*.95)+vec3(1.,.42,.2)*X*X*exp(-md*3.6)*.8;
 vec4 b=planet(p,B,sB,-.25,1.,normalize(vec3(-.55,.5,.55)),-dir,X*X);c=mix(c,b.rgb,b.a)+b.rgb*(1.-b.a);
 vec4 a=planet(p,A,sA,.35,0.,normalize(vec3(.5,.75,.5)),dir,X*X);c=mix(c,a.rgb,a.a)+a.rgb*(1.-a.a);
 float s=dot(p-A.xy,dir),l=dot(p-A.xy,sd),w0=gp+.16;for(int i=0;i<5;i++){float fi=float(i),k=floor(T*(7.+fi))+fi*17.;if(h1(vec2(k,fi))>.12+X*.75)continue;float of=(h1(vec2(k,3.))-.5)*.75,cu=of*of*.55,u=(s-A.z+cu)/(w0);if(u<-.05||u>1.05)continue;
  float e=sin(3.14159*clamp(u,0.,1.)),y=of+((ns(vec2(s*22.,k))-.5)*.16+(ns(vec2(s*70.,k))-.5)*.05)*e,g=abs(l-y);c+=mix(vec3(1.,.55,.4),vec3(.5,1.,.75),step(.5,h1(vec2(k,9.))))*(.0016/(g+.0012)+.012/(g+.05))*X*(.5+.5*e);}
 for(int i=0;i<3;i++){float fi=float(i);vec2 q=ro(fi*1.3+T*.015)*(p-mid)*(9.+7.*fi)+vec2(T*.12*(1.+fi),T*.05),id=floor(q),g=fract(q)-.5;float h=h1(id+fi*7.);if(h<.74)continue;g=ro(T*(h-.86)*9.+h*40.)*(g-(vec2(h1(id+2.),h1(id+4.))-.5)*.5);
  float sz=.05+.13*h1(id+9.),k=S(.02,.0,max(abs(g.x)-sz,abs(g.y)-sz*.62))*S(.75,.25,md)*X;c=mix(c,mix(vec3(.05,.025,.02),vec3(.95,.34,.16),S(-.6,.7,g.x/sz))*(.35+.65*h1(id+5.)),k);}
 c=1.-exp(-c*1.5);c=mix(c,vec3(1.,.96,.9),F);gl_FragColor=vec4(c,1);}`,
  solo: DG_PLANET + `uniform vec3 A;uniform float sA,ti,md,X,Z,Gr;uniform vec2 V;
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);vec3 c=star(p+.5)*Z;float d=length(p-A.xy);c+=vec3(.8,.1,.05)*X*exp(-d/(A.z+.2+Gr)*1.3)*.5;
 if(d<A.z*1.6){vec4 a=planet(p,A,sA,ti,md,normalize(vec3(-.4,.35,.75)),V,X);c=mix(c,a.rgb,a.a)+a.rgb*(1.-a.a);}gl_FragColor=vec4(1.-exp(-c*1.5),1);}`,
  scheg: `uniform sampler2D I;uniform float Ia,Q,K,Cr;uniform vec2 H;varying vec2 v;varying float e,z;varying vec3 nn;
void main(){vec2 u=v;vec3 c=texture2D(I,cov(u,Ia)).rgb;float ds=distance(vec2(v.x,v.y*Q),vec2(H.x,H.y*Q)),rc=S(Cr,Cr-.08,ds),ed=S(.06,.0,e);c+=vec3(.75,1.,.88)*ed*rc*(.75+.5*K);c+=vec3(.5,.9,.7)*pow(max(0.,nn.x*.6+nn.y*.5),4.)*.5*S(0.,.3,K);c*=1.-.35*S(0.,1.5,abs(z));gl_FragColor=vec4(c,1);}`,
  vet: `uniform sampler2D I,K;uniform float Ia,Br;
vec3 im(vec2 u){return texture2D(I,clamp(cov(u,Ia),0.,1.)).rgb;}
void main(){vec2 s=gl_FragCoord.xy/R;s.y=1.-s.y;float as=R.y/R.x,m=texture2D(K,s).a;vec3 b=vec3(0);for(int i=0;i<16;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*.013;b+=im(s+vec2(cos(a),sin(a)/as)*r);}b/=16.;
 vec2 of=vec2(0);float sp=0.,dr=0.;for(int i=0;i<2;i++){float z=18.+22.*float(i);vec2 q=vec2(s.x,s.y*as)*z,id=floor(q),f=fract(q)-.5;float h=h1(id+float(i)*5.);f-=(vec2(h1(id+1.),h1(id+2.))-.5)*.5;float r=.1+.2*h,d=length(f);if(h>.55&&d<r){of=-f/z*1.8;dr=S(r,r*.7,d);sp=S(.07,.0,length(f+r*.4));}}
 float cl=S(.15,.75,m),gr=h1(gl_FragCoord.xy);vec3 fo=b*1.05+vec3(.2,.27,.24)*(.75+.25*fb(s*vec2(6.,6.*as)))+(gr-.5)*.025,c=mix(fo,im(s),cl);c=mix(c,im(s+of)*1.25+.05,dr*(1.-cl)*.9);c+=sp*(1.-cl)*.6;float ed=S(.1,.4,m)*S(.85,.45,m);c+=ed*.07;
 float gl=S(.06,.0,abs(s.x*1.1-s.y*.35-.28))*.06+S(.02,.0,abs(s.x*1.1-s.y*.35-.4))*.05;gl_FragColor=vec4(c*Br+gl,1);}`,
  lent: `uniform sampler2D I,J;uniform float X;varying vec2 v;
void main(){float st=fract(v.x*46.),t=X*.5+.5,m=S(st-.16,st+.16,mix(-.2,1.2,S(.3,.7,t)));vec2 o=vec2((st-.5)*.006*(1.-abs(X)),0.);vec3 c=mix(texture2D(I,v+o).rgb,texture2D(J,v-o).rgb,m);float w=(v.x*1.3+v.y*.7+X*1.1);vec3 h=.5+.5*cos(6.28*(w*1.5+vec3(0,.33,.67)));float sh=S(.22,.0,abs(fract(w*.5+.5)-.5));c+=h*sh*(.1+.22*m)*(.6+.4*S(.2,.5,abs(st-.5)));c*=.94+.06*S(.5,.1,abs(st-.5));vec2 e=min(v,1.-v);c*=S(.0,.012,min(e.x,e.y*1.5))*.5+.5;gl_FragColor=vec4(c,1);}`,
  lisc: `uniform sampler2D I;uniform vec3 Co;varying vec2 v;varying vec3 n,w;varying float e;
void main(){vec3 c=texture2D(I,v).rgb*1.12;float k=dot(normalize(n),normalize(w));if(k<0.)c=c.bgr*.85+vec3(.02,.06,.055);c*=.42+.62*abs(k);c+=Co*S(.016,.0,e)*.9;gl_FragColor=vec4(c,1);}`,
  cielo: `uniform sampler2D D,N;uniform vec3 Ri,Up,Fw,C;uniform float Fo;
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.*Fo;vec3 d=normalize(Fw+p.x*Ri+p.y*Up);float y=d.z,cl=fb(d.xy/(abs(y)+.22)*1.3+vec2(T*.012,T*.005));
 vec3 c=mix(vec3(.9,.27,.11),vec3(.15,.012,.028),S(0.,.8,y));c+=vec3(.95,.3,.12)*cl*cl*cl*1.5*S(0.,.12,y);c+=vec3(1.,.5,.25)*exp(-max(0.,y)*13.)*.35;vec3 sk=c;
 float b=dot(d,C),q=dot(C,C)-1.,e=b*b-q,ca=b/length(C),cr=sqrt(q)/length(C);c+=vec3(1.,.42,.22)*exp(-max(0.,cr-ca)*9.)*.3*step(0.,b);
 if(b>0.&&e>0.){vec3 n=normalize(d*(b-sqrt(e))-C),V=-d,f=-normalize(C),L=normalize(f*.5+normalize(vec3(-C.y,C.x,.001))*.62+vec3(0,0,.55)),m=n;m.xy=ro(T*.012+2.5)*m.xy;m.x=-m.x;
  vec2 u=vec2(atan(m.x,m.y)/6.28318+.5,.5-asin(clamp(m.z,-1.,1.))/3.14159);vec3 k=texture2D(D,u).rgb,nt=texture2D(N,u).rgb;float o=S(.02,.11,k.b-k.r);k=mix(dot(k,vec3(.4,.5,.1))*vec3(1.5,1.02,.55),vec3(.03,.3,.28)+k*.7,o);
  float w=S(.46,.78,f3(m*2.4+vec3(T*.012,0,0)+f3(m*4.)*1.1)),li=S(-.12,.45,dot(n,L));vec3 g=k*li*1.7;g=mix(g,vec3(.95)*(li+.03),w*.5);g+=nt*vec3(1.5,1.15,.7)*(1.-li)*(1.-w);
  float z=S(.5,1.,dot(n,f)),r=1.-abs(2.*f3(m*7.+T*.02)-1.);g=mix(g,g*.7,z*.6);g+=pow(r,17.)*z*vec3(2.6,.8,.2);g+=vec3(.35,1.,.85)*pow(1.-max(0.,dot(n,V)),3.)*(.12+li*.6);
  g=1.-exp(-g*1.5);c=mix(c,mix(g,sk,.1+.62*S(.42,-.02,y)),S(0.,.035,e));}
 float az=atan(d.x,d.y),H=0.;for(int i=0;i<3;i++){float fi=float(i),K=34.+fi*27.,id=floor(az*K+fi*3.);H=max(H,.006+(.02+.05*pow(h1(vec2(id,fi+2.)),4.))*(.45+.55*S(.2,.75,ns(vec2(az*2.2+fi*9.,3.)))));}
 vec2 wq=vec2(az*420.,y*420.);float wi=step(.86,h1(floor(wq)))*step(.25,fract(wq.x))*step(.35,fract(wq.y))*step(.002,y);vec3 gr=mix(vec3(.05,.012,.012),vec3(.2,.045,.025),exp(y*7.)*S(0.,-.02,y))+vec3(1.,.6,.3)*wi*.5;
 c=mix(gr,c,S(H-.0015,H+.0015,y));gl_FragColor=vec4(c,1);}`,
  bw: `uniform vec4 U[136];uniform sampler2D V;uniform vec3 M0,M1,M2;uniform float Se,Zo,Fl;uniform vec2 O;
vec3 bio(float b,vec3 q,vec3 k,float r,out float em){em=0.;float a=f3(q*7.+r*9.),g=n3(q*38.);vec2 u=vec2(atan(q.x,q.z)*18.,q.y*22.);
 if(b<.5){vec3 c=mix(vec3(.05,.16,.34),mix(vec3(.16,.36,.14),vec3(.45,.38,.22),S(.5,.65,a)),S(.4,.44,a));em=step(.83,n3(q*70.))*S(.45,.5,a)*.9;return c;}
 if(b<1.5){float p=S(.5,.56,n3(q*26.)*a*2.);return mix(mix(vec3(.82,.9,1.),vec3(.55,.68,.85),a),vec3(.05,.16,.14),p);}
 if(b<2.5){vec2 f=fract(u*1.6)-.5;float t=S(.30,.22,length(f)-.18*(a-.5)*3.);return mix(k*1.15,mix(k,vec3(1),.72),t*.75);}
 if(b<3.5){vec2 f=fract(u*1.1)-.5;float l=length(f),t=S(.34,.30,l);float h=h1(floor(u*.55));vec3 c=h<.3?vec3(.8,.1,.08):h<.55?vec3(.95,.72,.1):h<.78?vec3(.08,.35,.75):vec3(.1,.55,.25);return c*(.8+t*.25+S(.34,.2,length(f+.06))*.12-S(.4,.34,l)*(1.-t)*.35);}
 if(b<4.5){float s=S(.82,.9,ns(vec2(u.x*7.,u.y*.9+T*3.)));return vec3(S(.35,.7,a)*.5+s*.35);}
 if(b<5.5){vec2 w=u*2.2,f=abs(fract(w)-.5);float st=S(.44,.5,max(f.x,f.y)),h=h1(floor(w)+floor(T*.3+h1(floor(w))*9.));em=st*.55+step(.8,h)*.5;return mix(vec3(.03,.04,.09),k*.45,a)+st*k*.8;}
 if(b<6.5){float d=sin(q.y*70.+a*16.)*.5+.5;return mix(vec3(.28,.12,.34),vec3(.75,.38,.5),a*.7+d*.3);}
 if(b<7.5){vec2 f=abs(fract(u*1.5)-.5);em=S(.4,.48,max(f.x,f.y))*.4;return mix(vec3(.35,.18,.04),vec3(.95,.55,.12),a);}
 if(b<8.5){float s=S(.06,.0,abs(fract(length(u*.35)-T*.1)-.5));em=s*.6;return mix(vec3(.03,.3,.3),vec3(.85,.62,.35),S(.5,.55,a));}
 if(b<9.5){float z=pow(1.-abs(2.*f3(q*9.+T*.02)-1.),8.);em=z*1.2;return mix(vec3(.1,.03,.03),vec3(.35,.07,.04),a)+z*vec3(1.6,.45,.1);}
 if(b<10.5)return mix(vec3(.04,.17,.05),vec3(.3,.5,.12),S(.35,.65,a+g*.15));
 vec2 w=floor(u*1.5);float h=h1(w);em=step(.9,h)*.4;return mix(k*.45,k*1.25,floor(h*4.)/3.);}
vec4 sph(vec3 q,out float id,out float e,out vec4 v){vec3 w=q+(vec3(n3(q*5.),n3(q*5.+9.),n3(q*5.+21.))-.5)*.11+(vec3(n3(q*24.),n3(q*24.+5.),n3(q*24.+8.))-.5)*.018;float a=-9.,b=-9.;id=0.;for(int i=0;i<136;i++){float d=dot(w,U[i].xyz)+U[i].w;if(d>a){b=a;a=d;id=float(i);}else if(d>b)b=d;}e=a-b;v=texture2D(V,vec2((id+.5)/136.,.5));return v;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);float id,e,em;vec4 v;
 if(Fl>.5){vec2 u=gl_FragCoord.xy/R;float lo=(u.x-.5)*6.28318,la=(u.y-.5)*3.14159;vec3 q=vec3(sin(lo)*cos(la),sin(la),cos(lo)*cos(la));sph(q,id,e,v);vec3 c=bio(floor(v.a*15.+.5),q,v.rgb,h1(vec2(id,3.)),em);c=c*1.05+em*vec3(1.,.8,.5);c=mix(c,vec3(1.,.8,.4),S(.016,.004,e));gl_FragColor=vec4(pow(1.-exp(-c*1.5),vec3(1.)),1);return;}
 p=(p-O)/Zo;float d=length(p);vec3 c=star(p*Zo*.8+.5)*.8+vec3(.5,.3,.08)*exp(-max(0.,d-1.)*2.6)*.35;float px=2.5/(min(R.x,R.y)*Zo);
 if(d<1.+px){vec3 n=vec3(p,sqrt(max(0.,1.-d*d))),q=vec3(dot(M0,n),dot(M1,n),dot(M2,n));sph(q,id,e,v);vec3 L=normalize(vec3(-.55,.6,.65)),Lq=vec3(dot(M0,L),dot(M1,L),dot(M2,L));
  vec3 k=bio(floor(v.a*15.+.5),q,v.rgb,h1(vec2(id,3.)),em);float bu=(f3(q*9.)-f3((q+Lq*.03)*9.))*2.6,li=S(-.15,.75,dot(n,L)+bu*.5);
  vec3 s=k*(li*1.5+.04)+em*vec3(1.,.8,.5)*(1.2-li*.8);float fo=n3(q*16.+vec3(0,T*.25,0)),wa=S(.024,.0,e-fo*.01);s=mix(s,vec3(.16,.12,.09)*(.3+li),wa*.8);s+=vec3(1.,.72,.3)*(S(.011,.0,e)*(.5+.9*fo)+wa*.18)*(.45+.55*li);
  if(Se>=0.){if(abs(id-Se)<.5)s+=vec3(1.,.8,.4)*(.16+.1*sin(T*4.))+S(.03,.0,e)*vec3(1.2,.9,.4);else s*=.5;}
  s+=vec3(1.,.75,.4)*pow(1.-n.z,3.)*.5*(.2+li);c=mix(c,s,S(1.+px,1.-px,d));}
 else c+=vec3(1.,.75,.4)*exp(-(d-1.)*16.)*.4;
 gl_FragColor=vec4(1.-exp(-c*1.5),1);}`,
};
const DG_VS = {
  // a strip of the map as a sheet: s along the line from here to there, folded by X around its middle; the camera is Cp, Cr, Cu, Cf
  lisc: `attribute vec2 aP;uniform vec2 R,Tm,Td,Tq;uniform vec3 Cp,Cr,Cu,Cf;uniform float X,T,Fc,Nr,Fr;varying vec2 v;varying vec3 n,w;varying float e;
void main(){float th=max(X*3.14159,.0004),m=.2,k=th/m,s=aP.x*1.22,q=aP.y*.6,x,y,g;if(abs(s)<m*.5){g=k*s;x=sin(g)/k;y=(1.-cos(g))/k;}else{float o=sign(s)*m*.5;g=k*o;x=sin(g)/k+cos(g)*(s-o);y=(1.-cos(g))/k+sin(g)*(s-o);}
 y+=sin(s*6.+q*3.+T*1.4)*.01*X*(1.-X)*4.;v=Tm+Td*s+Tq*q;e=min((1.-abs(aP.x))*1.22,(1.-abs(aP.y))*.6);vec3 P=vec3(x,y,q);n=vec3(-sin(g),cos(g),0.);w=Cp-P;vec3 r=P-Cp;float z=dot(r,Cf);gl_Position=vec4(dot(r,Cr)*Fc*2./R.x,dot(r,Cu)*Fc*2./R.y,((Fr+Nr)*z-2.*Fr*Nr)/(Fr-Nr),z);}`,
  q: `attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}`,
  scheg: `attribute vec2 aP,aC;attribute vec4 aR;attribute float aE;uniform float K,Q,Md;uniform vec2 H,Ti;varying vec2 v;varying float e,z;varying vec3 nn;
vec3 rt(vec3 p,vec3 a,float g){float c=cos(g),s=sin(g);return p*c+cross(a,p)*s+a*dot(a,p)*(1.-c);}
void main(){v=aP;e=aE;vec2 P=vec2(aP.x,aP.y*Q),C=vec2(aC.x,aC.y*Q),h=vec2(H.x,H.y*Q);float ds=distance(C,h),t=max(0.,K-ds*.55-aR.x*.2);vec3 a=normalize(aR.yzw*2.-1.+.01);float g=t*(1.2+aR.x*3.6);vec3 d=rt(vec3(P-C,0.),a,g);nn=rt(vec3(0,0,1),a,g);vec3 w=vec3(C,0.)+d;
 vec2 o=normalize(C-h+.0001);if(Md<.5){w.xy+=o*t*.2*(.3+aR.y);w.y+=t*t*1.05*(.6+aR.z*.8);w.x+=Ti.x*t*t;w.z+=(aR.w-.25)*t*1.1;}else{w.xy+=o*t*(1.+aR.y*1.6);w.z+=(aR.w-.5)*t*2.6;}
 z=w.z;float k=1./(1.+w.z*.55);vec2 m=vec2(.5,.5*Q);w.xy=m+(w.xy-m)*k;gl_Position=vec4(w.x*2.-1.,1.-w.y/Q*2.,w.z<-1.6?2.:0.,1);}`,
  lent: `attribute vec2 p;uniform vec2 R,Ti;uniform float Sz;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);vec3 w=vec3(p.x,p.y*1.5,0.)*Sz;float a=Ti.x,b=Ti.y;w=vec3(w.x*cos(a),w.y,w.x*sin(a));w=vec3(w.x,w.y*cos(b)-w.z*sin(b),w.y*sin(b)+w.z*cos(b));float k=1./(1.+w.z*.28);float m=min(R.x,R.y);gl_Position=vec4(w.xy*k*2.*vec2(m/R.x,m/R.y)+vec2(0.,.06),0,1);}`,
};

const ddImgs = {}, ddLoad = n => ddImgs[n] || (ddImgs[n] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete ddImgs[n]; no(new Error('immagine ' + n)); }; i.src = n; }));
const ddMk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
class DdGl {
  constructor(cv){ this.cv = cv; const g = this.g = cv.getContext('webgl', { alpha: false, antialias: false, depth: true, powerPreference: 'high-performance' }); if (!g) throw new Error('3D non disponibile'); this.P = {}; this.X = {}; this.q = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.q); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); }
  prog(k){
    if (this.P[k]) return this.P[k]; const g = this.g, p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, 'precision highp float;' + (DG_VS[k] || DG_VS.q)], [g.FRAGMENT_SHADER, DG_BASE + DG_FS[k]]]){ const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(k + ': ' + g.getShaderInfoLog(h)); g.attachShader(p, h); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(k + ': ' + g.getProgramInfoLog(p));
    const u = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++){ const a = g.getActiveUniform(p, i), b = a.name.replace('[0]', ''); u[b] = [g.getUniformLocation(p, a.name), a.type]; }
    return this.P[k] = { p, u };
  }
  tex(k, src, o = {}){ const g = this.g; let t = this.X[k]; if (!t) t = this.X[k] = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); if (src.data && src.w) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, src.w, src.h, 0, g.RGBA, g.UNSIGNED_BYTE, src.data); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); const f = o.near ? g.NEAREST : g.LINEAR; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, o.rep ? g.REPEAT : g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); }
  async img(k, n, o){ if (!this.X[k]) this.tex(k, await ddLoad(n), o); }
  terra(){ return Promise.all([this.img('D', 'app/terra-v1.webp', { rep: 1 }), this.img('N', 'app/notte-v1.webp', { rep: 1 })]); }
  mesh(a, l){ const g = this.g, b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); const st = l.reduce((s, x) => s + x[1], 0); return { b, l, st: st * 4, n: a.length / st }; }
  draw(k, u, m, keep){
    const g = this.g, { p, u: L } = this.prog(k); g.viewport(0, 0, this.cv.width, this.cv.height); if (!keep){ g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); }
    g.useProgram(p); let n = 0; u = { R: [this.cv.width, this.cv.height], ...u };
    for (const i in L){ const [l, t] = L[i], v = u[i]; if (v == null) continue; if (t === g.SAMPLER_2D){ g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, this.X[v]); g.uniform1i(l, n++); } else if (t === g.FLOAT) g.uniform1f(l, v); else g['uniform' + (t === g.FLOAT_VEC2 ? 2 : t === g.FLOAT_VEC3 ? 3 : 4) + 'fv'](l, v); }
    for (let i = 0; i < 5; i++) g.disableVertexAttribArray(i);
    if (m){ g.bindBuffer(g.ARRAY_BUFFER, m.b); let o = 0; for (const [a, s] of m.l){ const l = g.getAttribLocation(p, a); if (l >= 0){ g.enableVertexAttribArray(l); g.vertexAttribPointer(l, s, g.FLOAT, false, m.st, o); } o += s * 4; } if (m.depth) g.enable(g.DEPTH_TEST); g.drawArrays(g.TRIANGLES, 0, m.n); if (m.depth) g.disable(g.DEPTH_TEST); }
    else { g.bindBuffer(g.ARRAY_BUFFER, this.q); const l = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
  }
  free(){ const x = this.g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
}
// splinters of glass around a point: each one is the part of the picture nearest to its centre
function ddShards(gl, hx, hy, Q, n = 140){
  const r = ddRnd(Math.floor(hx * 9999 + hy * 777) + 5), P = [], O = []; for (let i = 0; i < n; i++){ const a = r() * 6.283, d = Math.pow(r(), 1.5) * Math.hypot(1, Q); P.push([clamp(hx + Math.cos(a) * d, -0.05, 1.05), clamp(hy * Q + Math.sin(a) * d, -0.05 * Q, 1.05 * Q)]); }
  for (let i = 0; i < n; i++){
    let g = [[0, 0], [1, 0], [1, Q], [0, Q]]; const [ax, ay] = P[i];
    for (let j = 0; j < n && g.length; j++){ if (i === j) continue; const [bx, by] = P[j], nx = bx - ax, ny = by - ay, c = (bx * bx + by * by - ax * ax - ay * ay) / 2, h = []; for (let k = 0; k < g.length; k++){ const a = g[k], b = g[(k + 1) % g.length], da = a[0] * nx + a[1] * ny - c, db = b[0] * nx + b[1] * ny - c; if (da <= 0) h.push(a); if (da * db < 0){ const t = da / (da - db); h.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } g = h; }
    if (g.length < 3) continue; let x = 0, y = 0; for (const p of g){ x += p[0] / g.length; y += p[1] / g.length; }
    const R = [r(), r(), r(), r()]; for (let k = 0; k < g.length; k++){ const a = g[k], b = g[(k + 1) % g.length]; for (const [p, e] of [[[x, y], 1], [a, 0], [b, 0]]) O.push(p[0], p[1] / Q, x, y / Q, ...R, e); }
  }
  return gl.mesh(new Float32Array(O), [['aP', 2], ['aC', 2], ['aR', 4], ['aE', 1]]);
}
document.head.insertAdjacentHTML('beforeend', `<style>
.ddp{position:fixed;inset:0;z-index:96;background:#000;color:#f2f4ee;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}
.ddp>canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.ddp .h{position:absolute;z-index:5;inset:0 0 auto;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 34px 18px;background:linear-gradient(rgba(0,0,0,.75),transparent);pointer-events:none}
.ddp .h b{font:800 27px/1.05 var(--font-display);letter-spacing:.03em;text-transform:uppercase;padding-top:9px;text-shadow:0 1px 10px #000}
.ddp .h button{pointer-events:auto;flex:none;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.6);color:#fff;display:grid;place-items:center}
.ddp .f{position:absolute;z-index:5;inset:auto 0 0;padding:50px 16px calc(18px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,rgba(0,0,0,.8) 45%);display:grid;gap:12px;justify-items:center;pointer-events:none}
.ddp .f p{margin:0;font:600 16px/1.35 var(--font-ui);text-align:center;max-width:40ch;text-shadow:0 1px 8px #000;min-height:22px}
.ddp .ct{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;pointer-events:auto}.ddp .ct:empty{display:none}
.ddp .ct button{height:44px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.6);color:#fff;font:600 15px/1 var(--font-ui)}.ddp .ct button.on{background:#f2f4ee;color:#141b17}.ddp .ct button.q{width:46px;padding:0;font-size:22px}.ddp .ct span{min-width:112px;text-align:center;font:600 15px/1 var(--font-ui)}
</style>`);
/* ---- the room: canvas, fingers, frames; quality drops by itself on a slow phone ---- */
let DP = null;
async function ddPlay(id, arg){
  if (!CARDS){ await loadCards(); } if (!CARDS || !ddBuild()){ toast('L\'archivio non è ancora pronto: riprova tra un attimo'); return; }
  ddPlayEnd(); closeLayP(); const D = DD_ROOMS[id]; document.body.insertAdjacentHTML('beforeend', `<div class="ddp" role="dialog" aria-modal="true" aria-label="${esc(D.t)}"><div class="h"><b>${esc(D.t)}</b><button aria-label="Chiudi"><svg class="i"><use href="#i-close"/></svg></button></div><div class="f"><p aria-live="polite">Un attimo…</p><div class="ct"></div></div></div>`);
  const el = document.body.lastElementChild, S = DP = { D, el, arg: arg || {}, q: COARSE ? 0.85 : 1, pts: new Map(), ct: $('.ct', el), hint: t => { $('.f p', el).textContent = t; }, t: 0, dt: 0.016, dn: false, n: 0, ac: 0 };
  $('.h button', el).addEventListener('click', ddPlayEnd); $('.h button', el).focus({ preventScroll: true });
  S.c2 = ddMk(2, 2); S.c = S.c2.getContext('2d'); BB('stanza', id);
  try {
    if (!D.flat){ const g = ddMk(2, 2); el.insertBefore(g, el.firstChild); S.gl = new DdGl(g); } el.insertBefore(S.c2, $('.h', el)); ddFit(S); S.hint(D.h); await D.init(S); if (DP !== S) return; S.ok = true; S.last = performance.now(); S.raf = requestAnimationFrame(ddFrame);
  } catch (e){ console.error(e); if (DP === S) S.hint('Questa stanza qui non si apre: ' + String(e.message || e).slice(0, 120)); }
}
function ddFit(S){ const d = Math.min(devicePixelRatio || 1, 2); S.w = innerWidth; S.h = innerHeight; S.c2.width = Math.round(S.w * d); S.c2.height = Math.round(S.h * d); S.d = d; if (S.gl){ S.gl.cv.width = Math.round(S.w * d * S.q); S.gl.cv.height = Math.round(S.h * d * S.q); } }
function ddDraw(S, dt){ S.dt = dt; S.t += dt; S.c.setTransform(S.d, 0, 0, S.d, 0, 0); S.c.clearRect(0, 0, S.w, S.h); S.dn = S.pts.size > 0; S.D.frame(S, S.t, dt); }
function ddFrame(n){
  const S = DP; if (!S || !S.ok) return; S.raf = requestAnimationFrame(ddFrame); const real = (n - S.last) / 1000; S.last = n;
  if (++S.n > 6 && S.gl){ S.ac = S.ac * 0.92 + real * 0.08; if (S.n > 30 && S.ac > 0.027 && S.q > 0.4){ S.q *= 0.8; S.n = 8; S.ac = 0.016; ddFit(S); } }
  try { ddDraw(S, Math.min(0.05, Math.max(0.001, real))); } catch (e){ console.error(e); cancelAnimationFrame(S.raf); S.hint('La stanza si è fermata: chiudi e riapri'); }
}
function ddPlayEnd(){ const S = DP; if (!S) return; DP = null; cancelAnimationFrame(S.raf); if (S.ori) removeEventListener('deviceorientation', S.ori); if (S.gl) S.gl.free(); S.el.remove(); schedule(); }
addEventListener('resize', () => DP && ddFit(DP));
addEventListener('keydown', e => { if (DP && e.key === 'Escape'){ e.stopImmediatePropagation(); ddPlayEnd(); } }, true);
(() => {
  const ui = e => e.target.closest('button,input'), on = (t, f) => document.addEventListener(t, f, { capture: true, passive: false });
  on('pointerdown', e => { const S = DP; if (!S || !S.ok || !S.el.contains(e.target) || ui(e)) return; const p = { x: e.clientX, y: e.clientY, mv: 0 }; S.pts.set(e.pointerId, p); if (S.D.down) S.D.down(S, p); });
  on('pointermove', e => { const S = DP; if (!S || !S.pts.has(e.pointerId)) return; const a = S.pts.get(e.pointerId), n = S.pts.size; let pz = 1; if (n > 1){ const o = [...S.pts].find(([k]) => k !== e.pointerId)[1]; pz = Math.hypot(e.clientX - o.x, e.clientY - o.y) / Math.max(8, Math.hypot(a.x - o.x, a.y - o.y)); } const p = { x: e.clientX, y: e.clientY, dx: (e.clientX - a.x) / n, dy: (e.clientY - a.y) / n, pz, mv: a.mv + Math.hypot(e.clientX - a.x, e.clientY - a.y) }; S.pts.set(e.pointerId, p); if (S.D.move) S.D.move(S, p); });
  const up = e => { const S = DP; if (!S || !S.pts.has(e.pointerId)) return; const a = S.pts.get(e.pointerId); S.pts.delete(e.pointerId); if (S.pts.size) a.mv = 99; if (S.D.up) S.D.up(S, a); }; on('pointerup', up); on('pointercancel', up);
  on('touchmove', e => { if (DP && DP.el.contains(e.target)) e.preventDefault(); });
})();
const ddBtn = (t, f, cls, lab) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (cls) b.className = cls; if (lab) b.setAttribute('aria-label', lab); b.onclick = f; return b; };
const ddFont = (z, w = 800) => `${w} ${z}px "Big Shoulders Display","Arial Narrow",Impact,sans-serif`, ddUI = (z, w = 600) => `${w} ${z}px Barlow,"Helvetica Neue",Arial,sans-serif`;
const ddFitText = (c, s, w, z, f) => { c.font = f(z); while (c.measureText(s).width > w && z > 9) c.font = f(--z); return z; };
const ddWrap = (c, s, x, y, w, lh, mx = 9) => { let l = '', n = 0; for (const p of s.split(' ')){ if (c.measureText(l + p).width > w && l){ c.fillText(l.trim(), x, y); y += lh; l = ''; if (++n >= mx) return y; } l += p + ' '; } c.fillText(l.trim(), x, y); return y + lh; };
const ddPhoto = ci => { const f = doc.cardPhotos && doc.cardPhotos[CARDS.cards[ci].id]; return f ? ddLoad(srcFor(f)).catch(() => null) : Promise.resolve(null); };
const ddCover = (c, im, x, y, w, h, fy = 0.3) => { const r = Math.max(w / im.width, h / im.height), W = w / r, H = h / r; c.drawImage(im, (im.width - W) / 2, (im.height - H) * fy, W, H, x, y, w, h); };

/* ================= 10. the trophy room, the two faces, Battleworld, the faces of Stark ================= */
function ddTrophies(){ if (DD.tro && DD.troK === DD.key) return DD.tro; const L = []; CARDS.cards.forEach((c, ci) => { const a = (c.ap || []).find(x => x[0] === DD.pi); if (a && /prigionier|sala dei trofei/i.test(a[4] || '')) L.push(ci); }); DD.troK = DD.key; return DD.tro = L; }
function ddFaces(c){
  const K = { '828:susan-storm': 1, '616:thor': 2, '616:steve-rogers': 1, 'DOOM:victor-von-doom': 2, '616:loki-2012': 2 }; if (!K[c.id]) return null;
  const a = (c.ap || []).find(x => x[0] === DD.pi); if (!a) return null; const it = byId.get(a[1]), tx = it ? (textParts(it)[a[2]] || '') : '', seg = tx.split('/').map(s => s.trim()).filter(Boolean); if (seg.length < 2) return null;
  const bw = /battleworld/i.test(c.s || ''), nm = seg[0].replace(/\s*\(.*?\)/g, '');
  return { b: { n: seg[seg.length - 1], a: nm, u: bw ? 'Battleworld' : stampSub(c), s: bw ? 'Su Battleworld' : c.s.replace(/\s*\(.*$/, ''), x: a[4] || '', k: K[c.id] }, a: { n: c.n, a: c.a || '', u: stampSub(c), s: 'In vita', x: 'Com\'era prima di Avengers: Doomsday.', k: 0 } };
}
function ddSheet(o, im){ // one face of the dossier
  const W = 720, H = 1080, v = ddMk(W, H), c = v.getContext('2d'), P = [['#e9e0c9', '#2d271d', '#776b55', '#9b4a1e', '#c3b697'], ['#0d110f', '#e9efe6', '#8fa196', '#48c586', '#2b3a33'], ['#fbf7ea', '#3a2c0c', '#8e7434', '#b98714', '#dcc88f']][o.k], R = ddRnd(o.k + 3);
  c.fillStyle = P[0]; c.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++){ c.fillStyle = R() > 0.5 ? `rgba(255,255,255,${R() * 0.06})` : `rgba(0,0,0,${R() * 0.06})`; c.fillRect(R() * W, R() * H, 1 + R() * 3, 1 + R() * 2); }
  if (o.k){ const g = c.createRadialGradient(W / 2, 360, 20, W / 2, 360, 660); g.addColorStop(0, o.k === 1 ? '#1f6b4599' : '#fffdf4'); g.addColorStop(1, o.k === 1 ? '#0000' : '#e2ca86'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  c.strokeStyle = P[3]; c.lineWidth = 5; c.strokeRect(26, 26, W - 52, H - 52); c.lineWidth = 1.5; c.strokeRect(38, 38, W - 76, H - 76); c.textBaseline = 'alphabetic'; c.fillStyle = P[2]; c.font = ddUI(25); c.textAlign = 'left'; c.fillText(o.k ? 'Dopo Doomsday' : 'T.V.A. · Archivio', 66, 92); c.textAlign = 'right'; c.fillText(o.u, W - 66, 92);
  const x = 200, y = 124, w = 320, h = 410; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (im){ if (o.k) c.filter = o.k === 1 ? 'grayscale(1) contrast(1.5) brightness(.75)' : 'sepia(1) saturate(1.6) brightness(1.15)'; ddCover(c, im, x, y, w, h); c.filter = 'none'; if (o.k){ c.globalCompositeOperation = o.k === 1 ? 'multiply' : 'soft-light'; c.fillStyle = o.k === 1 ? '#5fe0a0' : '#ffd25e'; c.fillRect(x, y, w, h); } }
  else { c.fillStyle = P[4]; c.fillRect(x, y, w, h); c.fillStyle = P[3]; c.globalAlpha = 0.5; c.beginPath(); c.arc(x + w / 2, y + h * 0.36, 74, 0, 6.29); c.fill(); c.beginPath(); c.ellipse(x + w / 2, y + h * 0.95, 140, 150, 0, 0, 6.29); c.fill(); c.globalAlpha = 1; }
  c.restore(); c.strokeStyle = P[3]; c.lineWidth = 4; c.strokeRect(x, y, w, h);
  c.textAlign = 'center'; c.fillStyle = P[1]; ddFitText(c, o.n.toUpperCase(), W - 130, 92, z => ddFont(z)); c.fillText(o.n.toUpperCase(), W / 2, 634); c.fillStyle = P[2]; ddFitText(c, o.a, W - 130, 34, z => ddUI(z, 500)); c.fillText(o.a, W / 2, 686); c.fillStyle = P[4]; c.fillRect(66, 722, W - 132, 3);
  c.textAlign = 'left'; c.fillStyle = P[2]; c.font = ddUI(26); c.fillText('Stato', 66, 782); c.fillText('Nota', 66, 842); c.fillStyle = P[1]; c.font = ddUI(32); c.fillText(o.s, 190, 782); c.font = ddUI(31, 500); ddWrap(c, o.x, 190, 842, W - 260, 41, 5); return v;
}
function ddTeca(ci, k, im){
  const W = 520, H = 1126, v = ddMk(W, H), c = v.getContext('2d'), r = ddRnd(k * 97 + 11), gl = (x, y, q, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); c.globalAlpha = 1; };
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#04100b'); g.addColorStop(0.42, '#14684a'); g.addColorStop(0.8, '#03100a'); c.fillStyle = g; c.fillRect(0, 0, W, H); gl(W / 2, H * 0.1, W * 0.75, 'rgba(234,255,242,.8)', 0.7);
  if (im){
    const y = H * 0.12, h = H * 0.6, t = ddMk(W, h), q = t.getContext('2d'); ddCover(q, im, W * 0.06, 0, W * 0.88, h, 0.15); q.globalCompositeOperation = 'color'; q.globalAlpha = 0.45; q.fillStyle = '#2f9a6c'; q.fillRect(0, 0, W, h); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in';
    const m = q.createRadialGradient(W / 2, h * 0.45, W * 0.16, W / 2, h * 0.5, W * 0.72); m.addColorStop(0, '#000'); m.addColorStop(0.62, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = m; q.fillRect(0, 0, W, h); c.drawImage(t, 0, y);
  } else { gl(W / 2, H * 0.36, W * 0.7, 'rgba(125,255,192,.9)', 0.6); c.fillStyle = '#020a06'; c.beginPath(); c.ellipse(W / 2, H * 0.24, 46, 60, 0, 0, 6.29); c.fill(); c.beginPath(); c.moveTo(W / 2 - 118, H * 0.735); c.quadraticCurveTo(W / 2 - 138, H * 0.33, W / 2 - 26, H * 0.3); c.lineTo(W / 2 + 26, H * 0.3); c.quadraticCurveTo(W / 2 + 138, H * 0.33, W / 2 + 118, H * 0.735); c.fill(); }
  for (let i = 0; i < 44; i++){ c.fillStyle = `rgba(200,255,225,${r() * 0.45})`; c.beginPath(); c.arc(r() * W, r() * H * 0.74, r() * 3.5, 0, 6.29); c.fill(); }
  c.fillStyle = '#050c09'; c.fillRect(0, H * 0.735, W, H * 0.265); c.fillStyle = '#0f2219'; c.fillRect(0, H * 0.735, W, 5); c.fillStyle = '#d9b25a'; c.beginPath(); c.roundRect(W * 0.1, H * 0.703, W * 0.8, H * 0.062, 5); c.fill();
  const C = CARDS.cards[ci], n = C.n.replace(/\s*".*?"\s*/, ' '); c.fillStyle = '#241a05'; c.textAlign = 'center'; c.textBaseline = 'middle'; ddFitText(c, n.toUpperCase(), W * 0.72, 48, z => ddFont(z)); c.fillText(n.toUpperCase(), W / 2, H * 0.736); return v;
}
const ddM3 = (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return o; }, ddRX = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)], ddRY = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
// the regions of Battleworld: one for each universe of the map, as big as its titles. [universe, name, climate, direction on the sphere, weight]
const DD_BW = [["616","Terra-616",0,-0.287,0.259,0.922,0.1905],["41578","X-Men Fox",1,0.418,-0.368,0.83,0.0441],["12041","Avengers Assemble",2,0.094,-0.852,0.515,0.0355],["13122","LEGO",3,-0.364,-0.912,-0.191,0.0339],["VUOTO","Il Vuoto",6,0.763,-0.563,0.317,0.0292],["92131","X-Men '97",2,0.989,0.091,0.116,0.0262],["14123","Big Hero 6",2,0.472,-0.415,-0.778,0.0202],["400005","Hulk TV 1977",10,0.618,0.665,0.42,0.0193],["688","Sony",5,0.148,-0.069,-0.987,0.0229],["1048","Insomniac",5,0.592,0.735,-0.332,0.0211],["26320","Blade 1998–2004",9,-0.852,0.521,0.054,0.0151],["8107","Marvel Action Universe",2,-0.211,-0.728,-0.653,0.0146],["96283","Raimi",5,-0.329,0.002,-0.944,0.0184],["∞","Universi senza numero",5,0.131,-0.901,-0.414,0.0114],["10005","Deadpool",1,0.014,0.849,-0.528,0.0153],["101001","Marvel Anime",2,-0.868,-0.007,-0.497,0.014],["120703","Webb",5,0.799,0.288,0.528,0.0091],["2012","Ramo del 2012",9,-0.406,0.42,-0.812,0.0151],["534834","Marvel Action Hour",2,0.719,-0.67,-0.186,0.0071],["8096","Universo animato Marvel",2,0.878,0.437,-0.193,0.0117],["TVA","TVA",7,0.079,-0.997,0.014,0.0076],["121698","FF 2005",6,-0.748,0.372,-0.55,0.0122],["730911","Spider-Man 1977",10,-0.297,0.921,-0.253,0.012],["TRN999","Videogiochi MCU",11,-0.879,-0.476,0.011,0.0063],["11052","X-Men: Evolution",2,-0.537,-0.495,-0.683,0.0064],["67","Spider-Man 1967",2,-0.35,0.732,-0.584,0.0104],["828","Terra-828",8,-0.336,-0.675,0.657,-0.0022],["121347","Ghost Rider",9,-0.275,-0.924,0.265,-0.0039],["1226","Hulu animazione",2,-0.728,-0.3,0.616,-0.0034],["1610","Miles",2,0.931,-0.359,-0.07,-0.0014],["17628","Spider-Man 2017",2,0.249,0.934,-0.256,0.0047],["2014","Ramo del 2014",5,0.658,0.051,0.752,-0.0033],["20824","Spider-Man Neversoft",11,0.505,0.362,0.784,-0.0054],["2149","Zombie",2,0.344,0.632,0.694,0.0002],["26496","Spectacular Spider-Man",2,0.178,0.351,-0.919,0.0061],["701306","Daredevil 2003",9,-0.877,0.286,0.385,-0.0014],["704509","Mutant X",0,-0.631,-0.161,-0.759,0.0044],["?","Universi non identificati",2,-0.831,-0.433,0.349,-0.0015],["14512","Terra-14512",2,-0.679,-0.683,0.271,-0.0075],["17741","Future Avengers",2,0.767,-0.234,-0.597,-0.0022],["1868","Ramo del 1868",10,0.407,-0.904,-0.132,-0.0081],["19022","Ultimate Alliance",11,0.349,0.9,0.263,-0.0025],["30312","X-Men Sega",11,0.944,0.103,-0.315,-0.0031],["3488","Ultimate Avengers",5,0.108,-0.626,-0.772,-0.0014],["400083","Hulk 2003",10,-0.095,0.261,-0.961,0.0024],["45561","Ultimate Spider-Man (videogiochi)",11,-0.864,-0.003,0.504,-0.0061],["58732","Punisher 2004",10,0.543,0.336,-0.77,0.0006],["600043","Captain America 1979",9,0.861,-0.366,-0.353,-0.0041],["65","Terra-65",2,0.069,0.931,0.358,-0.0035],["7964","X-Men Legends",11,-0.728,0.567,0.385,-0.0034],["82111","Captain Carter",2,0.72,0.431,-0.544,-0.0014],["8311","Terra-8311",6,-0.713,-0.659,-0.239,-0.0036],["90214","Noir",4,-0.017,0.99,-0.137,0.0005],["91119","Super Hero Squad",11,-0.632,0.142,-0.762,0.0009],["928","Terra-928",2,0.435,0.9,-0.021,-0.0001],["LOGAN","Universo di Logan",5,0.172,0.983,0.068,-0.0012],["TRN607","Heroes United",1,0.488,0.583,-0.65,0.0015],["WI","Ultron vincitore",6,-0.609,-0.582,0.539,-0.0089],["10022","Planet Hulk",10,-0.315,0.835,0.45,-0.0083],["103173","Dogpool",9,-0.061,-0.472,-0.88,-0.0052],["1032","Terra-1032",2,0.843,0.241,-0.482,-0.0062],["10330","Deadpool Corps",5,-0.264,-0.472,0.841,-0.0149],["10955","Shattered Dimensions",11,0.333,0.49,-0.805,-0.0027],["1127","Terra-1127",6,-0.519,0.745,0.419,-0.0086],["11542","Deadpool Corps",10,0.716,0.698,-0.014,-0.0065],["13526","FF animati 2006",2,0.67,-0.073,-0.739,-0.0063],["13625","Deadpool (videogioco)",11,-0.869,0.425,-0.255,-0.0055],["138","Terra-138",2,-0.558,0.747,-0.362,-0.0046],["1438","Terra-1438",1,0.948,-0.256,0.191,-0.0078],["15866","Fant4stic",6,-0.969,0.232,-0.09,-0.0074],["1602","1602",2,0.098,0.797,0.596,-0.0096],["17132","Guardiani Telltale",11,-0.701,0.69,-0.178,-0.0044],["205117","Reign of Apocalypse",11,-0.965,0.026,0.259,-0.0105],["21178","Guardiani (gioco)",11,-0.623,0.781,0.048,-0.0058],["21818","Star-Lord T'Challa",2,0.484,-0.068,-0.873,-0.005],["22145","Midnight Suns",11,-0.131,0.643,-0.755,-0.003],["22191","Terra-22191",2,0.82,0.029,-0.572,-0.007],["2772","Doctor Strange 2007",9,0.32,0.787,-0.528,-0.0035],["3010","Deadpool Corps",0,-0.04,-0.593,0.804,-0.0151],["30847","Marvel vs. Capcom",11,-0.985,-0.168,-0.039,-0.0086],["312500","Terra-312500",2,-0.682,-0.731,0.02,-0.0113],["31913","Terra-31913",2,-0.237,0.97,0.06,-0.0062],["32938","Killmonger",2,-0.734,0.588,-0.341,-0.0044],["332","Terra-332",2,-0.079,0.487,-0.87,-0.0026],["33734","Maximum Carnage",11,-0.966,-0.198,0.167,-0.0105],["47281","Punisher 2008",5,-0.031,-0.427,0.904,-0.0138],["50101","Terra-50101",2,-0.394,-0.306,-0.867,-0.0039],["50116","The Punisher (videogioco)",11,0.872,0.437,0.223,-0.0099],["50701","Marvel Nemesis",11,0.898,-0.115,-0.424,-0.0074],["51852","Avengers caduti",2,-0.911,-0.179,0.371,-0.0102],["53931","Terra-53931",2,0.085,0.608,-0.79,-0.0035],["555326","Next Avengers",5,0.247,0.672,-0.698,-0.003],["5724","Nick Fury 1998",1,0.717,-0.482,-0.504,-0.0083],["57780","Spidey Super Stories",6,0.468,-0.837,0.285,-0.0128],["58460","Man-Thing",10,-0.863,-0.307,-0.402,-0.005],["58470","Howard 1986",9,-0.968,0.211,0.135,-0.0082],["5901","Ultimate Destruction",11,-0.199,0.934,0.296,-0.0078],["600001","Captain America 1944",5,0.891,-0.18,0.416,-0.0118],["600026","Marvel Super Heroes",2,-0.584,0.603,-0.544,-0.0025],["617","Terra-617",2,-0.549,0.824,-0.143,-0.0039],["634962","Silver Surfer 1998",2,0.476,-0.706,0.524,-0.0106],["697064","Captain America 1990",9,0.562,-0.825,0.059,-0.0132],["700029","Generation X 1996",0,-0.459,-0.784,0.419,-0.0148],["700089","FF 1967",2,0.469,-0.813,-0.345,-0.0104],["700459","Spider-Woman 1979",2,-0.982,0.023,-0.189,-0.0078],["700974","The Thing 1979",2,-0.139,-0.285,-0.949,-0.0053],["71002","Friend or Foe",11,-0.718,-0.528,-0.454,-0.0074],["72124","Party Thor",2,0.391,0.182,-0.902,-0.0037],["730784","Avengers UTS",2,-0.545,-0.692,-0.473,-0.0084],["751263","Spider-Man Unlimited",2,0.36,-0.923,0.134,-0.013],["760207","Spider-Man TNAS",2,-0.752,-0.323,-0.575,-0.0052],["78909","Fantastici Quattro 1978",2,0.812,0.573,0.108,-0.0082],["81074","Web of Shadows",11,0.77,-0.223,0.598,-0.0141],["835","Terra-835",2,0.426,-0.728,-0.538,-0.0082],["838","Terra-838",0,0.596,-0.64,-0.486,-0.0087],["86445","Animazione",2,-0.266,-0.456,-0.849,-0.0047],["904913","Invincible Iron Man",1,-0.499,-0.433,0.751,-0.0159],["91233","Strange Supremo",2,-0.851,-0.446,-0.277,-0.0064],["94","Terra-94",2,-0.107,0.853,0.51,-0.0092],["94000","FF 1994",9,0.591,0.8,0.105,-0.0059],["96173","Dr. Strange 1978",0,-0.411,0.877,0.25,-0.0078],["96835","Edge of Time",11,-0.614,0.753,0.237,-0.0074],["CORPS","Deadpool Corps",1,0.723,0.183,-0.667,-0.0059],["DDR","Dr. Doom's Revenge",11,-0.927,0.23,-0.295,-0.0056],["DI2","Disney Infinity 2.0",11,-0.999,0.027,0.036,-0.0089],["KANG","Consiglio dei Kang",9,0.854,-0.02,0.521,-0.0123],["Q","Regno Quantico",0,-0.951,-0.214,-0.224,-0.008],["REALE","Mondo reale",5,0.278,0.826,0.49,-0.0086],["TRN064","X-Men: Destiny",11,0.578,0.102,-0.81,-0.004],["TRN250","Solarman",2,-0.058,0.988,0.141,-0.0057],["TRN765","Ultimate Alliance 3",11,0.27,-0.706,-0.654,-0.0065],["TRN838","Super Hero Adventures",9,-0.432,0.9,0.05,-0.0061],["TRN894","All-Winners Squad",2,0.134,-0.404,-0.905,-0.005],["TRN896","Battleworld",2,0.423,0.102,0.9,-0.014],["X2WR","Wolverine's Revenge",11,-0.523,-0.832,0.186,-0.0117],["XD","Phineas e Ferb",2,0.968,-0.133,-0.215,-0.0091]];
// what the drawing of Battleworld needs: a direction and a weight for each region, its colour and its climate
function ddBwData(){
  const n = DD_BW.length, u = new Float32Array(n * 4), v = new Uint8Array(n * 4);
  DD_BW.forEach((x, i) => { u.set(x.slice(3, 7), i * 4); const h = (i * 0.618) % 1, g = x[2] === 2 || x[2] === 11 || x[2] === 5, f = k => { const q = (k + h * 12) % 12, l = g ? 0.47 : 0.38; return l - 0.6 * Math.min(l, 1 - l) * Math.max(-1, Math.min(q - 3, 9 - q, 1)); }; v.set([f(0) * 255, f(8) * 255, f(4) * 255, x[2] * 17], i * 4); });
  return { n, u, v };
}
const DD_ROOMS = {
vetro: { t: 'Sala dei trofei', h: 'Pulisci il vetro col dito',
  async init(S){ S.L = ddTrophies(); const w = 200, h = Math.round(w * S.h / S.w); S.K = ddMk(w, h); S.kc = S.K.getContext('2d'); S.gl.tex('K', S.K); S.dr = []; S.lab = document.createElement('span'); S.ct.append(ddBtn('‹', () => this.go(S, -1), 'q', 'Teca precedente'), S.lab, ddBtn('›', () => this.go(S, 1), 'q', 'Teca seguente'), ddBtn('Fascicolo', () => { const ci = S.L[S.i]; ddPlayEnd(); openCard(ci, true); })); S.i = S.arg.i || 0; await this.go(S, 0); S.w0 = 0; },
  async go(S, d){ const n = S.L.length, i = S.i = (S.i + d + n) % n, im = await ddPhoto(S.L[i]); if (DP !== S || S.i !== i) return; S.gl.tex('I', ddTeca(S.L[i], i, im)); S.kc.clearRect(0, 0, S.K.width, S.K.height); S.dr = []; S.seen = 0; S.br = 0; S.lab.textContent = `Teca ${i + 1} di ${n}`; S.hint(this.h); },
  wipe(S, a, b, r){ const c = S.kc, k = S.K.width / S.w, q = r * k * 0.72, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (r * 0.16))); for (let i = 1; i <= n; i++){ const x = ddMix(a.x, b.x, i / n) * k, y = ddMix(a.y, b.y, i / n) * k, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.55, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, 2 * q, 2 * q); } },
  frame(S, t, dt){
    S.w0 += dt; S.br = Math.min(1, (S.br || 0) + dt * 1.6); const k = S.K.width / S.w, c = S.kc;
    if (S.au !== 0 && S.w0 > 1.2 && S.w0 < 3.2){ const u = S.w0 - 1.2, q = k => ({ x: S.w * (0.5 + 0.27 * Math.sin(k * 5.2)), y: S.h * (0.2 + k * 0.16) }); this.wipe(S, q(Math.max(0, u - dt)), q(u), S.w * 0.2); }
    for (const d of S.dr){ d.y += d.v * dt; d.v = clamp(d.v + (Math.random() - 0.4) * 60 * dt, 8, 90); c.fillStyle = '#fffc'; c.beginPath(); c.arc((d.x + Math.sin(d.y * 0.05) * 2) * k, d.y * k, d.r * k, 0, 6.29); c.fill(); } S.dr = S.dr.filter(d => d.y < S.h);
    S.ac2 = (S.ac2 || 0) + dt; if (S.ac2 > 0.1){ c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.014)'; c.fillRect(0, 0, S.K.width, S.K.height); c.globalCompositeOperation = 'source-over'; S.ac2 = 0; }
    S.gl.tex('K', S.K); S.gl.draw('vet', { T: t, I: 'I', K: 'K', Ia: 520 / 1126, Br: S.br }); },
  down(S, p){ S.au = 0; this.wipe(S, p, p, S.w * 0.17); },
  move(S, p){ this.wipe(S, { x: p.x - p.dx, y: p.y - p.dy }, p, S.w * 0.17); if (Math.random() < 0.12 && S.dr.length < 14) S.dr.push({ x: p.x + (Math.random() - 0.5) * S.w * 0.12, y: p.y + S.w * 0.07, v: 14, r: 2.2 + Math.random() * 2.5 }); if (++S.seen === 26){ const C = CARDS.cards[S.L[S.i]]; S.hint(`${C.n.replace(/\s*".*?"\s*/, ' ')}, ${DD.fate.get(S.L[S.i]) && /a$/.test(DD.fate.get(S.L[S.i]).st) ? 'prigioniera' : 'prigioniero'} di Destino`); } } },
lente: { t: 'Fascicolo a doppio volto', h: 'Trascina a destra e a sinistra per inclinarlo',
  async init(S){
    S.x = -1; S.y = 0; const c = CARDS.cards[S.arg.ci], F = ddFaces(c), im = await ddPhoto(S.arg.ci); $('.h b', S.el).textContent = c.n.split(' ')[0] + ' · ' + F.b.n; S.gl.tex('I', ddSheet(F.a, im)); S.gl.tex('J', ddSheet(F.b, im));
    const O = window.DeviceOrientationEvent, go = () => { S.ori = v => { if (v.gamma != null){ S.tl = clamp(v.gamma / 22, -1, 1); S.ty = clamp((v.beta - 45) / 40, -1, 1); } }; addEventListener('deviceorientation', S.ori); S.hint('Inclina il telefono'); };
    if (O && O.requestPermission && COARSE) S.ct.append(ddBtn('Inclina il telefono', async e => { const b = e.currentTarget; try { if (await O.requestPermission() === 'granted'){ go(); b.remove(); } else S.hint('Senza il permesso puoi trascinare col dito'); } catch { S.hint('Qui l\'inclinazione non c\'è: trascina col dito'); } })); else if (O && COARSE) go(); },
  frame(S, t, dt){ const a = S.tl != null ? S.tl : S.dn ? S.dx1 : S.dx1 != null && t - S.lt < 2.5 ? S.dx1 : Math.sin(t * 0.8) * 1.02; S.x += (a - S.x) * Math.min(1, dt * 7); S.y += ((S.ty || 0) * 0.22 - S.y) * dt * 5; const m = Math.min(S.w, S.h); S.gl.draw('lent', { I: 'I', J: 'J', X: clamp(S.x, -1, 1), Ti: [-S.x * 0.42, S.y], Sz: S.h > S.w * 1.5 ? 0.41 : Math.min(0.37, S.h / m * 0.25), T: t }); },
  down(S){ S.dx1 = S.x; }, move(S, p){ S.dx1 = clamp((S.dx1 ?? 0) + p.dx / S.w * 3, -1, 1); S.lt = 1e9; }, up(S){ S.lt = S.t; } },
cielo: { t: 'L\'altra Terra', h: 'Trascina per guardarti attorno',
  // where it hangs: above New York, a hand's breadth from touching; from anywhere else it is seen in its true direction
  place(S, la, lo){ const u = (a, o) => [Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), Math.sin(a)], r = Math.PI / 180, A = la * r, O = lo * r, n = u(40.75 * r, -73.98 * r), me = u(A, O), v = n.map((x, i) => x * 2.4 - me[i]), dot = w => v[0] * w[0] + v[1] * w[1] + v[2] * w[2]; S.C = [dot([-Math.sin(O), Math.cos(O), 0]), dot([-Math.sin(A) * Math.cos(O), -Math.sin(A) * Math.sin(O), Math.cos(A)]), dot(me)]; const L = Math.hypot(...S.C); S.paz = Math.atan2(S.C[0], S.C[1]); S.pel = Math.asin(S.C[2] / L); S.pra = Math.asin(Math.min(1, 1 / L)); },
  where(S){ return ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ovest', 'ovest', 'nord-ovest'][(Math.round(S.paz / (Math.PI / 4)) + 8) % 8]; },
  async init(S){
    const me = window.G6 && G6.me || (typeof G6 !== 'undefined' && G6.me); this.place(S, me ? me.la : 41.9, me ? me.lo : 12.5); S.yaw = S.paz - 0.12; S.pt0 = Math.max(0.2, Math.min(1.2, S.pel + 0.08)); S.vy = 0; await S.gl.terra();
    const O = window.DeviceOrientationEvent, say = () => S.hint(S.pel + S.pra < 0.02 ? 'Da qui è sotto l\'orizzonte, dall\'altra parte del mondo' : S.pel > 1 ? 'Alza il telefono: è sopra la tua testa' : `Alza il telefono verso ${this.where(S)}`);
    const go = () => { S.ori = v => { if (v.alpha == null) return; if (v.webkitCompassHeading != null && S.off == null && v.webkitCompassAccuracy >= 0 && Math.abs(v.beta) < 78) S.off = 360 - v.webkitCompassHeading - v.alpha; S.dv = [v.alpha + (S.off || 0), v.beta, v.gamma]; }; addEventListener('deviceorientation', S.ori); say(); if (navigator.geolocation && !me) navigator.geolocation.getCurrentPosition(p => { if (DP !== S) return; this.place(S, p.coords.latitude, p.coords.longitude); say(); }, () => {}, { timeout: 9000, maximumAge: 6e5 }); };
    if (O && COARSE) S.ct.append(ddBtn('Cercala nel cielo vero', async e => { const b = e.currentTarget; try { if (!O.requestPermission || await O.requestPermission() === 'granted'){ b.remove(); go(); } else S.hint('Senza il permesso puoi trascinare col dito'); } catch { S.hint('Qui il telefono non dice dove guardi: trascina col dito'); } })); },
  frame(S, t, dt){
    let R, U, F; const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nr = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
    if (S.dv){ const r = Math.PI / 180, a = S.dv[0] * r + (S.turn || 0), b = S.dv[1] * r, g = S.dv[2] * r, cA = Math.cos(a), sA = Math.sin(a), cB = Math.cos(b), sB = Math.sin(b), cG = Math.cos(g), sG = Math.sin(g), X = [cA * cG - sA * sB * sG, cG * sA + cA * sB * sG, -cB * sG], Y = [-cB * sA, cA * cB, sB], Z = [cG * sA * sB + cA * sG, sA * sG - cA * cG * sB, cB * cG], th = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * r, c = Math.cos(th), s = Math.sin(th);
      U = Y.map((y, i) => y * c + X[i] * s); F = Z.map(z => -z); if (S.F){ const k = Math.min(1, dt * 9); F = nr(S.F.map((x, i) => ddMix(x, F[i], k))); U = S.U.map((x, i) => ddMix(x, U[i], k)); } R = nr(cr(F, U)); U = cr(R, F); }
    else { if (!S.dn){ S.yaw += S.vy * dt; S.vy *= Math.exp(-dt * 2.4); if (S.t < 4 && !S.tc) S.yaw = S.paz - 0.12 - 0.5 * Math.pow(1 - Math.min(1, S.t / 3.2), 3); } const y = S.yaw, p = S.pt0; F = [Math.sin(y) * Math.cos(p), Math.cos(y) * Math.cos(p), Math.sin(p)]; R = [Math.cos(y), -Math.sin(y), 0]; U = cr(R, F); }
    S.F = F; S.U = U; const fo = Math.tan((S.h > S.w ? 68 : 52) * Math.PI / 360); S.gl.draw('cielo', { T: t, Ri: R, Up: U, Fw: F, C: S.C, Fo: fo, D: 'D', N: 'N' });
    const c = S.c, k = S.h / 2 / fo, pj = v => { const z = v[0] * F[0] + v[1] * F[1] + v[2] * F[2]; return z < 0.1 ? null : [S.w / 2 + (v[0] * R[0] + v[1] * R[1] + v[2] * R[2]) / z * k, S.h / 2 - (v[0] * U[0] + v[1] * U[1] + v[2] * U[2]) / z * k]; };
    c.textAlign = 'center'; c.textBaseline = 'middle'; ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'].forEach((l, i) => { const a = i * Math.PI / 4, q = pj([Math.sin(a), Math.cos(a), -0.055]); if (!q) return; c.font = ddUI(i % 2 ? 14 : 19, 700); c.fillStyle = i % 2 ? 'rgba(255,214,196,.6)' : 'rgba(255,232,220,.95)'; c.fillText(l, q[0], q[1]); });
    if (S.pel + S.pra > 0.02 && Math.acos(clamp((F[0] * S.C[0] + F[1] * S.C[1] + F[2] * S.C[2]) / Math.hypot(...S.C), -1, 1)) > S.pra + Math.atan(fo * Math.min(1, S.w / S.h)) * 0.8){ const x = S.C[0] * R[0] + S.C[1] * R[1] + S.C[2] * R[2], y = -(S.C[0] * U[0] + S.C[1] * U[1] + S.C[2] * U[2]), a = Math.atan2(y, x), X = S.w / 2 + Math.cos(a) * (S.w / 2 - 34), Y = S.h / 2 + Math.sin(a) * Math.min(S.h / 2 - 130, S.w / 2); c.save(); c.translate(X, Y); c.rotate(a); c.fillStyle = '#ffe3d2'; c.beginPath(); c.moveTo(14, 0); c.lineTo(-9, -11); c.lineTo(-4, 0); c.lineTo(-9, 11); c.fill(); c.restore(); } },
  move(S, p){ const f = (S.h > S.w ? 68 : 52) * Math.PI / 180 / S.h; S.tc = 1; if (S.dv){ S.turn = (S.turn || 0) + p.dx * f; return; } S.yaw -= p.dx * f; S.vy = -p.dx * f / Math.max(0.01, S.dt) * 0.5; S.pt0 = clamp(S.pt0 + p.dy * f, -0.5, 1.45); } },
bw: { t: 'Battleworld', h: 'Giralo, allargalo con due dita, tocca una regione',
  async init(S){
    const { n, u, v } = ddBwData(), pi = new Map(), ci = new Map();
    META.prodUni.forEach((U, p) => { if (U) pi.set(U.uc, (pi.get(U.uc) || 0) + 1); }); for (const c of CARDS.cards) ci.set(c.uc, (ci.get(c.uc) || 0) + 1);
    S.N = DD_BW.map(x => [pi.get(x[0]) || 0, ci.get(x[0]) || 0]);
    S.U = u; S.gl.tex('V', { data: v, w: n, h: 1 }, { near: 1 }); S.M = ddM3(ddRY(-0.35), ddRX(-0.1)); S.z = 0.1; S.Z = 0.43; S.vx = 0.12; S.vy = 0; S.se = -1; S.go = ddBtn('Vola al suo ramo', () => { const uc = DD_BW[S.se][0], best = [...META.lineInfo].filter(([k]) => META.uni.get(k) && META.uni.get(k).uc === uc).sort((a, b) => b[1].prods.length - a[1].prods.length)[0]; ddPlayEnd(); if (MV.on) mvInstantOff(); if (best) goUni(best[0]); else toast('Questo universo non ha un ramo suo sulla mappa'); }); S.go.hidden = true; S.ct.append(S.go); },
  pj(S, q){ const M = S.M, m = Math.min(S.w, S.h), n = [0, 1, 2].map(i => M[i] * q[0] + M[3 + i] * q[1] + M[6 + i] * q[2]); return [S.w / 2 + n[0] * S.z * m, S.h * 0.46 - n[1] * S.z * m, n[2]]; },
  frame(S, t, dt){
    S.z += (S.Z - S.z) * Math.min(1, dt * 3); if (!S.dn){ const k = S.se >= 0 ? 0.02 : 0.1; S.vx += (k - S.vx) * Math.min(1, dt * 0.9); S.vy -= S.vy * Math.min(1, dt * 1.6); S.M = ddM3(S.M, ddM3(ddRY(-S.vx * dt), ddRX(-S.vy * dt))); }
    const M = S.M, m = Math.min(S.w, S.h), c = S.c, box = []; S.gl.draw('bw', { T: t, U: S.U, V: 'V', M0: M.slice(0, 3), M1: M.slice(3, 6), M2: M.slice(6, 9), Se: S.se, Zo: S.z, Fl: 0, O: [0, S.h * 0.04 / m] }); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    DD_BW.forEach((x, i) => { if (i !== S.se && (S.se >= 0 || S.N[i][0] < (S.z > 0.6 ? 3 : 7))) return; const [X, Y, Z] = this.pj(S, x.slice(3, 6)); if (Z < 0.35) return; const z = i === S.se ? 21 : 13; c.font = ddUI(z, 700); const W = c.measureText(x[1]).width / 2 + 6; if (i !== S.se && box.some(b => Math.abs(b[0] - X) < b[2] + W && Math.abs(b[1] - Y) < 17)) return; box.push([X, Y, W]); c.globalAlpha = ddS(0.35, 0.6, Z); c.lineWidth = 4; c.strokeStyle = '#000b'; c.strokeText(x[1], X, Y); c.fillStyle = i === S.se ? '#ffe9b0' : '#fff'; c.fillText(x[1], X, Y); }); c.globalAlpha = 1; },
  move(S, p){ const m = Math.min(S.w, S.h) * S.z, k = 1 / m; if (S.pts.size > 1){ S.Z = S.z = clamp(S.z * p.pz, 0.3, 1.5); return; } S.M = ddM3(S.M, ddM3(ddRY(-p.dx * k), ddRX(-p.dy * k))); S.vx = p.dx * k / Math.max(0.008, S.dt) * 0.8; S.vy = p.dy * k / Math.max(0.008, S.dt) * 0.8; },
  up(S, p){
    if (p.mv > 9) return; S.vx = S.vy = 0; const m = Math.min(S.w, S.h) * S.z, x = (p.x - S.w / 2) / m, y = -(p.y - S.h * 0.46) / m, d = x * x + y * y; if (d > 1){ S.se = -1; S.go.hidden = true; S.hint(this.h); return; }
    const n = [x, y, Math.sqrt(1 - d)], M = S.M, q = [0, 1, 2].map(i => M[i * 3] * n[0] + M[i * 3 + 1] * n[1] + M[i * 3 + 2] * n[2]); let b = -9, k = 0; DD_BW.forEach((u, i) => { const v = q[0] * u[3] + q[1] * u[4] + q[2] * u[5] + u[6]; if (v > b){ b = v; k = i; } });
    S.se = k; S.go.hidden = false; const [a, f] = S.N[k]; S.hint(`${DD_BW[k][1]}: ${a} ${a === 1 ? 'titolo' : 'titoli'} e ${f} ${f === 1 ? 'fascicolo' : 'fascicoli'} nella tua mappa`); } },
stark: { t: 'Le facce di Stark', h: 'Fai girare il tamburo col dito', flat: 1,
  async init(S){
    S.F = []; CARDS.cards.forEach((c, ci) => { if (!(/^tony stark$/i.test(c.n) || (/^iron man$/i.test(c.n) && /tony-stark|iron-man/.test(c.id)))) return; const a = (c.ap || []).find(a => /[fcn]/.test(a[3])) || (c.ap || [])[0], lg = a && byId.get(CARDS.prods[a[0]][0]); S.F.push({ ci, c, t: a ? CARDS.prods[a[0]][1] : '', y: a ? CARDS.prods[a[0]][2].slice(0, 4) : '', lg }); });
    S.F.sort((x, y) => x.y.localeCompare(y.y)); S.n = S.F.length; const dm = CARDS.cards.findIndex(c => c.id === 'DOOM:victor-von-doom'); S.F.push({ ci: dm, c: CARDS.cards[dm], t: DD_T, y: '2026', doom: 1 });
    $('.h b', S.el).textContent = `Le ${S.n} facce di Stark`; S.a = 0; S.v = 0.9; S.st = 0; S.free = 0;
    for (const f of S.F){ ddPhoto(f.ci).then(im => { f.im = im; }); if (f.lg && f.lg.f){ const md = doc.media[f.lg.f], r = md && (md.mid ? ['th/p' + md.mid[0] + '.webp', md.mid.slice(1, 5)] : md.mini ? ['th/' + (md.mini[4] || 'mini') + '.webp', md.mini.slice(0, 4)] : null); if (r) ddLoad(r[0]).then(im => { f.li = im; f.lr = r[1]; }, () => {}); } } },
  front(S){ const N = S.F.length, k = ((Math.round(-S.a / 6.28319 * N) % N) + N) % N; return k; },
  pic(S, c, f, x, y, w, h, big){ // one frame of the strip
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, big ? 10 : 3); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, f.doom ? '#1c5a3b' : '#6b4a2a'); g.addColorStop(1, f.doom ? '#06140d' : '#2a1a0e'); c.fillStyle = g; c.fillRect(x, y, w, h);
    const im = f.im; if (im){ c.filter = big ? 'none' : 'sepia(.7)'; ddCover(c, im, x, y, w, h, 0.2); c.filter = 'none'; }
    else if (f.li){ const r = f.lr, k = Math.min(w * 0.86 / r[2], h * 0.4 / r[3]); c.globalCompositeOperation = 'screen'; c.drawImage(f.li, r[0], r[1], r[2], r[3], x + w / 2 - r[2] * k / 2, y + h * 0.52 - r[3] * k / 2, r[2] * k, r[3] * k); c.globalCompositeOperation = 'source-over'; }
    if (big){ const q = c.createLinearGradient(0, y + h * 0.6, 0, y + h); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.88)'); c.fillStyle = q; c.fillRect(x, y, w, h); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const U = (uniLabel(f.c.uc) || f.c.uc); if (!im){ c.fillStyle = '#ffe1b5'; c.font = ddFont(h * 0.17); c.fillText(/^\d+$/.test(U) ? 'U-' + U : U, x + w / 2, y + h * 0.26); } c.fillStyle = f.doom ? '#9df0c2' : '#ffe1b5'; const nm = f.doom ? 'DESTINO' : (f.c.a || f.c.n).toUpperCase(); ddFitText(c, nm, w * 0.88, h * 0.13, z => ddFont(z)); c.fillText(nm, x + w / 2, y + h - h * 0.12); c.fillStyle = '#e8dccb'; const s = f.doom ? 'Sotto la maschera, lo stesso volto' : `${f.t}${f.y && f.y < '9999' ? ' · ' + f.y : ''}`; ddFitText(c, s, w * 0.9, 15, z => ddUI(z, 500)); c.fillText(s, x + w / 2, y + h - h * 0.045); }
    c.restore(); },
  frame(S, t, dt){
    const c = S.c, N = S.F.length, st = 6.28319 / N, tg = -(N - 1) * st; c.fillStyle = '#0b0908'; c.fillRect(0, 0, S.w, S.h); const gg = c.createRadialGradient(S.w / 2, S.h * 0.4, 10, S.w / 2, S.h * 0.4, S.h * 0.5); gg.addColorStop(0, 'rgba(217,178,90,.28)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(0, 0, S.w, S.h);
    if (!S.dn){ // it slows down, and the one that stops in front of you is always the same
      S.a -= S.v * dt; const d = Math.sign(S.v) || 1; if (!S.lock && Math.abs(S.v) < 1.5){ let k = ((-d * (tg - S.a)) % 6.28319 + 6.28319) % 6.28319; if (k < 1.1) k += 6.28319; S.lock = { a0: S.a, to: S.a - d * k, v0: Math.abs(S.v) + 0.35, t: 0, T: 0 }; S.lock.T = 2 * k / Math.max(0.9, S.lock.v0) / 1; S.lock.T = Math.min(9, S.lock.T); S.lock.k = k; S.lock.d = d; }
      if (S.lock){ const L = S.lock; L.t += dt; const u = Math.min(1, L.t / L.T); S.a = L.a0 - L.d * L.k * (1 - Math.pow(1 - u, 2.2)); S.v = u >= 1 ? 0 : L.d * 1; if (u >= 1 && !S.end){ S.end = 1; S.hint('Si ferma sempre su di lui. Tocca la figura per aprire il fascicolo'); if (navigator.vibrate) navigator.vibrate(40); } } else S.v *= Math.exp(-dt * 0.28); }
    const R = Math.min(S.w * 0.43, 330), cy = S.h * 0.74, fh = Math.min(S.h * 0.17, 150), fw = fh * 0.72, it = []; for (let i = 0; i < N; i++){ const q = i * st + S.a; it.push([Math.cos(q), Math.sin(q), i]); } it.sort((a, b) => a[0] - b[0]);
    const k = this.front(S), ph = Math.min(S.h * 0.46, S.w * 1.12), pw = Math.min(ph * 0.75, S.w * 0.8), py = Math.max(64, S.h * 0.5 - ph * 0.86); S.k = k; S.rect = [S.w / 2 - pw / 2, py, pw, ph]; const sp = Math.abs(S.v) > 1.2 ? 1 : 0;
    this.pic(S, c, S.F[k], S.w / 2 - pw / 2, py, pw, ph, 1); if (sp){ c.fillStyle = `rgba(0,0,0,${0.18 + 0.22 * Math.random()})`; c.fillRect(S.w / 2 - pw / 2, py, pw, ph); } c.strokeStyle = S.F[k].doom ? '#45b97c' : '#b98a3c'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(S.w / 2 - pw / 2, py, pw, ph, 10); c.stroke();
    for (const [z, x, i] of it){ const X = S.w / 2 + x * R, p = 0.72 + 0.28 * (z + 1) / 2, W = fw * p * Math.max(0.06, Math.abs(z)), H = fh * p, Y = cy + z * R * 0.16; if (W < 2) continue; c.globalAlpha = 1; if (z > 0.1){ c.save(); c.translate(X, Y); c.scale(Math.abs(z), 1); this.pic(S, c, S.F[i], -fw * p / 2, -H / 2, fw * p, H, 0); c.restore(); } else { c.fillStyle = '#1c130b'; c.fillRect(X - W / 2, Y - H / 2, W, H); } c.fillStyle = `rgba(11,9,8,${0.55 * (1 - (z + 1) / 2)})`; c.fillRect(X - W / 2, Y - H / 2, W, H); c.strokeStyle = i === N - 1 ? '#45b97c' : 'rgba(0,0,0,.7)'; c.lineWidth = 1.5; c.strokeRect(X - W / 2, Y - H / 2, W, H); } },
  down(S){ S.lock = null; S.end = 0; S.v = 0; }, move(S, p){ S.a -= -p.dx / Math.min(S.w * 0.43, 330) * 1; S.v = S.v * 0.5 - p.dx / Math.min(S.w * 0.43, 330) / Math.max(0.008, S.dt) * 0.5; S.v = clamp(S.v, -16, 16); },
  up(S, p){ const r = S.rect; if (p.mv < 9){ if (r && p.x > r[0] && p.x < r[0] + r[2] && p.y > r[1] && p.y < r[1] + r[3]){ const ci = S.F[S.k].ci; ddPlayEnd(); openCard(ci, true); return; } S.v = 0.9; } else if (Math.abs(S.v) < 1.6) S.v = Math.sign(S.v || 1) * 1.6; S.hint(this.h); } },
};

/* ================= 11. the opening: the Incursion (M01). The second Earth comes down; a finger can hold it, drag it, throw it ================= */
async function ddIncursione(I){ // I = P1.intro, with its black screen already there
  const el = I.el, g = ddMk(2, 2); el.insertBefore(g, el.firstChild); const gl = new DdGl(g); await gl.terra(); if (I.done){ gl.free(); return; }
  const S = { g: 0.85, v: 0, ph: 0, f: 0, t: 0, q: COARSE ? 0.8 : 1, n: 0, ac: 0, last: performance.now(), w: innerWidth, h: innerHeight, wait: 0 }, cap = $('.in-cap', el), say = s => { cap.classList.remove('on'); setTimeout(() => { if (!I.done){ cap.textContent = s; cap.classList.toggle('on', !!s); } }, 220); };
  const fit = () => { const d = Math.min(devicePixelRatio || 1, 2) * S.q; S.w = innerWidth; S.h = innerHeight; g.width = Math.round(S.w * d); g.height = Math.round(S.h * d); }; fit(); I.stop = () => { try { gl.free(); } catch {} };
  const wash = document.createElement('div'); wash.style.cssText = 'position:absolute;inset:0;background:#fff6eb;opacity:0;pointer-events:none'; el.insertBefore(wash, cap);
  let dn = null; const ok = e => !e.target.closest('button');
  el.style.touchAction = 'none'; el.addEventListener('pointerdown', e => { if (ok(e) && S.ph === 0){ dn = e.clientY; S.lv = 0; S.lx = e.clientX; } }); el.addEventListener('pointermove', e => { if (dn == null || S.ph) return; const P = S.h > S.w, m = P ? e.clientY - dn : S.lx - e.clientX; dn = e.clientY; S.lx = e.clientX; S.lv = S.lv * 0.6 + 0.4 * m / Math.min(S.w, S.h) / 0.016; S.g = clamp(S.g - m / Math.min(S.w, S.h) * 0.9, 0, 1.1); }); const up = () => { if (dn != null){ dn = null; S.v = clamp((S.lv || 0) * 0.5, 0, 1.6); } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  setTimeout(() => say('Due Terre. Una deve cadere.'), 500);
  const ready = () => revealed && frameMiss === 0;
  const snap = () => { // the screen as it is under the opening: the map and the bar
    const d = Math.min(devicePixelRatio || 1, 2), c = ddMk(Math.round(S.w * d), Math.round(S.h * d)), x = c.getContext('2d'); x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--hull') || '#131011'; x.fillRect(0, 0, c.width, c.height); const r = stageRect; x.drawImage(mapC, r.left * d, r.top * d, r.width * d, r.height * d); x.drawImage(fxC, r.left * d, r.top * d, r.width * d, r.height * d); return c; };
  const frame = n => {
    if (I.done) return; requestAnimationFrame(frame); const real = (n - S.last) / 1000; S.last = n; if (++S.n > 6){ S.ac = S.ac * 0.92 + real * 0.08; if (S.n > 24 && S.ac > 0.027 && S.q > 0.4){ S.q *= 0.8; S.n = 8; S.ac = 0.016; fit(); } }
    const dt = Math.min(0.05, Math.max(0.001, real)), P = S.h > S.w, mm = Math.min(S.w, S.h); S.t += dt; const t = S.t;
    if (S.ph === 0){
      const X = clamp(1 - S.g / 0.85, 0, 1); if (dn == null){ S.v = Math.max(S.v, 0) + (0.05 + 0.24 * X * X) * dt; S.g -= S.v * dt; } else S.v = 0.02;
      if (S.g < 0.075 && !ready()){ S.wait += real; S.g = 0.075 - Math.min(0.015, S.wait * 0.004); S.v = 0.1; if (S.wait > 12) return introEnd(true); }
      const H = S.h / mm / 2, W = S.w / mm / 2, A = P ? [-0.22, -H + 0.16, 0.74] : [-W * 0.42, -0.5, 0.72], d = P ? [0.3, 0.954] : [0.86, 0.51], r = P ? 0.62 : 0.6, l = A[2] + r + S.g, B = [A[0] + d[0] * l, A[1] + d[1] * l, r], sh = ddS(0.75, 1, X) * 0.012; A[0] += Math.sin(t * 71) * sh; B[1] += Math.cos(t * 63) * sh;
      gl.draw('inc', { T: t, A, B, sA: t * 0.05 + 3.4, sB: 1 - t * 0.045, X: X * X * (3 - 2 * X) * 0.96 + 0.04, F: ddS(0.06, 0, S.g) * 0.9, D: 'D', N: 'N' });
      if (S.g <= 0){ S.ph = 1; S.f = 0; say(''); try { gl.tex('Z', snap()); } catch (e){ return introEnd(true); } S.m = ddShards(gl, 0.5, 0.42, S.h / S.w, 130); if (navigator.vibrate) navigator.vibrate(60); }
    } else {
      S.f += dt; const k = 1.15 * Math.pow(1 - clamp((S.f - 0.2) / 2.5, 0, 1), 1.7); gl.draw('solo', { T: t, A: [0, 0.1, 0], X: 1.6 * k, Gr: 0.5, Z: 1, V: [0, 1], D: 'D', N: 'N' }); gl.draw('scheg', { I: 'Z', Ia: S.w / S.h, Q: S.h / S.w, K: k + 0.0001, Cr: k > 0.004 ? 9 : 0, H: [0.5, 0.42], Md: 1, Ti: [0, 0], T: t }, S.m, true); wash.style.opacity = 1 - ddS(0.05, 0.9, S.f);
      if (S.f > 2.75 && !I.out){ I.out = true; el.classList.add('out', 'fast'); setTimeout(() => introEnd(false), 360); }
    }
  };
  S.last = performance.now(); requestAnimationFrame(frame);
}

/* ================= 11·2. the opening: inside the capsule (M04). You look out of the porthole at what is left of Terra-1438; then the glass gives way ================= */
Object.assign(DG_FS, {
  cspa: DG_PLANET + `uniform vec3 A,B;uniform vec2 E;uniform float X;
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y)-E,ab=B.xy-A.xy;float dl=length(ab);vec2 dir=ab/dl,K=A.xy+dir*A.z*.86;float kd=length(p-K),nb=fb(p*2.1+vec2(T*.015,0)+fb(p*3.4-T*.02)*.9);
 vec3 c=star(p*1.1+.5)*.8;c+=vec3(.85,.14,.05)*(.05+nb*nb*1.5)*exp(-kd*1.15)+vec3(1.,.5,.22)*exp(-kd*3.4)*1.1;
 float an=atan(p.y-K.y,p.x-K.x),ry=pow(ns(vec2(an*5.,T*.12)),3.)+.6*pow(ns(vec2(an*17.+9.,T*.2)),4.);c+=vec3(1.,.55,.25)*ry*exp(-kd*2.6)*1.5;
 vec4 b=planet(p,B,1.-T*.03,-.25,1.,normalize(vec3(-.5,.4,.6)),-dir,1.6);c=mix(c,b.rgb,b.a)+b.rgb*(1.-b.a);
 vec4 a=planet(p,A,T*.035+3.4,.35,0.,normalize(vec3(.5,.6,.5)),dir,1.8);float f=dot((p-A.xy)/A.z,dir),q=fb((p-A.xy)/A.z*5.+3.),bt=S(.42,.62,f*.8+(q-.5)*.75);a.rgb=mix(a.rgb,vec3(2.4,1.1,.4)*(.5+q*1.6)+S(.6,.95,f)*1.5,bt*a.a);c=mix(c,a.rgb,a.a)+a.rgb*(1.-a.a);
 float rg=abs(length((p-K)*vec2(1.,1.9))-X);c+=vec3(1.,.72,.5)*S(.035,.0,rg)*.28*exp(-X*.9);c+=vec3(1.,.86,.66)*(.02/(kd*kd*9.+.03));
 gl_FragColor=vec4(1.-exp(-c*1.35),1);}`,
  csas: `varying vec3 n,w;varying vec2 k;
void main(){vec3 N=normalize(n);float g=f3(w*7.),bk=pow(max(0.,-N.z*.8+N.y*.25+N.x*.2),1.2),rm=pow(1.-abs(N.z),2.5);vec3 a=mix(vec3(.2,.16,.14),vec3(.42,.4,.4),g);if(k.y>.62)a=mix(vec3(.16,.17,.19),vec3(.5,.5,.5),step(.5,fract(w.x*9.))*step(.4,fract(w.y*7.)));
 vec3 c=a*(vec3(1.,.5,.24)*(bk*1.6+rm*1.2)+vec3(.35,.5,.6)*max(0.,N.z)*.34);float h=1.-abs(2.*n3(w*5.)-1.);if(k.y<.3)c+=vec3(3.,.9,.2)*pow(h,14.)*.9;
 c=mix(c,vec3(.5,.16,.07),S(5.,40.,k.x)*.75);gl_FragColor=vec4(1.-exp(-c*1.6),1);}`,
  cobl: `uniform vec2 E;uniform float Zm,Fl,Cr;uniform sampler2D K,L;
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y)/Zm,cf=E*.23,cb=E*.36;float rf=length(p-cf),rb=length(p-cb),px=1.5/(min(R.x,R.y)*Zm),RF=.445,RB=.385;vec2 q=p-cf;float an=atan(q.y,q.x);vec3 fire=vec3(1.,.48,.2);
 if(rf<RF&&rb<RB){vec2 u=(p-cb)/RB*.5+.5;vec4 k=texture2D(K,vec2(u.x,1.-u.y));float ed=S(RB-.05,RB,rb),gl=(S(.035,.0,abs(p.x*.8-p.y*.55+.12))*.05+S(.012,.0,abs(p.x*.8-p.y*.55+.2))*.04)*S(RB,RB-.1,rb),fo=ed*(.25+.2*fb(p*9.));vec3 c=vec3(.75,.9,1.)*gl+vec3(.8,.9,.95)*k.a*(.75+Cr)+vec3(.3,.22,.2)*fo;gl_FragColor=vec4(c,clamp(fo+k.a*.35+S(RB-.008,RB,rb)*.6,0.,1.));return;}
 vec3 c;float br=fb(vec2(an*60.,length(q)*9.));
 if(rf<RF){float d=S(RB,RF,rb),s=dot(normalize(p-cb),normalize(vec2(.35,-.8)));c=vec3(.1,.105,.11)*(.6+.5*br);c+=fire*pow(max(0.,s*.5+.5),2.)*(1.-d)*(.55+Fl);c*=.55+.6*d;c+=vec3(.4,.45,.5)*S(.012,.0,abs(d-.5))*.12;}
 else{vec2 w=p*vec2(1.,1.);float gr=fb(w*vec2(3.,90.))*.5+fb(w*40.)*.25;c=vec3(.145,.15,.155)*(.62+.6*gr);float y=abs(w.y-cf.y),x=w.x-cf.x;for(int i=0;i<3;i++){float l=.62+.3*float(i);c*=1.-.65*S(.004,.0,abs(y-l));c+=.05*S(.003,.0,abs(y-l-.006));vec2 rv=vec2((fract((x+.03)*8.)-.5)/8.,y-l-.035);float r=length(rv);c=mix(c,vec3(.2)+.25*S(.006,-.006,rv.y*sign(w.y-cf.y)+rv.x),S(.0085,.0065,r));c*=1.-.5*S(.004,.0,abs(r-.0095));}
  if(rf<RF+.075){float t=(rf-RF)/.075;c=vec3(.21,.215,.22)*(.7+.4*br)*(1.2-.7*t);c+=S(.1,.0,abs(t-.08))*.16;float ba=(fract(an/6.28318*16.)-.5)*6.28318/16.*(RF+.038),r=length(vec2(ba,rf-RF-.038));c=mix(c,vec3(.12),S(.0155,.0135,r));c=mix(c,vec3(.34,.34,.33)*(.7+.6*S(.01,-.01,q.y*.02+ba)),S(.0115,.0095,r));c*=1.-.55*S(.0025,.0,abs(ba))*step(r,.009);c*=1.-.5*S(.06,.0,1.-t)*.8;}
  else c*=.75+.25*S(.0,.07,rf-RF-.075);
  c+=fire*exp(-(rf-RF)*5.5)*(.05+.1*Fl)*(.6+.4*gr);c*=.55+.5*S(1.25,.1,rf);
  vec2 l=(p-cf-vec2(0.,-.615))/vec2(.62,.155)+.5;if(l.x>0.&&l.x<1.&&l.y>0.&&l.y<1.){vec4 t=texture2D(L,vec2(l.x,1.-l.y));c=mix(c,t.rgb*(.55+.35*gr),t.a);}
  float al=.5+.5*sin(T*4.6),ld=length(p-cf-vec2(.375,.6)),lm=S(.026,.022,ld);c=mix(c,vec3(.25,.03,.02)+vec3(1.,.16,.08)*al*1.1,lm);c+=vec3(1.,.12,.05)*al*.14*exp(-ld*7.);}
 gl_FragColor=vec4(c,1);}`,
  foto: `uniform sampler2D I;uniform float Ia,Br,Zo;void main(){vec2 u=gl_FragCoord.xy/R;u.y=1.-u.y;u=(u-.5)/Zo+.5;gl_FragColor=vec4(mix(texture2D(I,clamp(cov(u,Ia),0.,1.)).rgb,vec3(1.,.95,.88),Br),1);}`,
});
DG_VS.csas = `attribute vec3 aP,aN,aC;attribute vec4 aR;uniform vec2 R,E;uniform vec4 H;uniform float T,V;varying vec3 n,w;varying vec2 k;
vec3 rt(vec3 p,vec3 a,float g){float c=cos(g),s=sin(g);return p*c+cross(a,p)*s+a*dot(a,p)*(1.-c);}
void main(){vec3 a=normalize(aR.xyz*2.-1.+.01);float g=T*(aR.w-.5)*1.7+aR.x*6.;vec3 q=rt(aP,a,g);n=rt(aN,a,g);w=aP+aR.xyz;vec3 C=vec3(aC.xy,1.75+mod(aC.z*38.-T*V,38.));if(aC.z<0.){C=H.xyz;q*=H.w;}float d=max(.2,C.z-q.z);k=vec2(C.z,aR.y);
 vec2 s=(E*d+C.xy+q.xy-E)*2.*min(R.x,R.y)/R;gl_Position=vec4(s,((d-1.)/21.-1.)*d*.999,d);if(C.z<1.9&&aC.z>=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
function ddRocks(gl){ // broken ground and broken buildings, each one a small solid
  const r = ddRnd(1438), O = [], F = 1.618, ico = [[-1, F, 0], [1, F, 0], [-1, -F, 0], [1, -F, 0], [0, -1, F], [0, 1, F], [0, -1, -F], [0, 1, -F], [F, 0, -1], [F, 0, 1], [-F, 0, -1], [-F, 0, 1]].map(v => v.map(x => x / 1.9)), If = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const box = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], Bf = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [2, 3, 7], [2, 7, 6], [1, 2, 6], [1, 6, 5], [3, 0, 4], [3, 4, 7]];
  for (let i = 0; i < 300; i++){
    const R = [r(), r(), r(), r()], bx = R[1] > 0.62, a = r() * 6.283, d = 0.95 + Math.pow(r(), 1.3) * 13, C = [Math.cos(a) * d, Math.sin(a) * d, i ? r() : -1], z = i ? (0.05 + Math.pow(r(), 3) * 0.62) * (d > 4 ? 1.7 : 1) : 1, sc = bx ? [z * (0.25 + r() * 0.5), z * (0.8 + r()), z * (0.2 + r() * 0.5)] : [z * (0.7 + r() * 0.6), z * (0.6 + r() * 0.5), z * (0.7 + r() * 0.5)];
    const P = (bx ? box : ico).map(v => { const j = bx ? 0.85 + r() * 0.3 : 0.72 + r() * 0.5; return [v[0] * j * sc[0], v[1] * j * sc[1], v[2] * j * sc[2]]; });
    for (const f of bx ? Bf : If){ const [A, B, D] = f.map(k => P[k]), u = B.map((x, k) => x - A[k]), v = D.map((x, k) => x - A[k]); let N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...N) || 1, m = A.map((x, k) => x + B[k] + D[k]), s = N[0] * m[0] + N[1] * m[1] + N[2] * m[2] < 0 ? -1 : 1; N = N.map(x => x / l * s); for (const p of [A, B, D]) O.push(...p, ...N, ...C, ...R); }
  }
  const m = gl.mesh(new Float32Array(O), [['aP', 3], ['aN', 3], ['aC', 3], ['aR', 4]]); m.depth = true; return m;
}
function ddCrack(c, x, y, s, seed){ // one more star of cracks on the glass (c: 2D, 760 px)
  const r = ddRnd(seed), n = 9 + Math.floor(r() * 5), A = []; c.lineCap = 'round'; const ln = (p, w, a) => { for (const [k, q] of [[w * 3.2, a * 0.16], [w, a]]){ c.beginPath(); p.forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); c.lineWidth = k; c.strokeStyle = `rgba(255,255,255,${q})`; c.stroke(); } };
  for (let i = 0; i < n; i++){ let a = (i + r() * 0.7) / n * 6.283, X = x, Y = y; const L = s * (0.35 + r() * 0.75), p = [[X, Y]]; for (let k = 0; k < 11; k++){ a += (r() - 0.5) * 0.42; X += Math.cos(a) * L / 11; Y += Math.sin(a) * L / 11; p.push([X, Y]); if (r() < 0.24){ let b = a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.6), U = X, W = Y; const q = [[U, W]]; for (let j = 0; j < 5; j++){ b += (r() - 0.5) * 0.4; U += Math.cos(b) * L / 22; W += Math.sin(b) * L / 22; q.push([U, W]); } ln(q, 0.9, 0.7); } } ln(p, 1.5, 0.95); A.push(p); }
  for (const k of [1, 2, 4, 6]) for (let i = 0; i < n; i++) if (r() < 0.75){ const p = A[i][k], q = A[(i + 1) % n][k], m = [(p[0] + q[0]) / 2 + (r() - 0.5) * 8, (p[1] + q[1]) / 2 + (r() - 0.5) * 8]; ln([p, m, q], 1, 0.75); }
  const g = c.createRadialGradient(x, y, 0, x, y, s * 0.12); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - s, y - s, s * 2, s * 2);
}
function ddPlate(){
  const v = ddMk(744, 186), c = v.getContext('2d'); c.fillStyle = '#b9862b'; c.beginPath(); c.roundRect(4, 4, 736, 178, 16); c.fill(); c.fillStyle = '#17130d'; c.beginPath(); c.roundRect(13, 13, 718, 160, 10); c.fill(); c.save(); c.beginPath(); c.roundRect(13, 13, 718, 22, [10, 10, 0, 0]); c.clip(); for (let i = -2; i < 34; i++){ c.fillStyle = i % 2 ? '#d99a2b' : '#17130d'; c.beginPath(); c.moveTo(i * 24, 36); c.lineTo(i * 24 + 24, 36); c.lineTo(i * 24 + 40, 12); c.lineTo(i * 24 + 16, 12); c.fill(); } c.restore();
  c.fillStyle = '#e9dcc0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = ddFont(68); c.fillText('TERRA-1438', 372, 84); c.fillStyle = '#b5a583'; c.font = ddUI(29, 600); c.fillText('Capsula 1 di 1 · un posto', 372, 138); return v;
}
async function ddCapsula(I){
  const el = I.el, g = ddMk(2, 2); el.insertBefore(g, el.firstChild); const gl = new DdGl(g); await Promise.all([gl.terra(), document.fonts ? Promise.race([document.fonts.load(ddFont(68)), new Promise(r => setTimeout(r, 900))]).catch(() => 0) : 0]); if (I.done){ gl.free(); return; }
  const S = I.S = { t: 0, ph: 0, f: 0, q: COARSE ? 0.8 : 1, n: 0, ac: 0, last: performance.now(), w: innerWidth, h: innerHeight, ex: 0, ey: 0, tx: 0, ty: 0, sh: 0, fl: 0, hit: 0, hn: 0, b0: null, wait: 0, touch: 0 }, cap = $('.in-cap', el), say = s => { cap.classList.remove('on'); setTimeout(() => { if (!I.done){ cap.textContent = s; cap.classList.toggle('on', !!s); } }, 220); };
  const fit = () => { const d = Math.min(devicePixelRatio || 1, 2) * S.q; S.w = innerWidth; S.h = innerHeight; g.width = Math.round(S.w * d); g.height = Math.round(S.h * d); }; fit();
  const K = ddMk(760, 760), kc = K.getContext('2d'); gl.tex('K', K); gl.tex('L', ddPlate()); const M = ddRocks(gl), veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;background:#000;pointer-events:none;transition:opacity 1s ease'; el.insertBefore(veil, cap); requestAnimationFrame(() => requestAnimationFrame(() => veil.style.opacity = 0));
  const ori = v => { if (v.gamma == null) return; const ls = (screen.orientation ? screen.orientation.angle : window.orientation || 0) % 180 !== 0, a = ls ? v.beta : v.gamma, b = ls ? v.gamma : v.beta; if (!S.b0) S.b0 = [a, b]; S.b0[0] += (a - S.b0[0]) * 0.004; S.b0[1] += (b - S.b0[1]) * 0.004; S.tx = clamp((a - S.b0[0]) / 24, -1, 1) * -0.3; S.ty = clamp((b - S.b0[1]) / 24, -1, 1) * 0.3; S.man = S.t; };
  I.stop = () => { removeEventListener('deviceorientation', ori); try { gl.free(); } catch {} };
  cap.style.bottom = 'calc(70px + env(safe-area-inset-bottom,0px))'; const O = window.DeviceOrientationEvent, go = () => addEventListener('deviceorientation', ori);
  if (O && COARSE){
    if (!O.requestPermission) go(); else O.requestPermission().then(r => { if (r === 'granted') go(); }).catch(() => { // iOS wants a tap first
      if (I.done) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'in-skip'; b.style.cssText = 'right:auto;left:max(16px,env(safe-area-inset-left,0px))'; b.textContent = 'Inclina il telefono'; b.onclick = async () => { S.stop = true; try { if (await O.requestPermission() === 'granted') go(); } catch {} S.stop = false; S.last = performance.now(); b.remove(); }; el.append(b); S.tb = b; });
  }
  const impact = (u, v, big) => { // u, v on the glass, −1…1
    ddCrack(kc, 380 + u * 360, 380 + v * 360, big ? 560 : 380, 11 + S.hn * 97); gl.tex('K', K); S.sh = big ? 1 : 0.7; S.fl = 1; S.hn++; S.hx = u; S.hy = v; if (navigator.vibrate) navigator.vibrate(big ? 90 : 35); };
  let dn = null; const mm = () => Math.min(S.w, S.h);
  el.style.touchAction = 'none'; el.addEventListener('pointerdown', e => { if (!e.target.closest('button') && S.ph === 0) dn = { x: e.clientX, y: e.clientY, m: 0 }; }); el.addEventListener('pointermove', e => { if (!dn) return; const dx = e.clientX - dn.x, dy = e.clientY - dn.y; dn.m += Math.hypot(dx, dy); dn.x = e.clientX; dn.y = e.clientY; S.tx = clamp(S.tx + dx / mm() * 0.9, -0.34, 0.34); S.ty = clamp(S.ty - dy / mm() * 0.9, -0.34, 0.34); S.man = S.t; });
  el.addEventListener('pointercancel', () => dn = null); el.addEventListener('pointerup', e => { const d = dn; dn = null; if (!d || d.m > 12 || S.ph || S.t < 0.8) return; const u = ((e.clientX - S.w / 2) / mm() - S.ex * 0.36) / 0.385, v = ((e.clientY - S.h / 2) / mm() + S.ey * 0.36) / 0.385; if (Math.hypot(u, v) > 0.95) return; S.touch++; impact(u, v, false); if (S.hn > 2) S.go = S.t + 0.5; });
  setTimeout(() => say('Terra-1438 non c\'è più.'), 700); setTimeout(() => { if (S.ph === 0) say('È partita una capsula sola. Dentro ci sei tu.'); }, 3900);
  const HITS = [[6.4, 0.34, -0.3], [7.7, -0.42, 0.2], [9.1, 0.02, 0.06]], ready = () => revealed && frameMiss === 0;
  const snap = () => { const d = Math.min(devicePixelRatio || 1, 2), c = ddMk(Math.round(S.w * d), Math.round(S.h * d)), x = c.getContext('2d'), r = stageRect; x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--hull') || '#131011'; x.fillRect(0, 0, c.width, c.height); x.drawImage(mapC, r.left * d, r.top * d, r.width * d, r.height * d); x.drawImage(fxC, r.left * d, r.top * d, r.width * d, r.height * d); return c; };
  const world = (dt, hk) => { const t = S.t, P = S.h > S.w, far = 1 / (1 + t * 0.035), E = [S.ex, S.ey], A = P ? [-0.13 * far, 0.0, 0.4 * far] : [-0.16 * far, -0.02, 0.4 * far], B = P ? [0.22 * far, 0.2 * far, 0.3 * far] : [0.3 * far, 0.14 * far, 0.3 * far];
    gl.draw('cspa', { T: t, A, B, E, X: (t * 0.16) % 1.7, D: 'D', N: 'N' }); gl.draw('csas', { T: t, E, V: 4.2, H: hk }, M, true); };
  const wall = z => { const G = gl.g; G.enable(G.BLEND); G.blendFunc(G.ONE, G.ONE_MINUS_SRC_ALPHA); gl.draw('cobl', { T: S.t, E: [S.ex, S.ey], Zm: z, Fl: 0.35 + 0.25 * Math.sin(S.t * 2.3) + S.fl, Cr: S.fl * 0.5, K: 'K', L: 'L' }, null, true); G.disable(G.BLEND); };
  const frame = n => {
    if (I.done) return; I.raf = requestAnimationFrame(frame); const real = (n - S.last) / 1000; S.last = n; if (S.stop) return; if (++S.n > 6){ S.ac = S.ac * 0.92 + real * 0.08; if (S.n > 24 && S.ac > 0.027 && S.q > 0.4){ S.q *= 0.8; S.n = 8; S.ac = 0.016; fit(); } } step(Math.min(0.05, Math.max(0.001, real)), real); };
  const step = I.step = (dt, real = dt) => {
    S.t += dt; const t = S.t, e = 1 - Math.exp(-dt * 7), idle = S.man == null ? 1 : ddS(1.5, 4, t - S.man) * (S.b0 ? 0 : 1); S.sh *= Math.exp(-dt * 5); S.fl *= Math.exp(-dt * 3);
    S.ex += (S.tx * (1 - idle * 0.8) + idle * 0.15 * Math.sin(t * 0.55) - S.ex) * e; S.ey += (S.ty * (1 - idle * 0.8) + idle * 0.07 * Math.sin(t * 0.8 + 1) - S.ey) * e; const kx = S.ex, ky = S.ey; S.ex += Math.sin(t * 91) * S.sh * 0.03; S.ey += Math.cos(t * 77) * S.sh * 0.03;
    if (S.ph === 0){
      const h = HITS[S.hit], hk = [0, 0, 60, 0]; if (h && !S.go){ const u = (h[0] - t) / 0.75; if (u < 0){ S.hit++; impact(h[1], h[2], S.hit === 3); if (S.hit === 2) say('Il vetro non regge.'); if (S.hit === 3) S.go = t + 0.45; } else if (u < 1){ const d = 1.95 + u * 16; hk[0] = h[1] * 0.62 + u * 1.2 * (h[1] > 0 ? 1 : -1); hk[1] = -h[2] * 0.62 + u * 0.7; hk[2] = d; hk[3] = 0.2; } }
      world(dt, hk); const brk = S.go && t > S.go; if (brk && !ready()){ S.wait += real; if (S.wait > 12) return introEnd(true); }
      if (brk && ready()){ S.ph = 1; S.f = 0; if (S.tb) S.tb.remove(); say(''); try { gl.tex('F', g); gl.tex('Z', snap()); } catch { return introEnd(true); } const mw = mm(), px = 0.5 + ((S.hx || 0) * 0.385 + S.ex * 0.36) * mw / S.w, py = 0.5 + ((S.hy || 0) * 0.385 - S.ey * 0.36) * mw / S.h; S.H = [px, py]; S.m = ddShards(gl, px, py, S.h / S.w, 170); if (navigator.vibrate) navigator.vibrate([60, 40, 90]); }
      wall(1);
    } else {
      S.f += dt; const u = clamp(S.f / 1.5, 0, 1), Z = { Ia: S.w / S.h }; gl.draw('foto', { I: 'Z', ...Z, Br: 1 - ddS(0.02, 0.75, u), Zo: 0.9 + 0.1 * ddS(0, 1, u) }); gl.draw('scheg', { I: 'F', ...Z, Q: S.h / S.w, K: S.f * 0.8 + 0.0001, Cr: 9, H: S.H, Md: 1, Ti: [0, 0], T: t }, S.m, true); const z = Math.exp(Math.pow(u, 1.5) * 2.3); S.ex *= Math.exp(-dt * 3); S.ey *= Math.exp(-dt * 3); if (z * 0.44 < Math.hypot(S.w, S.h) / mm() / 2 + 0.6) wall(z); kc.clearRect(0, 0, 760, 760); if (!S.k0){ S.k0 = 1; gl.tex('K', K); }
      if (S.f > 1.5 && !I.out){ I.out = true; el.classList.add('out', 'fast'); setTimeout(() => introEnd(false), 360); } return;
    }
    S.ex = kx; S.ey = ky;
  };
  S.last = performance.now(); I.raf = requestAnimationFrame(frame);
}

/* ================= 11b. the portal: a circle drawn with the finger on the map opens onto the Mondo 616 ================= */
// is the end of the path a circle? (screen pixels; needs a closed, round, quick turn)
function ptLoop(P){
  const n = P.length, e = P[n - 1], mx = Math.min(innerWidth, innerHeight) * 0.47; let a = 0, hot = 0;
  for (let i = n - 2; i > 0; i--){
    const p = P[i - 1], q = P[i], r = P[i + 1]; let d = Math.atan2(r[1] - q[1], r[0] - q[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]); d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > 1.5) break; a += d;
    if (e[2] - p[2] > 4200 || Math.abs(a) > 8) break; const A = Math.abs(a); if (A < 2.8) continue;
    let x = 0, y = 0, m = n - i + 1; for (let k = i - 1; k < n; k++){ x += P[k][0]; y += P[k][1]; } x /= m; y /= m; let R = 0, v = 0; for (let k = i - 1; k < n; k++) R += Math.hypot(P[k][0] - x, P[k][1] - y) / m; for (let k = i - 1; k < n; k++) v += Math.abs(Math.hypot(P[k][0] - x, P[k][1] - y) - R) / m;
    if (R < 38 || R > mx || v / R > 0.24) continue; hot = Math.max(hot, A); if (A > 5 && Math.hypot(e[0] - p[0], e[1] - p[1]) < R * 0.8) return { x, y, r: R };
  }
  return { hot };
}
function ptMove(e){
  const P = PT.path, l = P[P.length - 1]; if (!l) return; if (Math.hypot(e.clientX - l[0], e.clientY - l[1]) < 11) return; P.push([e.clientX, e.clientY, performance.now()]); if (P.length > 220) P.shift(); if (P.length < 10) return;
  const c = ptLoop(P); if (c.r){ PT.path = []; drag = null; stage.classList.remove('panning'); stopMotion(); ptOpen(c.x, c.y, c.r); return; }
  if (c.hot > 3.4){ PT.hot = performance.now(); ptSpark(e.clientX, e.clientY, Math.atan2(l[1] - e.clientY, l[0] - e.clientX), 4, 150); ptGo(); }
}
function ptSpark(x, y, a, n, v){ if (reduced()) return; for (let i = 0; i < n; i++){ const q = a + (Math.random() - 0.5) * 1.1, s = v * (0.4 + Math.random()); PT.sp.push([x, y, Math.cos(q) * s, Math.sin(q) * s - 20, 1, 1.1 + Math.random() * 1.6]); } if (PT.sp.length > 420) PT.sp.splice(0, PT.sp.length - 420); }
function ptCv(){
  if (PT.cv) return PT.cv; const c = PT.cv = document.createElement('canvas'); c.id = 'ddPt'; c.setAttribute('role', 'button'); c.setAttribute('aria-label', 'Portale per il Mondo 616'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:190;pointer-events:none;touch-action:none;transition:opacity .45s'; document.body.append(c);
  c.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); const p = PT.p; if (!p || p.go || performance.now() - p.t0 < 350) return; if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < p.r + 18) ptEnter(); else p.bye = true; });
  for (const t of ['pointermove', 'pointerup', 'touchstart', 'click', 'wheel']) c.addEventListener(t, e => e.stopPropagation(), { passive: true });
  return c;
}
async function ptOpen(x, y, r){
  if (PT.p || DP) return; const c = ptCv(), p = PT.p = { x, y, r: Math.max(r, 56), o: 0, z: 0, t0: performance.now() }; p.r0 = p.r; c.style.opacity = 1; c.style.pointerEvents = 'auto'; if (navigator.vibrate) navigator.vibrate(35); ptGo(); needMondi().catch(() => {});
  try { if (!PT.gl){ PT.gl = new DdGl(document.createElement('canvas')); } await PT.gl.terra(); p.ok = true; } catch (e){ console.error(e); p.ok = true; p.no = true; }
  if (PT.p === p) toast('Toccalo per passarci attraverso');
}
function ptEnter(){ const p = PT.p; p.go = performance.now(); $('#toast').hidden = true; ptGo(); }
async function ptPass(p){ // the screen is all Earth: underneath, the Mondo 616 opens
  p.on = true; try { await needMondi(); await w6Open(); } catch (e){ console.error(e); toast('Il Mondo 616 non si è aperto: riprova'); }
  PT.cv.style.opacity = 0; PT.cv.style.pointerEvents = 'none'; setTimeout(() => { if (PT.p === p) ptEnd(); }, 480);
}
function ptEnd(){ PT.p = null; PT.sp = []; if (PT.gl){ PT.gl.free(); PT.gl = null; } const c = PT.cv; c.style.pointerEvents = 'none'; c.getContext('2d').clearRect(0, 0, c.width, c.height); }
function ptGo(){ if (!PT.raf){ PT.last = performance.now(); PT.raf = requestAnimationFrame(ptTick); } }
function ptTick(now){
  PT.raf = 0; const cv = ptCv(), dt = Math.min(0.05, (now - PT.last) / 1000), d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight, t = now / 1000, p = PT.p; PT.last = now; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)){ cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round';
  if (p){
    if (p.bye || (!p.go && now - p.t0 > 25000)){ p.o -= dt * 2.6; if (p.o <= 0){ ptEnd(); return; } } else p.o = Math.min(1, p.o + dt * (p.ok ? 1.5 : 0.5)); const far = Math.hypot(w, h);
    if (p.go){ p.z = Math.min(1, p.z + dt * 0.95); p.r = p.r0 + (far - p.r0) * Math.pow(p.z, 2.3); const e = 1 - Math.exp(-dt * 3); p.x += (w / 2 - p.x) * e; p.y += (h / 2 - p.y) * e; if (p.z >= 1 && !p.on) ptPass(p); }
    const r = p.r * ddS(0, 1, p.o);
    if (r > 3){
      c.save(); c.beginPath(); c.arc(p.x, p.y, r, 0, 6.2832); c.clip(); c.fillStyle = '#020308'; c.fillRect(0, 0, w, h); const mm = Math.min(w, h), q = Math.min(r, mm * 0.62);
      if (p.ok && !p.no && q < r){ const gl = PT.gl, k = Math.min(d, 1.5), W = Math.round(w * k), H = Math.round(h * k); if (gl.cv.width !== W || gl.cv.height !== H){ gl.cv.width = W; gl.cv.height = H; } gl.draw('solo', { T: t, A: [(p.x - w / 2) / mm, (h / 2 - p.y) / mm, (0.39 + p.z * 0.02) * 2 * q / mm], sA: t * 0.12 + 3.3, ti: 0.35, md: 0, X: DD.x * 0.7, Gr: 0, Z: 1, V: [0, 1], D: 'D', N: 'N' }); c.drawImage(gl.cv, 0, 0, w, h); }
      else if (p.ok && !p.no){ const px = Math.max(64, Math.min(960, Math.round(2 * q * Math.min(d, 1.6)))), gl = PT.gl; if (gl.cv.width !== px || gl.cv.height !== px) gl.cv.width = gl.cv.height = px; gl.draw('solo', { T: t, A: [0, 0, 0.39 + p.z * 0.02], sA: t * 0.12 + 3.3, ti: 0.35, md: 0, X: DD.x * 0.7, Gr: 0, Z: 1, V: [0, 1], D: 'D', N: 'N' }); c.drawImage(gl.cv, p.x - q, p.y - q, 2 * q, 2 * q); } c.restore();
    }
    if (r < far * 0.8){
      c.globalCompositeOperation = TEMA.day ? 'source-over' : 'lighter'; for (let k = 0; k < 3; k++){ c.beginPath(); for (let i = 0; i <= 90; i++){ const a = i / 90 * 6.2832, j = r + Math.sin(a * 9 + t * 13 + k * 2) * 2.5 + Math.sin(a * 23 - t * 21) * 2; i ? c.lineTo(p.x + Math.cos(a) * j, p.y + Math.sin(a) * j) : c.moveTo(p.x + Math.cos(a) * j, p.y + Math.sin(a) * j); } c.strokeStyle = ['#ff7a1a33', '#ff9a3a88', '#fff0c8'][k]; c.lineWidth = [18, 5, 1.8][k]; c.stroke(); } c.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 7; i++){ const a = Math.random() * 6.2832; ptSpark(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, a + 1.35, 1, 170 + r * 0.5); }
    }
  } else if (PT.path.length > 2 && now - PT.hot < 260){ // the trail of a circle that is closing
    const P = PT.path, i0 = Math.max(0, P.length - 60); c.beginPath(); for (let i = i0; i < P.length; i++) i > i0 ? c.lineTo(P[i][0], P[i][1]) : c.moveTo(P[i][0], P[i][1]); c.strokeStyle = '#ff8a2a66'; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#ffe3a8'; c.lineWidth = 2.5; c.stroke();
  }
  c.globalCompositeOperation = TEMA.day ? 'source-over' : 'lighter'; for (const s of PT.sp){ s[4] -= dt * s[5]; if (s[4] <= 0) continue; s[3] += 260 * dt; const x = s[0], y = s[1]; s[0] += s[2] * dt; s[1] += s[3] * dt; c.globalAlpha = s[4]; c.beginPath(); c.moveTo(x - s[2] * 0.03, y - s[3] * 0.03); c.lineTo(s[0], s[1]); c.strokeStyle = s[4] > 0.6 ? '#fff2c9' : '#ff9a3c'; c.lineWidth = 1.2 + s[4] * 1.2; c.stroke(); } PT.sp = PT.sp.filter(s => s[4] > 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (PT.p || PT.sp.length || (PT.path.length && now - PT.hot < 260)) PT.raf = requestAnimationFrame(ptTick);
}
addEventListener('keydown', e => { const p = PT.p; if (!p || p.go) return; if (e.key === 'Escape'){ e.stopImmediatePropagation(); p.bye = true; } else if (e.key === 'Enter'){ e.stopImmediatePropagation(); ptEnter(); } }, true);

/* ================= 11c. folding the map: hold the tag of a universe and the sheet bends until the two places touch ================= */
const foName = t => /^\s*U-?\s*(TRN\s*\d+|\d+)\s*$/.exec(t || '');
function foAt(p){ // the tag (or the branch) of a universe under the finger
  if (!META.ready || CHR.on) return null; const w = s2w(p.x, p.y), m = 15 / view.z; let best = null, bd = 1e9;
  for (const it of doc.items){ if (it.t !== 'text' || it.lh * view.z < 4.5) continue; if (w.x < it.x - m || w.x > it.x + it.w + m || w.y < it.y - m || w.y > it.y + it.h + m) continue; const q = foName(it.txt); if (!q) continue; const b = vbox(it), d = Math.hypot((b[0] + b[2]) / 2 - w.x, (b[1] + b[3]) / 2 - w.y); if (d < bd){ bd = d; best = { uc: q[1].replace(/\s/g, ''), x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 }; } }
  if (!best){ const l = lineNear(p, 13), key = l && META.lineUni.get(l.id), U = key && META.uni.get(key); if (U && U.uc !== '616') best = { uc: U.uc, x: w.x, y: w.y }; }
  return best;
}
function foDest(L){ // where that universe lives on the map; from its home, the farthest place where it shows up again
  const U = [...META.uni.values()].find(u => u.uc === L.uc), inf = U && META.lineInfo.get(U.key), its = inf ? inf.lines.map(id => byId.get(id)).concat(inf.prods.map(i => byId.get(CARDS.prods[i][0]))).filter(Boolean) : [], logo = inf && inf.prods.map(i => byId.get(CARDS.prods[i][0])).filter(Boolean), home = its.length ? unionBox(its) : null;
  const tags = []; for (const it of doc.items){ const q = it.t === 'text' && foName(it.txt); if (q && q[1].replace(/\s/g, '') === L.uc){ const b = vbox(it); tags.push({ x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 }); } }
  const inHome = home && L.x > home.x - 120 && L.x < home.r + 120 && L.y > home.y - 120 && L.y < home.b + 120;
  if (home && !inHome){ const g = logo && logo.sort((a, b) => Math.hypot(a.x - L.x, a.y - L.y) - Math.hypot(b.x - L.x, b.y - L.y))[0]; return g ? { x: g.x + g.w / 2, y: g.y + g.h / 2 } : { x: (home.x + home.r) / 2, y: (home.y + home.b) / 2 }; }
  return tags.filter(t => Math.hypot(t.x - L.x, t.y - L.y) > 500).sort((a, b) => Math.hypot(b.x - L.x, b.y - L.y) - Math.hypot(a.x - L.x, a.y - L.y))[0] || null;
}
async function foStart(L){
  const B = foDest(L), lab = 'U-' + L.uc; if (!B || Math.hypot(B.x - L.x, B.y - L.y) < 60){ toast(`${lab} è solo qui`); return; }
  if (navigator.vibrate) navigator.vibrate(18); const D = Math.hypot(B.x - L.x, B.y - L.y), dir = [(B.x - L.x) / D, (B.y - L.y) / D], pp = dir[0] >= 0 ? [-dir[1], dir[0]] : [dir[1], -dir[0]], M = [(L.x + B.x) / 2, (L.y + B.y) / 2], z2 = clamp(view.z, 0.3, 0.8), W = stageRect.width, H = stageRect.height;
  Object.assign(FO, { st: 'wait', hold: true, X: 0, A: L, B, lab, D, dir, pp, M, W, H, v0: { ...view }, v1: { ...view }, v2: { z: z2, tx: W / 2 - B.x * z2, ty: H / 2 - B.y * z2 }, t: 0, dn: 0, last: performance.now(), tx: null });
  if (reduced()){ FO.st = ''; pushBack(); flyTo(FO.v2, 0); foThread(); return; }
  const hw = D / 2, c = [[-1.22, -0.6], [1.22, -0.6], [-1.22, 0.6], [1.22, 0.6]].map(([a, b]) => [M[0] + (dir[0] * a + pp[0] * b) * hw, M[1] + (dir[1] * a + pp[1] * b) * hw]), x0 = Math.min(...c.map(q => q[0])), y0 = Math.min(...c.map(q => q[1])), x1 = Math.max(...c.map(q => q[0])), y1 = Math.max(...c.map(q => q[1])), mx = COARSE ? 2048 : 3072, sc = Math.min(mx / (x1 - x0), mx / (y1 - y0), 2.4), w = Math.max(8, Math.round((x1 - x0) * sc)), h = Math.max(8, Math.round((y1 - y0) * sc)); FO.box = [x0, y0, w / sc, h / sc];
  try {
    if (!FO.el){ FO.el = document.createElement('div'); FO.el.style.cssText = 'position:absolute;inset:0;z-index:60;pointer-events:none;opacity:0;background:#05060a'; stage.append(FO.el); } FO.el.replaceChildren(); FO.el.style.opacity = 0; FO.el.hidden = false; const cv = document.createElement('canvas'), c2 = document.createElement('canvas'), k = Math.min(devicePixelRatio || 1, COARSE ? 1.7 : 2); for (const q of [cv, c2]){ q.width = Math.round(W * k); q.height = Math.round(H * k); q.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; FO.el.append(q); } FO.k = k; FO.c = c2.getContext('2d'); FO.gl = new DdGl(cv);
    const O = []; for (let i = 0; i < 100; i++) for (let j = 0; j < 8; j++){ const a = i / 50 - 1, b = (i + 1) / 50 - 1, e = j / 4 - 1, f = (j + 1) / 4 - 1; O.push(a, e, b, e, a, f, b, e, b, f, a, f); } FO.ms = FO.gl.mesh(new Float32Array(O), [['aP', 2]]); FO.ms.depth = 1;
    for (let n = 0; n < 4; n++){ while (posterWait) await new Promise(r => setTimeout(r, 60)); const got = await new Promise(res => { posterWait = res; renderer.region({ id: 'poster', s: sc, x: x0, y: y0, w, h }); setTimeout(() => res(null), 6000); }); posterWait = null; if (!got) break; FO.gl.tex('I', got.bmp); FO.tx = true; if (got.bmp.close) got.bmp.close(); if (got.ok || !FO.hold) break; if (FO.st === 'wait'){ FO.st = 'fold'; FO.last = performance.now(); requestAnimationFrame(foTick); } await new Promise(r => setTimeout(r, 350)); if (!FO.st) return; }
    if (!FO.tx) throw new Error('piega'); if (FO.st === 'wait'){ if (!FO.hold){ foEnd(); return; } FO.st = 'fold'; FO.last = performance.now(); requestAnimationFrame(foTick); }
  } catch (e){ console.error(e); foEnd(); pushBack(); flyTo(FO.v2, 900); foThread(); }
}
function foEnd(){ FO.st = ''; if (FO.gl){ FO.gl.free(); FO.gl = null; } if (FO.el){ FO.el.hidden = true; FO.el.replaceChildren(); } schedule(); }
const foN = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, foX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], foD = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function foCam(v, e){ // from flat over the map, exactly as it is on the screen, to the side of the folded sheet
  const { dir, pp, M, D, W, H } = FO, hw = D / 2, fc = 1.5 * H, c = [((W / 2 - v.tx) / v.z - M[0]), ((H / 2 - v.ty) / v.z - M[1])], s0 = (c[0] * dir[0] + c[1] * dir[1]) / hw, q0 = (c[0] * pp[0] + c[1] * pp[1]) / hw, h0 = fc / (v.z * hw), h1 = Math.max(fc * 1.5 / (0.72 * H), fc * 1.2 / (0.98 * W)), k = ddS(0, 0.8, e), o = ddS(0.06, 1, e), sg = dir[0] >= 0 ? 1 : -1;
  const F1 = foN([0.62 * sg, -0.34, -0.72]), F = foN([0, 1, 2].map(i => ddMix([0, -1, 0][i], F1[i], o))), u0 = [-dir[1], 0, -pp[1]], r0 = [dir[0], 0, pp[0]]; let U = [0, 1, 2].map(i => ddMix(u0[i], [0, 1, 0][i], o)); U = foN(U.map((x, i) => x - F[i] * foD(U, F))); let R = foX(F, U); if (foD(R, r0) < 0) R = R.map(x => -x); R = foN(R);
  const dist = Math.exp(ddMix(Math.log(h0), Math.log(h1), k)), ty = 0.5 * ddS(0.3, 1, e), T = [ddMix(s0, 0, k), ty, ddMix(q0, 0, k)]; return { P: T.map((x, i) => x - F[i] * dist), F, U, R, fc, dist };
}
function foPt(s, q, X){ const th = Math.max(X * Math.PI, 0.0004), m = 0.2, k = th / m, o = Math.abs(s) < m / 2 ? s : Math.sign(s) * m / 2, g = k * o; return [Math.sin(g) / k + Math.cos(g) * (s - o), (1 - Math.cos(g)) / k + Math.sin(g) * (s - o), q]; }
function foTick(now){
  if (!FO.st || !FO.gl) return; const dt = Math.min(0.05, Math.max(0.001, (now - FO.last) / 1000)); FO.last = now; FO.t += dt; const S = FO, c = S.c;
  if (S.st === 'fold'){ S.X = clamp(S.X + (S.hold ? dt * 0.52 : -dt * 1.2), 0, 1); if (S.X >= 1){ S.st = 'touch'; S.dn = 0; if (navigator.vibrate) navigator.vibrate(45); } else if (S.X <= 0 && !S.hold){ foEnd(); return; } }
  else if (S.st === 'touch'){ S.dn += dt; if (S.dn > 0.6){ S.st = 'pass'; pushBack(); S.v1 = S.v2; view.z = S.v2.z; view.tx = S.v2.tx; view.ty = S.v2.ty; applyView(); } }
  else if (S.st === 'pass'){ S.X = Math.max(0, S.X - dt * 0.8); if (S.X <= 0){ S.dn += dt; if ((S.dn > 0.75 && frameMiss === 0) || S.dn > 3){ S.st = 'out'; S.out = 1; foThread(); } } }
  else if (S.st === 'out'){ S.out -= dt * 4; if (S.out <= 0){ foEnd(); return; } }
  const e = S.X * S.X * (3 - 2 * S.X), C = foCam(S.v1, e), [bx, by, bw, bh] = S.box, hw = S.D / 2; S.el.style.opacity = S.st === 'out' ? Math.max(0, S.out) : S.st === 'fold' ? ddS(0, 0.07, S.X).toFixed(3) : 1;
  const far = C.dist * 4 + 8, near = Math.max(0.001, C.dist * 0.04), u = [(S.M[0] - bx) / bw, (S.M[1] - by) / bh], R = [S.W, S.H];
  S.gl.draw('solo', { T: S.t, A: [0, 0, 0.0001], sA: 0, ti: 0, md: 0, X: DD.x * 0.5, Gr: 0.2, Z: 0.85, V: [0, 1] }); S.gl.draw('lisc', { R, T: S.t, I: 'I', Co: DD.x > 0.5 ? [0.9, 0.3, 0.16] : [0.25, 0.85, 0.6], Tm: u, Td: [S.dir[0] * hw / bw, S.dir[1] * hw / bh], Tq: [S.pp[0] * hw / bw, S.pp[1] * hw / bh], X: e, Fc: C.fc, Cp: C.P, Cr: C.R, Cu: C.U, Cf: C.F, Nr: near, Fr: far }, S.ms, true);
  const pj = p => { const r = p.map((x, i) => x - C.P[i]), z = foD(r, C.F); return z < near ? null : [S.W / 2 + foD(r, C.R) * C.fc / z, S.H / 2 - foD(r, C.U) * C.fc / z]; }, a = pj(foPt(-1, 0, e)), b = pj(foPt(1, 0, e)), g = S.st === 'touch' ? 1 : S.st === 'pass' ? S.X : ddS(0.8, 1, S.X) * 0.7;
  c.setTransform(S.k, 0, 0, S.k, 0, 0); c.clearRect(0, 0, S.W, S.H); c.lineCap = c.lineJoin = 'round'; const col = DD.x > 0.5 ? '255,150,110' : '150,255,200';
  if (a && b && S.X > 0.25 && S.st !== 'pass' && S.st !== 'out'){ c.globalCompositeOperation = 'lighter'; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, fr = Math.floor(S.t * 14); for (let i = 0; i < 3; i++){ c.beginPath(); c.moveTo(a[0], a[1]); for (let j = 1; j < 14; j++){ const h = Math.sin((fr * 7 + i * 31 + j * 12.9) * 78.233) * 43758.5, o = ((h - Math.floor(h)) - 0.5) * Math.min(46, l * 0.22) * Math.sin(Math.PI * j / 14); c.lineTo(a[0] + dx * j / 14 - dy / l * o, a[1] + dy * j / 14 + dx / l * o); } c.lineTo(b[0], b[1]); c.strokeStyle = `rgba(${col},${0.2 + g * 0.6})`; c.lineWidth = 1 + g * 2; c.stroke(); } c.globalCompositeOperation = 'source-over'; }
  if (S.st === 'touch' && a && b){ const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, q = Math.sin(Math.min(1, S.dn / 0.6) * Math.PI / 2), G = c.createRadialGradient(x, y, 0, x, y, S.H * 0.75 * q + 1); G.addColorStop(0, `rgba(255,252,244,${q})`); G.addColorStop(0.35, `rgba(${col},${0.75 * q})`); G.addColorStop(1, `rgba(${col},0)`); c.fillStyle = G; c.fillRect(0, 0, S.W, S.H); } else if (S.st === 'pass' && S.X > 0){ c.fillStyle = `rgba(240,255,247,${(0.8 * ddS(0.72, 1, S.X)).toFixed(3)})`; c.fillRect(0, 0, S.W, S.H); }
  const an = S.st === 'out' ? Math.max(0, S.out) : S.st === 'pass' ? 1 - ddS(0, 0.4, 1 - S.X) : ddS(0.05, 0.25, S.X); if (an > 0.01) for (const [p, t, dy] of [[a, 'Qui', -26], [b, S.lab, 26]]){ if (!p || S.st === 'touch') continue; c.globalAlpha = an; c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0], p[1], 4, 0, 6.2832); c.fill(); c.strokeStyle = `rgb(${col})`; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1], 10 + 2 * Math.sin(S.t * 5), 0, 6.2832); c.stroke(); c.font = ddUI(16, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.8)'; c.strokeText(t, p[0], p[1] + dy); c.fillStyle = '#fff'; c.fillText(t, p[0], p[1] + dy); c.globalAlpha = 1; }
  requestAnimationFrame(foTick);
}
// the thread behind you: pull it (or tap it) and you are back where you were
function foThread(){ FO.th = { a: FO.A, b: FO.B, v: FO.v0, t0: performance.now() }; schedule(); }
function foKnob(){ // where the thread leaves the screen
  const t = FO.th; if (!t || MV.on || CHR.on || editing) return null; const a = w2s(t.a.x, t.a.y), b = w2s(t.b.x, t.b.y), W = stageRect.width, H = stageRect.height, top = 118, bot = H - 84, L = 34, dx = a.x - b.x, dy = a.y - b.y; if (b.x < 0 || b.x > W || b.y < 0 || b.y > H) return null; let u = 1; if (dx) u = Math.min(u, ((dx > 0 ? W - L : L) - b.x) / dx); if (dy) u = Math.min(u, ((dy > 0 ? bot : top) - b.y) / dy); if (u >= 1 || u < 0.0001) return null; return { x: b.x + dx * u, y: b.y + dy * u, b, a, ang: Math.atan2(dy, dx) };
}
function foGrab(p){ const k = !FO.st && foKnob(); if (!k || Math.hypot(p.x - k.x, p.y - k.y) > 30) return false; FO.th.p = p; schedule(); return true; }
function foPull(p){ if (FO.th){ FO.th.p = p; schedule(); } }
function foBack(){ const t = FO.th; if (!t) return; FO.th = null; if (navigator.vibrate) navigator.vibrate(12); flyTo(t.v, 850); schedule(); }
HOOK.frame.push(now => {
  const t = FO.th; if (!t) return; const k = foKnob(); if (!k) return; const c = mctx2, d = dprNow, q = t.p || k, gr = clamp((now - t.t0) / 500, 0, 1), x = ddMix(k.b.x, q.x, gr), y = ddMix(k.b.y, q.y, gr), red = DD.x > 0.5, col = TEMA.day ? (red ? '186,52,22' : '14,120,84') : red ? '255,140,100' : '120,245,190';
  c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.lineCap = 'round'; c.beginPath(); c.moveTo(k.b.x, k.b.y); c.lineTo(x, y); const ex = [x + Math.cos(k.ang) * 60, y + Math.sin(k.ang) * 60]; c.lineTo(ex[0], ex[1]); c.strokeStyle = `rgba(${col},.22)`; c.lineWidth = 7; c.stroke(); c.strokeStyle = `rgb(${col})`; c.lineWidth = 1.8; c.stroke();
  c.beginPath(); c.arc(x, y, 17, 0, 6.2832); c.fillStyle = TEMA.day ? '#fffaf0' : '#0c1512'; c.fill(); c.strokeStyle = `rgb(${col})`; c.lineWidth = 2; c.stroke(); c.save(); c.translate(x, y); c.rotate(k.ang); c.beginPath(); c.moveTo(-5, -6); c.lineTo(3, 0); c.lineTo(-5, 6); c.moveTo(2, -6); c.lineTo(10, 0); c.lineTo(2, 6); c.lineWidth = 2.2; c.stroke(); c.restore(); c.restore(); if (gr < 1) schedule();
});

/* ================= 12. the panel «Vista della mappa»: themes, the lever's rooms, the opening ================= */
HOOK.lay.push(el => {
  const sc = $('.lp-sc', el); if (!sc) return; const ch = (g, o, cur) => o.map(([k, t]) => `<button class="fch${cur === k ? ' on' : ''}" data-dt="${g}" data-k="${k}" aria-pressed="${cur === k}">${t}</button>`).join(''), gg = Math.min(364, Math.max(0, Math.floor((Date.now() - Date.UTC(2026, 11, 18)) / 864e5)));
  sc.insertAdjacentHTML('afterbegin', `<h5>Doomsday</h5><div class="lp-g"><span>Tema</span><div>${ch('tema', [['anno', 'Un anno verso l\'oro'], ['destino', 'Destino'], ['oro', 'God Emperor'], ['classico', 'Classico']], TEMA.id)}</div></div>${TEMA.id === 'anno' ? `<p class="lp-n">Giorno ${gg} di 364: il verde vira piano verso l'oro, fino a Secret Wars.</p>` : ''}
    <div class="lp-g"><span>Apertura</span><div>${ch('aper', [['alt', 'A turno'], ['inc', 'Incursione'], ['cap', 'Capsula'], ['bang', 'Big bang'], ['no', 'Nessuna']], introPref())}</div></div>
    <div class="lp-tg"><label><input type="checkbox" data-dweb${DD.web ? ' checked' : ''}><span><b>La ragnatela</b><small>un filo da ogni universo del film fino a Doomsday: pizzicalo</small></span></label></div>
    <div class="lp-row"><button class="lp-b" data-dr="vetro">Sala dei trofei</button><button class="lp-b" data-dr="bw">Battleworld</button><button class="lp-b" data-dr="stark">Le facce di Stark</button><button class="lp-b" data-dr="cielo">L'altra Terra in cielo</button><button class="lp-b" data-dr="portale">Portale</button></div><p class="lp-n">Il portale si apre anche disegnando un cerchio col dito sulla mappa: dentro c'è il Mondo 616. Tieni premuta la targhetta di un universo (per esempio U-828 sotto Doomsday) e la mappa si piega fin lì.</p>`);
});
$('#layP').addEventListener('click', e => {
  const b = e.target.closest('[data-dt],[data-dr]'); if (!b) return; e.stopImmediatePropagation();
  if (b.dataset.dr === 'portale'){ closeLayP(); if (!MV.on) ptOpen(innerWidth / 2, innerHeight * 0.42, Math.min(innerWidth, innerHeight) * 0.3); else toast('Il portale si apre dalla mappa'); return; }
  if (b.dataset.dr){ ddPlay(b.dataset.dr); return; }
  if (b.dataset.dt === 'tema') setTema(b.dataset.k, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2); else { store.set(APERKEY, b.dataset.k); renderLayP(); }
}, true);
$('#layP').addEventListener('change', e => { if (e.target.matches('[data-dweb]')){ closeLayP(); ddWebSet(e.target.checked); } }, true);
HOOK.tema.push(() => { ddNoise = null; DD.key = ''; ddLevUi(); });
HOOK.meta.push(() => { DD.key = ''; });
ddLevUi(); schedule();
// the first time, the lever says hello
if (!store.get('stl-leva-v1')){ const w = setInterval(() => { if (p1Busy() || !revealed || editing || !$('#cardWrap').hidden) return; clearInterval(w); store.set('stl-leva-v1', '1'); ddLev.classList.add('open'); setTimeout(() => ddLev.classList.remove('open'), 3600); toast('Nuova: la leva di Doomsday. Abbassala'); }, 1500); }
