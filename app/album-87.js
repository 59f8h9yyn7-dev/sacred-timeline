'use strict';
/* Sacred Timeline — l'album delle varianti (richiesta dell'utente, 25/12/2026). Script classico: usa le variabili di index.html, arriva con needApp('album').
   Un raccoglitore di carte collezionabili da sfogliare (carte moderne: richiesta dell'utente, 26/12/2026): un capitolo per universo in ordine numerico, dentro un blocco per il titolo in cui ognuno compare per la prima volta,
   carte numerate da 1 in ogni universo. Toccata, una carta si prende in mano (CV: si inclina, si gira, foglio olografico in WebGL) e da lì si apre il suo fascicolo; la foto è quella del fascicolo (doc.cardPhotos), niente dati in più. */
const AL = { on: false, el: null, U: [], P: [], at: 0, pos: null, dirty: true, leaf: null, q: '', open: new Set(), ph: new Map(), size: '' };
const ALKEY = 'stl-album-v1';

document.head.insertAdjacentHTML('beforeend', `<style>
#al{position:absolute;inset:0;z-index:59;display:flex;flex-direction:column;overflow:hidden;color:#f7ead8;font-family:var(--font-ui);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;
  --pp:#1b1512;--ik:#f7ead8;--ik2:#b9a48d;--or:#ff8a3c;--type:"Courier Prime","Courier New",Courier,monospace;background:#0b0807}
#al[hidden]{display:none}
.al-top,.al-bar{flex:none;display:flex;align-items:center;gap:10px;padding:0 12px}
.al-top{padding-top:max(8px,env(safe-area-inset-top,0px));padding-bottom:6px;justify-content:space-between}
.al-top b{font:800 21px/1 var(--font-display);letter-spacing:.04em;text-transform:uppercase}
.al-bar{padding-top:8px;padding-bottom:max(10px,env(safe-area-inset-bottom,0px));justify-content:space-between}
.al-bar>div{display:flex;align-items:center;gap:8px}.al-bar span{min-width:92px;text-align:center;font:600 14px/1 var(--font-ui);font-variant-numeric:tabular-nums}
.al-b{height:44px;min-width:44px;padding:0 18px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:12px;border:1px solid rgba(247,234,216,.24);background:#211914;color:inherit;font:600 15px/1 var(--font-ui)}
.al-b{white-space:nowrap}.al-b.r{padding:0;width:44px}#cv .al-b:not(.r){padding:0 14px}#al:focus,#cv:focus{outline:none}.al-b.p{background:var(--or);border-color:var(--or);color:#241002}.al-b:disabled{opacity:.32}
.al-bk{position:relative;flex:1;min-height:0;width:min(600px,calc(100% - 16px));margin:0 auto;perspective:1700px;touch-action:pan-y}
.al-pg{position:absolute;inset:0;transform-origin:0 50%;transform-style:preserve-3d;-webkit-transform-style:preserve-3d}
.al-f{position:absolute;inset:0;overflow:hidden;border-radius:4px 14px 14px 4px;color:var(--ik);backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;padding:10px 14px 8px;
  background:linear-gradient(90deg,#000 0,rgba(0,0,0,.25) 9px,rgba(255,220,180,.09) 10px,transparent 22px),linear-gradient(155deg,#2a201a,var(--pp) 45%,#120e0c);box-shadow:inset 0 0 0 1px rgba(255,220,180,.1)}
.al-r{position:absolute;inset:0;border-radius:14px 4px 4px 14px;transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;background:linear-gradient(270deg,#000,transparent 30px),#1a1411}
.al-sh{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;border-radius:4px 14px 14px 4px}
.al-hd,.al-ft{flex:none;height:20px;display:flex;justify-content:space-between;gap:10px;font:700 12px/20px var(--type);color:var(--ik2);white-space:nowrap}
.al-hd span:first-child{overflow:hidden;text-overflow:ellipsis}.al-ft{margin-top:auto}
.al-ch{flex:none;height:84px;margin:4px 0 8px;display:flex;align-items:center;gap:14px;border-bottom:2px solid var(--u)}
.al-ch .cd-seal{flex:none;width:62px;height:62px;color:var(--u)}.cd-seal text{font:700 6px/1 var(--type);fill:currentColor}
.al-ch div{min-width:0;flex:1}.al-ch b{display:block;font:800 36px/1 var(--font-display);letter-spacing:.01em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.al-ch small{display:block;margin-top:4px;font:600 14px/1.2 var(--font-ui);color:var(--ik2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.al-ti{flex:none;height:26px;margin-bottom:6px;display:flex;align-items:center;gap:8px}
.al-ti b{flex:1;min-width:0;font:800 18px/1 var(--font-display);letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.al-ti span{flex:none;font:700 12px/1 var(--type);color:var(--ik2)}
.al-gr{flex:none;display:grid;grid-template-columns:repeat(3,var(--iw));justify-content:space-between;gap:8px 0;margin-bottom:8px}
/* la carta */
.ca{position:relative;display:block;width:var(--iw);height:var(--ih);padding:0;border:0;border-radius:calc(var(--iw)*.065);background:none;color:#fff;text-align:left;font-size:calc(var(--iw)*.125);--e:#8d8782;-webkit-tap-highlight-color:transparent}
.ca>span{position:absolute;inset:0;overflow:hidden;border-radius:inherit}
.ca.ok{background:linear-gradient(135deg,color-mix(in srgb,var(--u) 80%,#fff),#2a2623 40%,var(--u));box-shadow:0 4px 10px rgba(0,0,0,.6)}
.ca.ok>.in{inset:.26em;border-radius:calc(var(--iw)*.045);background:#111}
.ca.ok.t2{background:linear-gradient(130deg,#fff,#7f8a94 22%,#e9f0f5 45%,#69747d 70%,#f4f8fb)}
.ca.ok.t3{background:linear-gradient(130deg,#ff9ad0,#ffe58a 20%,#8effc0 40%,#7cc7ff 60%,#c79bff 80%,#ff9ad0)}
.ca.ok.t4{background:conic-gradient(from 40deg,#6b2cff,#21d4ff,#fff,#ff3fb4,#6b2cff 60%,#21d4ff,#ff3fb4,#6b2cff)}
.ca.ok.t5{background:conic-gradient(from 20deg,#8a5a10,#ffe9a0,#c88a1c,#fff6cf,#a86d12,#ffdc7a,#8a5a10,#fff0b8,#8a5a10)}
.ca .in img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ca .in::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.3),transparent 22%,transparent 55%,rgba(0,0,0,.88))}
.ca .fo{position:absolute;inset:-60%;pointer-events:none;mix-blend-mode:overlay;opacity:.5;animation:alfo 7s ease-in-out infinite alternate}
.ca.t3 .fo{opacity:.6}.ca.t4 .fo{opacity:.75}.ca.t5 .fo{mix-blend-mode:screen;opacity:.36}
.ca.t1 .fo,.ca.t2 .fo{background:linear-gradient(115deg,transparent 44%,rgba(255,255,255,.55) 50%,transparent 56%)}
.ca.t3 .fo{background:repeating-linear-gradient(115deg,rgba(255,60,150,.55) 0,rgba(255,220,80,.5) 7%,rgba(70,255,170,.5) 13%,rgba(60,150,255,.55) 20%,rgba(255,60,150,.55) 27%)}
.ca.t4 .fo{background:radial-gradient(circle at 30% 40%,rgba(80,230,255,.8),transparent 22%),radial-gradient(circle at 62% 62%,rgba(255,70,190,.8),transparent 24%),radial-gradient(circle at 70% 28%,rgba(140,90,255,.8),transparent 20%),repeating-linear-gradient(60deg,transparent 0 4%,rgba(255,255,255,.18) 5%,transparent 6%)}
.ca.t5 .fo{background:repeating-linear-gradient(115deg,transparent 0 9%,rgba(255,200,70,.75) 14%,rgba(255,250,210,.9) 16%,rgba(255,170,40,.6) 19%,transparent 25%)}
@keyframes alfo{from{transform:translate3d(-17%,-6%,0)}to{transform:translate3d(17%,6%,0)}}
.ca .nm{position:absolute;z-index:2;left:.6em;right:.5em;bottom:.5em;inset-block-start:auto;border-radius:0;overflow:visible}
.ca .nm b,.ca .nm i{display:block;overflow:hidden;text-overflow:ellipsis;font-style:normal}
.ca .nm b{font:800 1.06em/1 var(--font-display);letter-spacing:.01em;text-transform:uppercase;max-height:2em;text-wrap:balance}
.ca .nm i{margin-top:.15em;font:600 .74em/1.15 var(--font-ui);white-space:nowrap;opacity:.86}
.ca .nu{position:absolute;z-index:2;inset:.5em auto auto .6em;border-radius:0;font:800 1.05em/1 var(--font-display);text-shadow:0 1px 3px #000}
.ca .ra{position:absolute;z-index:2;inset:.62em .6em auto auto;border-radius:0;overflow:visible;display:flex;gap:.24em;filter:drop-shadow(0 1px 1px #000)}
.ca .ra i,.cv-ra i{width:.4em;height:.4em;transform:rotate(45deg);background:var(--rc)}
.t1{--rc:#c9c2ba}.t2{--rc:#e4f1fb}.t3{--rc:#7fe3ff}.t4{--rc:#e07bff}.t5{--rc:#ffd257}
.ca.no{background:color-mix(in srgb,var(--u) 10%,#14100e);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--u) 50%,transparent)}
.ca.no .sv{color:color-mix(in srgb,var(--u) 30%,#14100e);background:radial-gradient(80% 50% at 50% 48%,color-mix(in srgb,var(--u) 20%,transparent),transparent)}
.ca.no .sv svg{position:absolute;left:19%;top:21%;width:62%;height:50%;fill:currentColor;stroke:none}
.ca.no .nm{color:#e9dccb}.ca.no .nu{color:var(--u)}.ca.no .ra{opacity:.7}
.ca.new{animation:alstick .55s cubic-bezier(.2,.9,.3,1.2)}@keyframes alstick{from{transform:scale(1.45) rotate(-8deg);opacity:0}}
.ca.hit{outline:3px solid var(--or);outline-offset:2px}.ca.away{visibility:hidden}
/* copertina */
.al-cv{align-items:center;justify-content:space-between;text-align:center;padding:26px 22px 24px;background:linear-gradient(90deg,#000 0,rgba(0,0,0,.25) 12px,rgba(255,220,180,.12) 13px,transparent 28px),radial-gradient(75% 42% at 50% 34%,#8a3c0e,#2a1409 62%,#120a06)}
.al-cv h2{margin:0;font:800 clamp(38px,12vw,58px)/.92 var(--font-display);text-transform:uppercase;letter-spacing:.005em}
.al-fan{position:relative;width:100%;height:calc(var(--ih)*1.12);--iw:var(--fw);--ih:var(--fh);height:calc(var(--fh)*1.12)}
.al-fan .ca{position:absolute;left:calc(50% - var(--iw)/2);top:4%;transform-origin:50% 120%}
.al-fan .ca:nth-child(1){transform:rotate(-15deg)}.al-fan .ca:nth-child(2){transform:rotate(15deg)}.al-fan .ca:nth-child(3){transform:translateY(-3%)}
.al-tot{width:100%;max-width:330px}.al-tot p{margin:0 0 8px;font:600 15px/1.3 var(--font-ui)}
.al-tot dl{margin:0;display:grid;gap:5px}.al-tot dl div{display:grid;grid-template-columns:96px 1fr 74px;gap:10px;align-items:center;font:600 13px/1.2 var(--font-ui);text-align:left}
.al-tot dt{color:var(--rc)}.al-tot dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}.al-tot u{height:5px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden}.al-tot u i{display:block;height:100%;background:var(--rc)}
.al-cv .go{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
/* indice */
.al-ix h2{flex:none;margin:2px 0 8px;font:800 30px/1 var(--font-display);text-transform:uppercase}
.al-ix input{flex:none;height:44px;width:100%;margin-bottom:6px;padding:0 14px;border-radius:12px;border:1px solid rgba(247,234,216,.28);background:#0e0a08;color:var(--ik);font:500 16px/1 var(--font-ui);-webkit-user-select:text;user-select:text}
.al-ix input::placeholder{color:var(--ik2)}
.al-sc{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.al-sc h3{margin:14px 0 4px;font:700 14px/1.2 var(--font-ui);color:var(--or)}
.al-u{display:flex;align-items:stretch;border-bottom:1px solid rgba(247,234,216,.12)}
.al-u button,.al-l{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;padding:5px 0;border:0;background:none;color:inherit;text-align:left;min-width:0}
.al-u .x{flex:none;width:44px;justify-content:center;color:var(--ik2)}.al-u .x svg{width:18px;height:18px;transition:transform .2s}.al-u .x[aria-expanded=true] svg{transform:rotate(90deg)}
.al-u b{flex:none;width:86px;font:800 20px/1 var(--font-display);color:var(--u);overflow:hidden;text-overflow:ellipsis}
.al-u span,.al-l span{flex:1;min-width:0;font:600 14px/1.2 var(--font-ui)}.al-u em,.al-l em{flex:none;font:600 13px/1 var(--font-ui);font-style:normal;font-variant-numeric:tabular-nums;color:var(--ik2)}
.al-l{padding-left:14px;min-height:40px;border-bottom:1px solid rgba(247,234,216,.08)}.al-l span small{display:block;font-weight:500;font-size:12.5px;color:var(--ik2)}
.al-no{padding:18px 4px;font:600 15px/1.4 var(--font-ui)}
/* la carta in mano */
#cv{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:space-between;touch-action:none;background:radial-gradient(70% 45% at 50% 44%,color-mix(in srgb,var(--u) 62%,#0b0807),#070504 82%);animation:cfade .2s ease-out}
.cv-t{align-self:stretch;display:flex;align-items:center;justify-content:space-between;padding:max(8px,env(safe-area-inset-top,0px)) 12px 0 16px}
.cv-ra{display:flex;align-items:center;gap:7px;font:700 16px/1 var(--font-ui);color:var(--rc)}.cv-ra span{display:flex;gap:5px;font-size:19px;padding:0 4px}
.cv-s{flex:1;align-self:stretch;min-height:0;display:grid;place-items:center;perspective:1100px;cursor:grab}
.cv-c{position:relative;width:var(--cw);height:calc(var(--cw)*1.4);transform-style:preserve-3d;-webkit-transform-style:preserve-3d;will-change:transform;font-size:calc(var(--cw)*.05)}
.cv-f,.cv-b{position:absolute;inset:0;border-radius:calc(var(--cw)*.055);overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:#15100d}
.cv-f canvas,.cv-f>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cv-f .sv{position:absolute;inset:0;color:color-mix(in srgb,var(--u) 34%,#0d0a09)}.cv-f .sv svg{position:absolute;left:18%;top:21%;width:64%;height:48%;fill:currentColor;stroke:none}
.cv-f .nu{position:absolute;left:.68em;top:.6em;font:800 2em/1 var(--font-display);text-shadow:0 1px 6px #000}
.cv-f .un{position:absolute;right:1.35em;top:1.3em;font:700 1em/1 var(--font-ui);text-shadow:0 1px 6px #000}
.cv-f .nm{position:absolute;left:1.35em;right:1.35em;bottom:1.25em;will-change:transform}
.cv-f .nm b{display:block;font:800 2.7em/.92 var(--font-display);text-transform:uppercase;letter-spacing:.005em;text-shadow:0 2px 12px rgba(0,0,0,.8);overflow-wrap:anywhere}
.cv-f .nm i{display:block;margin-top:.35em;font:700 1.12em/1.15 var(--font-ui);font-style:normal;color:var(--rc);text-shadow:0 1px 6px #000}
.cv-f .nm small{display:block;margin-top:.5em;font:600 .86em/1.2 var(--font-ui);opacity:.86;text-shadow:0 1px 5px #000}
.cv-b{transform:rotateY(180deg);padding:1.4em 1.35em 1.1em;display:flex;flex-direction:column;color:#f7ead8;background:radial-gradient(90% 50% at 50% 0,color-mix(in srgb,var(--u) 45%,#1a120d),#120d0a 80%);box-shadow:inset 0 0 0 .32em var(--rc),inset 0 0 0 .4em #000}
.cv-b header{display:flex;align-items:center;gap:.8em}.cv-b .cd-seal{flex:none;width:3.6em;height:3.6em;color:var(--rc)}
.cv-b header b{display:block;font:800 1.65em/1 var(--font-display);text-transform:uppercase}.cv-b header small{display:block;margin-top:.25em;font:600 .86em/1.2 var(--font-ui);color:#d3c1ab}
.cv-n{display:grid;grid-template-columns:repeat(3,1fr);margin:.9em 0 .5em;text-align:center}.cv-n b{display:block;font:800 2em/1 var(--font-display);color:var(--rc)}.cv-n span{font:600 .78em/1.2 var(--font-ui);color:#d3c1ab}
.cv-b dl{margin:0;font:600 .88em/1.25 var(--font-ui)}.cv-b dl div{display:grid;grid-template-columns:6.4em 1fr;gap:.5em;padding:.38em 0;border-top:1px solid rgba(247,234,216,.15)}.cv-b dt{color:#d3c1ab}.cv-b dd{margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cv-b p{margin:.35em 0 0;padding-top:.6em;border-top:1px solid rgba(247,234,216,.15);font:500 .88em/1.38 var(--font-ui);display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}
.cv-b footer{margin-top:auto;display:flex;justify-content:space-between;font:700 .8em/1 var(--type);color:#d3c1ab}
.cv-fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;border-radius:inherit}
.cv-a{align-self:stretch;display:grid;gap:10px;justify-items:center;padding:0 12px max(14px,env(safe-area-inset-bottom,0px))}
.cv-a p{margin:0;min-height:20px;font:500 14px/20px var(--font-ui);color:#d3c1ab}.cv-a>div{display:flex;gap:8px;align-items:center;justify-content:center}
#al :focus-visible{outline:3px solid #ffb469;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.ca .fo{animation:none}.ca.new{animation:none}}
</style>`);

/* ---- capitoli: universi con un numero, poi i codici provvisori (TRN), poi chi un numero non ce l'ha ---- */
const AL_GR = ['Universi numerati', 'Codici provvisori', 'Senza numero'];
const AL_NM = { TVA: 'Time Variance Authority', VUOTO: 'Il Vuoto', LOGAN: 'Varianti di Logan', CORPS: 'Deadpool Corps', KANG: 'Consiglio dei Kang', Q: 'Regno Quantico', '∞': 'Multiverso e Quinta parete', '?': 'Origine ignota', '2012': 'Ramo del 2012', '2014': 'Ramo del 2014', '1868': 'Ramo del 1868', 616: 'Sacra Linea Temporale' };
const AL_CD = { VUOTO: 'Vuoto', CORPS: 'Corps', '∞': '∞', '?': '?', REALE: 'Reale' };
const alKind = u => AL_NM[u] && u !== '616' ? 2 : /^\d+$/.test(u) ? 0 : /^TRN\d+$/.test(u) ? 1 : 2;
const alHead = U => U.g === 0 ? 'Terra-' + U.uc : U.g === 1 ? U.uc : U.nm;
function alBuild(){
  const M = new Map(), D = pi => CARDS.prods[pi][2];
  CARDS.cards.forEach((c, ci) => {
    if (!c || !c.ap || !c.ap.length) return; let a = null; for (const x of c.ap) if (CARDS.prods[x[0]] && (!a || D(x[0]) < D(a[0]))) a = x; if (!a) return;
    const uc = String(c.uc || '616'); let U = M.get(uc); if (!U) M.set(uc, U = { uc, g: alKind(uc), us: new Map(), T: new Map(), L: [] });
    U.us.set(c.us, (U.us.get(c.us) || 0) + 1); let T = U.T.get(a[0]); if (!T) U.T.set(a[0], T = []);
    // gli elenchi sopra il logo hanno i protagonisti in fondo
    const it = byId.get(a[1]), lg = byId.get(CARDS.prods[a[0]][0]), up = it && lg && it.y + it.h / 2 < lg.y;
    T.push({ ci, w: /f/.test(a[3]) ? 0 : /[nc]/.test(a[3]) ? 1 : 2, y: it ? (up ? -it.y : it.y) : 0, r: up ? -a[2] : a[2] });
  });
  AL.U = [...M.values()].sort((a, b) => a.g - b.g || (a.g < 2 ? +a.uc.replace(/\D/g, '') - +b.uc.replace(/\D/g, '') : alNm(a).localeCompare(alNm(b), 'it')));
  AL.pos = new Map();
  AL.U.forEach((U, ui) => { U.nm = alNm(U); U.T = [...U.T].sort((a, b) => D(a[0]).localeCompare(D(b[0])) || a[0] - b[0]).map(([pi, L]) => { L.sort((a, b) => a.w - b.w || a.y - b.y || a.r - b.r); return { pi, L: L.map(x => { U.L.push(x.ci); AL.pos.set(x.ci, [ui, U.L.length]); return x.ci; }) }; }); });
  AL.dirty = false; AL.size = ''; AL.tier = new Map();
}
function alNm(U){
  if (AL_NM[U.uc]) return AL_NM[U.uc]; const s = [...U.us].sort((a, b) => b[1] - a[1])[0][0] || '', n = s.replace(/^Terra-\S+(?: · )?/, '').replace(new RegExp(' · ' + U.uc + '$'), '');
  if (n) return n; let pi = null; for (const k of U.T instanceof Map ? U.T.keys() : U.T.map(t => t.pi)) if (pi == null || CARDS.prods[k][2] < CARDS.prods[pi][2]) pi = k; return pi == null ? '' : CARDS.prods[pi][1];
}
/* ---- rarità: quante volte lo si vede e quante versioni ne esistono nell'archivio; dipende solo dai fascicoli ---- */
const AL_RA = ['', 'Comune', 'Non comune', 'Rara', 'Epica', 'Leggendaria'], AL_RP = ['', 'Comuni', 'Non comuni', 'Rare', 'Epiche', 'Leggendarie'];
const alScore = c => { let f = 0, n = 0; for (const a of c.ap || []) a[3] === 'f' ? f++ : n++; return Math.min(f, 10) * 2 + Math.min(n, 10) * 0.5 + Math.min((c.ov || []).length, 36) * 0.55 + (c.a ? 2 : 0); };
function alTier(ci){ let t = AL.tier.get(ci); if (!t){ const s = alScore(CARDS.cards[ci]); AL.tier.set(ci, t = s >= 27 ? 5 : s >= 19 ? 4 : s >= 11 ? 3 : s >= 5 ? 2 : 1); } return t; }
function alCol(c){ const U = META.uni && META.uni.get(uniKey(c)); let h = (U && U.color) || '#ff8a3c'; if (!/^#[0-9a-f]{6}$/i.test(h)) h = '#ff8a3c'; const [R, G, B] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), l = R * 0.3 + G * 0.6 + B * 0.1; if (l > 105) return h; const k = (105 - l) / (255 - l); return '#' + [R, G, B].map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join(''); }
const alGems = t => '<i></i>'.repeat(t);
const alPh = ci => doc.cardPhotos && doc.cardPhotos[CARDS.cards[ci].id];
const alHas = L => { let n = 0; for (const ci of L) if (alPh(ci)) n++; return n; };

/* ---- pagine: quante righe ci stanno dipende dallo schermo ---- */
function alPages(){
  const b = $('.al-bk', AL.el), W = b.clientWidth, H = b.clientHeight, sz = W + 'x' + H; if (sz === AL.size || !W) return false; AL.size = sz;
  const TI = 32, CH = 98, G = 8, room = H - 18 - 40, cw = (W - 28 - 16) / 3; let n = 1; while (n < 5 && (room - TI) / (n + 1) - G >= Math.min(cw, 118) * 1.4 * 0.95) n++;
  const ih = Math.floor(Math.min(cw * 1.4, (room - TI) / n - G)), RH = ih + G; AL.iw = Math.floor(ih / 1.4);
  const fh = Math.min(H * 0.33, 250); for (const [k, v] of [['ih', ih], ['iw', AL.iw], ['fh', fh], ['fw', fh / 1.4]]) AL.el.style.setProperty('--' + k, v + 'px'); AL.P = [{ t: 'cv' }, { t: 'ix' }];
  AL.U.forEach((U, ui) => {
    let p = null, left = 0; const nu = () => { p = { t: 'p', ui, first: !p, B: [] }; AL.P.push(p); left = room - (p.first ? CH : 0); }; nu(); U.p = AL.P.length - 1;
    for (const T of U.T){
      let i = 0; while (i < T.L.length){ if (left < TI + RH && p.B.length) nu(); left -= TI; const r = Math.max(1, Math.floor(left / RH)), L = T.L.slice(i, i + r * 3); if (!i) T.p = AL.P.length - 1; p.B.push({ pi: T.pi, more: i > 0, L }); i += L.length; left -= Math.ceil(L.length / 3) * RH; }
    }
  });
  return true;
}
const alPageOf = ci => AL.P.findIndex(p => p.B && p.B.some(b => b.L.includes(ci)));
function alSt(ci){
  const c = CARDS.cards[ci], ph = alPh(ci), n = AL.pos.get(ci)[1], t = alTier(ci), was = AL.ph.get(ci), nw = AL.ph.has(ci) && ph && was !== ph; AL.ph.set(ci, ph);
  return `<button type="button" class="ca t${t} ${ph ? 'ok' : 'no'}${nw ? ' new' : ''}" style="--u:${alCol(c)}" data-al="card" data-i="${ci}" aria-label="Carta ${n}, ${esc(c.n)}${c.a ? ', ' + esc(c.a) : ''}, ${AL_RA[t].toLowerCase()}${ph ? '' : ', senza foto'}">${ph ? `<span class="in"><img src="${esc(srcFor(ph))}" alt="" draggable="false" decoding="async" style="${cropCss(ph)}"></span><span><span class="fo"></span></span>` : '<span class="sv"><svg viewBox="0 0 60 64" aria-hidden="true"><use href="#i-person"/></svg></span>'}<span class="nu">${n}</span><span class="ra">${alGems(t)}</span><span class="nm"><b>${esc(c.n.replace(/\s*["“][^"”]+["”]\s*/, ' ').trim())}</b>${c.a ? `<i>${esc(c.a)}</i>` : ''}</span></button>`;
}
function alFace(k){
  const p = AL.P[k]; if (p.t === 'cv'){
    const all = [...AL.pos.keys()], got = all.filter(alPh), s = store.get(ALKEY), back = s && CARDS.cards.findIndex(c => c.id === s), bp = back >= 0 && AL.pos.has(back) ? alPageOf(back) : -1, N = x => x.toLocaleString('it-IT'), T = [5, 4, 3, 2, 1].map(t => [t, got.filter(ci => alTier(ci) === t).length, all.filter(ci => alTier(ci) === t).length]);
    const seen = new Set(), top = got.map(ci => [ci, alScore(CARDS.cards[ci])]).sort((a, b) => b[1] - a[1]).filter(([ci]) => { const n = CARDS.cards[ci].n; return !seen.has(n) && seen.add(n); }).slice(0, 12).map(x => x[0]); if (!AL.fan || AL.fan.some(ci => !alPh(ci))) AL.fan = top.sort(() => Math.random() - 0.5).slice(0, 3);
    return `<div class="al-f al-cv"><h2>Archivio delle varianti</h2><div class="al-fan">${AL.fan.map(alSt).join('')}</div><div class="al-tot"><p>${N(got.length)} carte su ${N(all.length)}, da ${AL.U.length} universi</p><dl>${T.map(([t, a, b]) => `<div class="t${t}"><dt>${AL_RP[t]}</dt><u><i style="width:${b ? Math.max(a ? 2 : 0, a / b * 100) : 0}%"></i></u><dd>${N(a)} / ${N(b)}</dd></div>`).join('')}</dl></div><div class="go">${bp > 1 ? `<button class="al-b p" data-al="to" data-p="${bp}">Riprendi da pagina ${bp}</button><button class="al-b" data-al="ix">Indice</button>` : '<button class="al-b p" data-al="ix">Apri la collezione</button>'}</div></div>`;
  }
  if (p.t === 'ix') return `<div class="al-f al-ix"><h2>Indice</h2><input type="search" placeholder="Nome, universo o titolo" aria-label="Cerca nell'album" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(AL.q)}"><div class="al-sc">${alIx()}</div></div>`;
  const U = AL.U[p.ui], h = alHead(U);
  return `<div class="al-f"><div class="al-hd"><span>T.V.A. · ${esc(h)}</span><span>${alHas(U.L)} / ${U.L.length}</span></div>${p.first ? `<div class="al-ch" style="--u:${alCol(CARDS.cards[U.L[0]])}">${SEAL}<div><b>${esc(h)}</b>${U.nm !== h ? `<small>${esc(U.nm)}</small>` : ''}</div></div>` : ''}${p.B.map(b => { const P = CARDS.prods[b.pi]; return `<div class="al-ti"><b>${esc(P[1])}</b><span>${b.more ? 'segue' : P[2].slice(0, 4)}</span></div><div class="al-gr">${b.L.map(alSt).join('')}</div>`; }).join('')}<div class="al-ft"><span>Per tutti i tempi. Sempre.</span><span>${k}</span></div></div>`;
}
const alL = (p, i, t, s, e) => `<button type="button" class="al-l" data-al="to" data-p="${p}"${i == null ? '' : ` data-i="${i}"`}><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span><em>${e}</em></button>`;
function alIx(){
  const s = norm(AL.q).trim(), row = U => { const m = U.T.length > 1, o = AL.open.has(U.uc); return `<div class="al-u" style="--u:${alCol(CARDS.cards[U.L[0]])}"><button type="button" data-al="to" data-p="${U.p}"><b>${esc(U.g === 0 ? U.uc : U.g === 1 ? U.uc : AL_CD[U.uc] || U.uc)}</b><span>${esc(U.nm)}</span><em>${alHas(U.L)}/${U.L.length}</em></button>${m ? `<button type="button" class="x" data-al="ex" data-u="${esc(U.uc)}" aria-expanded="${o}" aria-label="Titoli di ${esc(alHead(U))}"><svg class="i"><use href="#i-next"/></svg></button>` : '<span class="x" style="flex:none"></span>'}</div>${o ? U.T.map(T => alL(T.p, null, CARDS.prods[T.pi][1], '', `${alHas(T.L)}/${T.L.length}`)).join('') : ''}`; };
  if (!s) return AL_GR.map((t, g) => { const L = AL.U.filter(U => U.g === g); return L.length ? `<h3>${t}</h3>${L.map(row).join('')}` : ''; }).join('');
  const W = s.split(/\s+/), hit = x => { const n = norm(x); return W.every(w => n.includes(w)); }, u = AL.U.filter(U => hit(alHead(U) + ' ' + U.nm)), t = [], c = [];
  for (const U of AL.U) for (const T of U.T) if (hit(CARDS.prods[T.pi][1])) t.push([U, T]);
  for (const [ci, [ui, n]] of AL.pos){ const x = CARDS.cards[ci], m = x.n + ' ' + (x.a || ''); if (hit(m)) c.push([ci, ui, n, (norm(x.n).startsWith(s) || norm(x.a || '').startsWith(s) ? 0 : 1)]); }
  c.sort((a, b) => a[3] - b[3] || (AL.U[b[1]].uc === '616') - (AL.U[a[1]].uc === '616') || a[1] - b[1] || a[2] - b[2]);
  const o = (u.length ? `<h3>Universi</h3>${u.slice(0, 12).map(row).join('')}` : '') + (t.length ? `<h3>Titoli</h3>${t.slice(0, 5).map(([U, T]) => alL(T.p, null, CARDS.prods[T.pi][1], alHead(U), `${alHas(T.L)}/${T.L.length}`)).join('')}` : '') + (c.length ? `<h3>Carte (${c.length})</h3>${c.slice(0, 80).map(([ci, ui, n]) => { const x = CARDS.cards[ci]; return alL('c', ci, x.n + (x.a ? ' / ' + x.a : ''), alHead(AL.U[ui]) + (AL.U[ui].nm !== alHead(AL.U[ui]) ? ' · ' + AL.U[ui].nm : ''), 'n. ' + n); }).join('')}${c.length > 80 ? '<p class="al-no">Ce ne sono altre: aggiungi una parola per restringere.</p>' : ''}` : '');
  return o || `<p class="al-no">Nessuna carta per «${esc(AL.q)}».</p>`;
}

/* ---- il libro: la pagina sotto e il foglio che gira ---- */
const alPg = k => { const d = document.createElement('div'); d.className = 'al-pg'; d.innerHTML = alFace(k) + '<div class="al-sh"></div>'; return d; };
function alShow(k, hit){
  alStop(); AL.at = clamp(k, 0, AL.P.length - 1); $('.al-bk', AL.el).replaceChildren(alPg(AL.at)); alUi(hit);
}
function alUi(hit){
  $('.al-n', AL.el).textContent = AL.at ? `${AL.at} / ${AL.P.length - 1}` : 'Copertina'; $('[data-al=pv]', AL.el).disabled = !AL.at; $('[data-al=nx]', AL.el).disabled = AL.at === AL.P.length - 1;
  const p = AL.P[AL.at]; if (p.B) store.set(ALKEY, CARDS.cards[hit != null ? hit : p.B[0].L[0]].id);
  if (hit != null){ const b = $(`.ca[data-i="${hit}"]`, AL.el); if (b){ b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 2200); } }
}
function alStop(){ const L = AL.leaf; if (!L) return; cancelAnimationFrame(L.raf); AL.leaf = null; }
function alLift(to){ // to = pagina d'arrivo; x va da 0 (ferma) a 1 (girata)
  alStop(); if (to < 0 || to >= AL.P.length || to === AL.at) return null; const bk = $('.al-bk', AL.el), cur = alPg(AL.at), oth = alPg(to), fw = to > AL.at, old = bk.firstElementChild;
  const osc = old && $('.al-sc', old), top = fw ? cur : oth, bot = fw ? oth : cur; top.insertAdjacentHTML('beforeend', '<div class="al-r"></div>'); bk.replaceChildren(bot, top); if (osc && $('.al-sc', cur)) $('.al-sc', cur).scrollTop = osc.scrollTop;
  const L = AL.leaf = { to, fw, top, bot, x: 0, raf: 0 }; alTurn(L, 0); return L;
}
function alTurn(L, x){ L.x = x; const a = L.fw ? x : 1 - x; L.top.style.transform = `rotateY(${(-180 * a).toFixed(2)}deg)`; $('.al-sh', L.bot).style.opacity = (0.5 * (1 - a)).toFixed(3); $('.al-sh', L.top).style.opacity = (0.3 * Math.sin(Math.PI * Math.min(1, a * 1.2))).toFixed(3); }
function alEnd(L, go, hit){
  const x0 = L.x, x1 = go ? 1 : 0, ms = 160 + 340 * Math.abs(x1 - x0), t0 = performance.now();
  const fin = () => { if (AL.leaf !== L) return; const keep = go === L.fw ? L.bot : L.top; if (go) AL.at = L.to; AL.leaf = null; keep.style.transform = ''; const r = $('.al-r', keep); if (r) r.remove(); $('.al-sh', keep).style.opacity = 0; $('.al-bk', AL.el).replaceChildren(keep); alUi(go ? hit : null); };
  const f = n => { const u = clamp((n - t0) / ms, 0, 1), e = 1 - Math.pow(1 - u, 3); alTurn(L, x0 + (x1 - x0) * e); if (u < 1) L.raf = requestAnimationFrame(f); else fin(); }; L.raf = requestAnimationFrame(f);
}
function alGo(to, hit){
  if (AL.leaf){ const L = AL.leaf; alStop(); AL.at = L.to; $('.al-bk', AL.el).replaceChildren(alPg(AL.at)); }
  to = clamp(to, 0, AL.P.length - 1); if (matchMedia('(prefers-reduced-motion: reduce)').matches || to === AL.at){ alShow(to, hit); return; } const L = alLift(to); if (L) alEnd(L, true, hit);
}

function alDom(){
  const el = AL.el = document.createElement('section'); el.id = 'al'; el.tabIndex = -1; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Archivio delle varianti');
  el.innerHTML = `<div class="al-top"><b>Archivio delle varianti</b><button class="al-b r" data-al="x" aria-label="Chiudi l'album"><svg class="i"><use href="#i-close"/></svg></button></div><div class="al-bk"></div><div class="al-bar"><button class="al-b" data-al="ix">Indice</button><div><button class="al-b r" data-al="pv" aria-label="Pagina precedente"><svg class="i"><use href="#i-back"/></svg></button><span class="al-n" aria-live="polite"></span><button class="al-b r" data-al="nx" aria-label="Pagina successiva"><svg class="i"><use href="#i-next"/></svg></button></div></div>`;
  $('#app').insertBefore(el, $('#cardWrap'));
  let D = null, mute = 0;
  el.addEventListener('click', e => {
    if (performance.now() < mute){ e.preventDefault(); e.stopPropagation(); return; } const b = e.target.closest('[data-al]'); if (!b) return; const a = b.dataset.al;
    if (a === 'x') alClose(); else if (a === 'ix'){ if (AL.at !== 1) alGo(1); } else if (a === 'pv') alGo(AL.at - 1); else if (a === 'nx') alGo(AL.at + 1);
    else if (a === 'to'){ if (document.activeElement) document.activeElement.blur(); const i = b.dataset.i != null ? +b.dataset.i : null; alGo(i != null ? alPageOf(i) : +b.dataset.p, i); }
    else if (a === 'ex'){ const u = b.dataset.u; if (!AL.open.delete(u)) AL.open.add(u); const s = $('.al-sc', el), t = s.scrollTop; s.innerHTML = alIx(); s.scrollTop = t; }
    else if (a === 'card'){ cvOpen(+b.dataset.i, b); }
  });
  el.addEventListener('input', e => { if (e.target.type !== 'search') return; AL.q = e.target.value; const s = $('.al-sc', el); s.innerHTML = alIx(); s.scrollTop = 0; });
  const bk = $('.al-bk', el);
  bk.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button || AL.leaf || e.target.closest('input')) return; D = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), L: null }; });
  bk.addEventListener('pointermove', e => {
    if (!D || e.pointerId !== D.id) return; const dx = e.clientX - D.x, dy = e.clientY - D.y;
    if (!D.L){ if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return; if (Math.abs(dx) < Math.abs(dy) * 1.2){ D = null; return; } D.L = alLift(AL.at + (dx < 0 ? 1 : -1)); if (!D.L){ D = null; return; } try { bk.setPointerCapture(e.pointerId); } catch {} }
    alTurn(D.L, clamp((D.L.fw ? -dx : dx) / (bk.clientWidth * 1.05), 0, 1)); D.v = dx;
  });
  const up = e => { if (!D || e.pointerId !== D.id) return; const d = D; D = null; if (!d.L || AL.leaf !== d.L) return; mute = performance.now() + 350; const fast = performance.now() - d.t < 320 && Math.abs(d.v || 0) > 36; alEnd(d.L, e.type === 'pointerup' && (d.L.x > 0.28 || (fast && d.L.x > 0.05))); };
  bk.addEventListener('pointerup', up); bk.addEventListener('pointercancel', up);
  addEventListener('resize', () => { const t = document.activeElement; if (AL.on && !(t && t.type === 'search')){ alFit(); if (CV.on) cvFit(); } });
}
// rifà le pagine se lo schermo o l'archivio sono cambiati, restando sulla stessa figurina
function alFit(ci){
  const p = AL.P[AL.at], keep = ci != null ? ci : p && p.B ? p.B[0].L[0] : null; let id = keep != null && CARDS.cards[keep] ? CARDS.cards[keep].id : null;
  if (AL.dirty) alBuild(); const re = alPages(); let to = AL.at; if ((re || ci != null) && id){ const i = CARDS.cards.findIndex(c => c.id === id), k = i >= 0 ? alPageOf(i) : -1; if (k >= 0) to = k; }
  const s = $('.al-sc', AL.el), t = s && s.scrollTop; alShow(to); const n = $('.al-sc', AL.el); if (n && t) n.scrollTop = t;
}
async function alOpen(){
  if (!CARDS) await loadCards(); if (!CARDS || !doc){ toast('L\'archivio non è ancora pronto: riprova tra un attimo'); return; }
  if (!AL.el) alDom(); AL.ph.clear(); AL.el.hidden = false; AL.on = true; AL.q = ''; AL.at = 0; BB('album'); if (AL.dirty) alBuild(); alPages(); alShow(0); AL.el.focus({ preventScroll: true });
}
function alClose(){ if (!AL.on) return; cvClose(true); alStop(); AL.on = false; AL.el.hidden = true; $('.al-bk', AL.el).replaceChildren(); schedule(); }

/* ---- la carta in mano: il davanti è dipinto da uno shader che sa quanto è inclinata, il dietro è il riassunto del fascicolo ---- */
const CV = { on: false, ci: -1, el: null, gl: null, raf: 0, rx: 0, ry: 0, vx: 0, vy: 0, to: 0, sc: 1, ox: 0, oy: 0, gx: 0, gy: 0, g0: null, gyro: false, t: 0, D: null, tex: null, has: 0, uv: [1, 1, 0, 0], fl: 0, src: null };
const CV_GYRO = 'stl-carte-inclina-v1';
const CV_VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const CV_FS = `precision highp float;varying vec2 v;uniform sampler2D P;uniform vec4 K;uniform vec2 L,R;uniform float T,H,Q,F;uniform vec3 C;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.3));}
vec3 sp(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}
vec3 ph(vec2 u){return texture2D(P,clamp(u*K.xy+K.zw,.002,.998)).rgb;}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
// brillantini: ogni granello guarda da una parte sua e si accende solo a una certa inclinazione
float gl(vec2 p,float n,float s){vec2 g=floor(p*n),f=fract(p*n)-.5,o=h2(g)-.5;float r=length(f-o*.6),a=h1(g+3.1)*6.2832;vec2 d=vec2(cos(a),sin(a))*(.15+.85*h1(g+9.7));return smoothstep(.3,.0,r)*pow(max(0.,1.-length(d-L*1.5)*.9),s);}
// i rami della linea temporale incisi nel foglio
float br(vec2 p){float s=0.;for(int i=0;i<7;i++){float k=float(i)-3.,x=max(0.,p.x+.42+.07*abs(k)),y=k*.17*smoothstep(0.,.75,x)+.018*sin(p.x*9.+k*2.1);s+=smoothstep(.008,.0015,abs(p.y-.02-y));}return min(s,1.);}
void main(){
  vec2 u=v,p=(v-.5)*vec2(1.,1.4);float d=box(p,vec2(.5,.7),.055),W=.026;
  vec2 au=(u-.5)*.955+.5-L*.017;vec3 a;float lm;vec2 n=vec2(0.);
  if(H>.5){a=ph(au);lm=lu(a);float e=.006;n=vec2(lu(ph(au+vec2(e,0.)))-lu(ph(au-vec2(e,0.))),lu(ph(au+vec2(0.,e)))-lu(ph(au-vec2(0.,e))));}
  else{float y=length((u-vec2(.5,.44))*vec2(1.,1.1));a=mix(C*.42,vec3(.035,.026,.022),smoothstep(.0,.62,y));a+=C*br(p*1.02+vec2(0.,.08))*.3;lm=.32;}
  vec2 ls=vec2(.5,.42)+L*vec2(-.9,-.8);float sun=exp(-dot((u-ls)*vec2(1.,1.4),(u-ls)*vec2(1.,1.4))*5.5);
  float dg=(u.x*.75+u.y)*1.0,ang=L.x*1.5+L.y*1.1;vec3 f=vec3(0.);float ce=smoothstep(.12,.52,length((u-vec2(.5,.4))*vec2(1.25,1.))),k=(.35+.75*lm)*(H>.5?mix(.42,1.15,ce):1.);
  if(Q<1.5){f=vec3(.16)*sun;}
  else if(Q<2.5){float b=pow(.5+.5*sin((dg+ang*.8)*7.),10.);f=vec3(.85,.95,1.05)*(b*.3+sun*.2)*(.7+.3*h1(vec2(floor(u.y*420.),2.)));}
  else if(Q<3.5){float b=.5+.5*sin((dg*8.+ang*7.)+n.x*9.);float st=smoothstep(.25,.95,b);f=sp(dg*1.3+ang*.9+n.y*1.5)*(st*.5+.1)*(.55+.9*sun)*k*1.25;f+=gl(p,70.,9.)*.6;}
  else if(Q<4.5){vec2 q=p*8.5;vec2 g=floor(q),fr=fract(q);float m=9.,id=0.;vec2 mc=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),c=o+h2(g+o)-fr;float r=dot(c,c);if(r<m){m=r;mc=c;id=h1(g+o+1.7);}}
    float fa=pow(max(0.,1.-abs(fract(id*3.+ang*.55+dot(mc,vec2(.35,.22))+.5)-.5)*2.2),1.8);f=sp(id+ang*.8+dg*.4)*(fa*.55+.1)*(.6+.8*sun)*k*1.35;f+=vec3(.9,.95,1.)*(gl(p,46.,7.)+gl(p+.37,90.,10.)*.8);}
  else{float b=pow(.5+.5*sin(dg*5.+ang*6.+n.x*7.),4.);vec3 go=mix(vec3(1.,.62,.16),vec3(1.,.95,.7),b);float ln=br(p*1.02+vec2(0.,.08)),gu=smoothstep(.75,1.,.5+.5*sin(length(p-vec2(0.,.05)+.012*sin(p.yx*24.))*150.));
    f=go*(b*.36+.06)*(.6+.8*sun)*k*1.2+go*ln*(.18+.8*pow(max(0.,1.-abs(p.x+L.x*1.3)*1.9),2.))+go*gu*.16*(.3+sun);f+=sp(dg+ang)*.09*sun+vec3(1.,.93,.7)*(gl(p,52.,7.)+gl(p+.21,100.,9.)*.8);}
  if(H<.5)f*=Q>2.5?.4:.6;
  float te=smoothstep(.56,.96,u.y);a*=1.-.9*te;a*=1.-.42*smoothstep(.2,.0,u.y);f*=1.-.72*te;
  vec3 o=1.-(1.-clamp(a,0.,1.))*(1.-clamp(f,0.,1.));o+=sun*.07;
  // il bordo di metallo
  float an=atan(p.y,p.x),me=.5+.5*sin(an*2.+ang*5.+dg*3.),hi=pow(.5+.5*sin(an*3.-ang*7.+dg*5.),12.);vec3 m;
  if(Q<1.5)m=mix(C*.35,C*.95,me)+hi*.35;else if(Q<2.5)m=mix(vec3(.36,.41,.46),vec3(.88,.94,1.),me)+hi*.5;else if(Q<3.5)m=mix(sp(an*.32+ang*.8),vec3(1.),.32)*(.55+.5*me)+hi*.5;else if(Q<4.5)m=mix(vec3(.24,.06,.6),mix(vec3(.1,.85,1.),vec3(1.,.25,.75),.5+.5*sin(an*2.+ang*4.)),me)+hi*.8;else m=mix(vec3(.5,.29,.05),vec3(1.,.87,.46),me)+hi*vec3(.6,.55,.4);
  if(H<.5)m*=.55;
  float w=1.5/R.x,e=smoothstep(-W-w,-W+w,d);float sh=smoothstep(W+.022,W,-d)*(1.-e);o*=1.-.55*sh;o=mix(o,m,e);
  // la foto appena messa: una lama di luce la scopre
  if(F>0.){float x=dg/1.75-(1.25-F*1.4);o+=vec3(1.,.8,.5)*exp(-x*x*130.)*1.6;}
  gl_FragColor=vec4(o,1.);
}`;
function cvGl(){
  if (CV.gl !== null) return CV.gl; CV.gl = false; const c = CV.cv = document.createElement('canvas'), g = c.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' }); if (!g) return false;
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
  try {
    const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, CV_VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, CV_FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr)); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    CV.u = {}; for (const k of 'PKLRTHQFC') CV.u[k] = g.getUniformLocation(pr, k); CV.tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, CV.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([20, 14, 10, 255]));
    for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
    c.addEventListener('webglcontextlost', () => { c.remove(); CV.gl = null; }); CV.gl = g;
  } catch (e){ console.error(e); }
  return CV.gl;
}
const cvCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function cvDom(){
  const el = CV.el = document.createElement('div'); el.id = 'cv'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Carta');
  el.innerHTML = `<div class="cv-t"><div class="cv-ra"></div><button class="al-b r" data-cv="x" aria-label="Torna alla pagina"><svg class="i"><use href="#i-close"/></svg></button></div><div class="cv-s"><div class="cv-c"><div class="cv-f"></div><div class="cv-b"></div></div></div><div class="cv-a"><p>Trascinala per inclinarla, toccala per girarla</p><div><button class="al-b r" data-cv="pv" aria-label="Carta precedente"><svg class="i"><use href="#i-back"/></svg></button><button class="al-b" data-cv="ph"><svg class="i"><use href="#i-camera"/></svg>Aggiungi foto</button><button class="al-b" data-cv="fa">Fascicolo</button><button class="al-b r" data-cv="nx" aria-label="Carta successiva"><svg class="i"><use href="#i-next"/></svg></button></div></div><input type="file" accept="image/*" hidden>`;
  el.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-cv]'); if (!b) return; const a = b.dataset.cv; if (a === 'x') cvClose(); else if (a === 'pv') cvStep(-1); else if (a === 'nx') cvStep(1); else if (a === 'fa') openCard(CV.ci, true, { alb: 1 }); else if (a === 'ph') $('input', el).click(); else if (a === 'gy') cvAsk(b); });
  $('input', el).addEventListener('change', async e => {
    const f = e.target.files && e.target.files[0], ci = CV.ci, id = CARDS.cards[ci].id; e.target.value = ''; if (!f) return; const name = await ingestPortrait(f); if (!name){ cvSay('Questa foto non si apre: provane un\'altra'); return; }
    doc.cardPhotos = doc.cardPhotos || {}; doc.cardPhotos[id] = name; markDirty(); maybeExplainSaving(); alFit(ci); if (CV.on && CV.ci === ci){ cvSet(ci); if (!cvCalm()){ CV.ry = -540; CV.vy = 0; CV.fl = 1; } if (navigator.vibrate) navigator.vibrate(20); cvSay(`Carta ottenuta: ${AL_RA[alTier(ci)].toLowerCase()}`); }
  });
  const s = $('.cv-s', el);
  s.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; try { s.setPointerCapture(e.pointerId); } catch {} CV.D = { id: e.pointerId, x: e.clientX, y: e.clientY, mv: 0, on: !!e.target.closest('.cv-c') }; });
  s.addEventListener('pointermove', e => { const D = CV.D; if (!D || D.id !== e.pointerId) return; const dx = e.clientX - D.x, dy = e.clientY - D.y; D.x = e.clientX; D.y = e.clientY; D.mv += Math.hypot(dx, dy); if (D.mv < 6) return; CV.ry += dx * 0.42; CV.rx = clamp(CV.rx - dy * 0.32, -38, 38); CV.vy = CV.vy * 0.6 + dx * 0.42 * 0.4 * 60; });
  const up = e => { const D = CV.D; if (!D || D.id !== e.pointerId) return; CV.D = null; if (e.type === 'pointerup' && D.mv < 6){ if (D.on) CV.to += 180; else cvClose(); return; } CV.to = Math.round((CV.ry + CV.vy * 0.16) / 180) * 180; };
  s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
}
let cvSayT = 0;
function cvSay(t){ const p = $('.cv-a p', CV.el); p.textContent = t; clearTimeout(cvSayT); cvSayT = setTimeout(() => { p.textContent = ''; }, 3800); }
function cvFit(){ const s = $('.cv-s', CV.el), w = Math.floor(Math.min(s.clientWidth * 0.87, (s.clientHeight - 36) / 1.4, 430)); CV.el.style.setProperty('--cw', w + 'px'); if (CV.cv){ const d = Math.min(devicePixelRatio || 1, COARSE ? 2.2 : 2); CV.cv.width = Math.round(w * d); CV.cv.height = Math.round(w * 1.4 * d); } if (AL.pos.has(CV.ci)) cvClamp(); }
function cvClamp(){ const b = $('.cv-b', CV.el), p = b && $('p', b); if (!p) return; const f = $('footer', b), lh = parseFloat(getComputedStyle(p).lineHeight), n = Math.floor((f.offsetTop - p.offsetTop - 14) / lh); p.style.webkitLineClamp = Math.max(1, n); p.hidden = n < 1; }
function cvSet(ci){
  const c = CARDS.cards[ci], ph = alPh(ci), t = alTier(ci), [ui, n] = AL.pos.get(ci), U = AL.U[ui], h = alHead(U), el = CV.el; CV.ci = ci; CV.tier = t; const hx = alCol(c); CV.rgb = [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16) / 255);
  el.className = 't' + t; el.style.setProperty('--u', hx); $('.cv-ra', el).innerHTML = `<span>${alGems(t)}</span>${AL_RA[t]}`;
  const ap = c.ap || [], today = todayIso(), deb = ap.reduce((a, x) => !a || CARDS.prods[x[0]][2] < CARDS.prods[a[0]][2] ? x : a, null), P = deb && CARDS.prods[deb[0]], yr = (/\b(19|20)\d\d\b/.exec(c.fu || '') || [])[0], F = [['Interprete', c.i], ['Stato', c.s], ['Specie', c.sp], ['Affiliazioni', c.f && c.f !== '—' ? c.f : '']].filter(x => x[1]);
  const f = $('.cv-f', el); f.innerHTML = `${ph ? `<img src="${esc(srcFor(ph))}" alt="" draggable="false" style="${cropCss(ph)}">` : ''}${ph ? '' : '<div class="sv"><svg viewBox="0 0 60 64" aria-hidden="true"><use href="#i-person"/></svg></div>'}<span class="nu">${n}</span><span class="un">${esc(h)}</span><div class="nm"><b>${esc(c.n)}</b>${c.a ? `<i>${esc(c.a)}</i>` : ''}<small>${P ? esc(P[1]) + ', ' + P[2].slice(0, 4) : ''}</small></div><div class="cv-fl"></div>`;
  $('.cv-b', el).innerHTML = `<header>${SEAL}<div><b>${esc(c.n)}</b><small>${esc(h)}${U.nm !== h ? ', ' + esc(U.nm) : ''}</small></div></header><div class="cv-n"><div><b>${ap.length}</b><span>${ap.length === 1 ? 'titolo' : 'titoli'}</span></div><div><b>${(c.ov || []).length + 1}</b><span>${(c.ov || []).length ? 'versioni' : 'versione'}</span></div><div><b>${yr || (P ? P[2].slice(0, 4) : '—')}</b><span>${yr ? 'nei fumetti' : 'debutto'}</span></div></div><dl>${F.slice(0, 4).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>${c.b ? `<p>${esc(c.b)}</p>` : ''}<footer><span>${n} / ${U.L.length}</span><span>${AL_RA[t]}</span></footer>`;
  $('[data-cv=pv]', el).disabled = n === 1; $('[data-cv=nx]', el).disabled = n === U.L.length; const pb = $('[data-cv=ph]', el), fb = $('[data-cv=fa]', el); pb.hidden = !!ph || readOnly; pb.style.display = pb.hidden ? 'none' : ''; pb.className = 'al-b p'; fb.className = 'al-b' + (pb.hidden ? ' p' : '');
  // la foto diventa materia per lo shader; finché non arriva (o senza WebGL) resta l'immagine normale
  CV.has = 0; const g = cvGl(), im = $('img', f); if (g){ f.insertBefore(CV.cv, f.children[ph ? 1 : 0]); CV.cv.style.visibility = ph ? 'hidden' : ''; }
  if (g && im){ let src = im; const go = () => { if (CV.ci !== ci || !im.naturalWidth || !im.isConnected) return; if (src === im && /^https?:/.test(im.src) && !im.src.startsWith(location.origin)){ src = new Image(); src.crossOrigin = 'anonymous'; src.onload = go; src.src = im.src + '?c'; return; } try {
    const k = Math.min(1, 1400 / Math.max(src.naturalWidth, src.naturalHeight)), w = Math.max(1, Math.round(src.naturalWidth * k)), hh = Math.max(1, Math.round(src.naturalHeight * k)), q = document.createElement('canvas'); q.width = w; q.height = hh; q.getContext('2d').drawImage(src, 0, 0, w, hh);
    g.bindTexture(g.TEXTURE_2D, CV.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, q);
    // stessa inquadratura del fascicolo: object-fit cover, posizione e ingrandimento
    const [px, py, z] = (doc.photoCrop && doc.photoCrop[ph]) || [50, 50, 1], ra = w / hh / (1 / 1.4), sx = (ra > 1 ? 1 / ra : 1) / z, sy = (ra > 1 ? 1 : ra) / z; CV.uv = [sx, sy, (1 - sx) * px / 100, (1 - sy) * py / 100]; CV.has = 1; CV.cv.style.visibility = '';
  } catch (e){ console.error(e); CV.cv.style.visibility = 'hidden'; } }; if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go); }
  cvFit();
}
function cvDraw(){
  const S = CV, bob = cvCalm() || S.D ? 0 : 1, gx = S.gx + bob * Math.sin(S.t * 0.9) * (S.gyro ? 1 : 5), gy = S.gy + bob * Math.sin(S.t * 0.7 + 1) * (S.gyro ? 0.7 : 3), ry = S.ry + gx, rx = S.rx + gy;
  $('.cv-c', S.el).style.transform = `translate3d(${S.ox.toFixed(1)}px,${S.oy.toFixed(1)}px,0) scale(${S.sc.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  let a = ((ry % 360) + 540) % 360 - 180; if (Math.abs(a) > 100) a = 0; const lx = clamp(a / 32, -1.6, 1.6), ly = clamp(-rx / 28, -1.6, 1.6), nm = $('.cv-f .nm', S.el); if (nm) nm.style.transform = `translate3d(${(lx * 5).toFixed(1)}px,${(ly * 4).toFixed(1)}px,0)`;
  $('.cv-fl', S.el).style.opacity = (Math.max(0, S.fl - 0.55) * 1.6).toFixed(3); const g = S.gl; if (!g || !S.cv.isConnected || g.isContextLost()) return; const u = S.u;
  g.viewport(0, 0, S.cv.width, S.cv.height); g.uniform4fv(u.K, S.uv); g.uniform2f(u.L, lx, ly); g.uniform2f(u.R, S.cv.width, S.cv.height); g.uniform1f(u.T, S.t); g.uniform1f(u.H, S.has); g.uniform1f(u.Q, S.tier); g.uniform1f(u.F, S.fl > 0 ? 1 - S.fl : 0); g.uniform3fv(u.C, S.rgb); g.drawArrays(g.TRIANGLES, 0, 3);
}
function cvTick(n){
  const S = CV; if (!S.on) return; S.raf = requestAnimationFrame(cvTick); const dt = clamp((n - S.last) / 1000, 0.001, 0.04); S.last = n; if (document.hidden || !$('#cardWrap').hidden) return; S.t += dt;
  if (!S.D){ S.vy += ((S.to - S.ry) * 70 - S.vy * 11) * dt; S.ry += S.vy * dt; S.vx += (-S.rx * 90 - S.vx * 13) * dt; S.rx += S.vx * dt; } else S.vy *= 0.9;
  const e = 1 - Math.exp(-dt * 11); S.sc += (1 - S.sc) * e; S.ox -= S.ox * e; S.oy -= S.oy * e; if (S.fl > 0) S.fl = Math.max(0, S.fl - dt / 1.5); cvDraw();
}
function cvOpen(ci, from){
  if (!CV.el) cvDom(); const S = CV; $('#al').append(S.el); S.on = true; cvSet(ci); S.rx = S.vx = S.vy = S.fl = 0; S.t = 0; S.to = 0; S.ry = cvCalm() ? 0 : -150; S.sc = 1; S.ox = S.oy = 0;
  if (from && !cvCalm()){ const a = from.getBoundingClientRect(), b = $('.cv-s', S.el).getBoundingClientRect(); S.sc = a.width / $('.cv-c', S.el).offsetWidth; S.ox = a.left + a.width / 2 - b.left - b.width / 2; S.oy = a.top + a.height / 2 - b.top - b.height / 2; S.ry = 0; S.vy = 420; }
  S.last = performance.now(); cancelAnimationFrame(S.raf); cvDraw(); S.raf = requestAnimationFrame(cvTick); S.el.focus({ preventScroll: true }); BB('carta'); $('.cv-a p', S.el).textContent = 'Trascinala per inclinarla, toccala per girarla'; clearTimeout(cvSayT);
  const O = window.DeviceOrientationEvent; let g = $('[data-cv=gy]', S.el); if (g) g.remove(); if (O && COARSE && !S.gyro){ if (!O.requestPermission || store.get(CV_GYRO)) cvAsk(); else { $('.cv-ra', S.el).insertAdjacentHTML('afterend', '<button class="al-b" data-cv="gy" aria-label="Muovi la carta inclinando il telefono" style="margin-left:auto;margin-right:8px">Inclina</button>'); } } else if (S.gyro) cvListen(true);
}
async function cvAsk(b){ const O = window.DeviceOrientationEvent; try { if (!O.requestPermission || await O.requestPermission() === 'granted'){ store.set(CV_GYRO, '1'); if (b) b.remove(); if (CV.on) cvListen(true); } else if (b) cvSay('Senza il permesso puoi trascinarla col dito'); } catch { if (b) cvSay('Qui l\'inclinazione non c\'è: trascinala col dito'); } }
function cvOri(e){ if (e.beta == null) return; const S = CV; S.gyro = true; if (!S.g0) S.g0 = [e.gamma, e.beta]; const w = x => ((x + 540) % 360) - 180, x = w(e.gamma - S.g0[0]), y = w(e.beta - S.g0[1]); S.g0[0] += x * 0.006; S.g0[1] += y * 0.006; S.gx += (clamp(x * 0.8, -26, 26) - S.gx) * 0.25; S.gy += (clamp(-y * 0.7, -22, 22) - S.gy) * 0.25; }
function cvListen(on){ removeEventListener('deviceorientation', cvOri); CV.g0 = null; CV.gx = CV.gy = 0; if (on) addEventListener('deviceorientation', cvOri); }
function cvStep(d){ const [ui, n] = AL.pos.get(CV.ci), ci = AL.U[ui].L[n - 1 + d]; if (ci == null) return; cvSet(ci); CV.to = 0; CV.ry = cvCalm() ? 0 : d * 75; CV.vy = 0; CV.rx = CV.fl = 0; CV.ox = cvCalm() ? 0 : d * 140; }
function cvClose(quick){ const S = CV; if (!S.on) return; S.on = false; cancelAnimationFrame(S.raf); cvListen(false); S.el.remove(); S.D = null; if (!quick) { const k = alPageOf(S.ci); if (k >= 0 && !(AL.P[AL.at] && AL.P[AL.at].t === 'cv')) alShow(k, S.ci); } }
window.__cv = CV;

/* ---- il fascicolo aperto dall'album: avanti e indietro seguono le figurine, chiudendolo si torna alla pagina giusta ---- */
{
  const sib0 = siblings, step0 = stepCard; let last = -1;
  siblings = function(){
    if (!cardCtx || !cardCtx.alb) return sib0(); if (!CARDS || !cardView || cardView.t !== 'card') return null;
    if (AL.dirty) alBuild(); const q = AL.pos.get(cardView.ci); if (!q) return null; const L = AL.U[q[0]].L; return L.length < 2 ? null : { list: L, pos: q[1] - 1, row: null };
  };
  stepCard = function(d){ if (!cardCtx || !cardCtx.alb) return step0(d); const s = siblings(); if (!s) return; const n = s.list[s.pos + d]; if (n != null) showCard(n, d > 0 ? 'nx' : 'pv'); };
  HOOK.card.push(v => { if (AL.on && v.t === 'card' && cardCtx && cardCtx.alb) last = v.ci; });
  HOOK.cards.push(() => { AL.dirty = true; });
  new MutationObserver(() => { if (AL.on && $('#cardWrap').hidden){ const c = last; last = -1; alFit(c >= 0 && AL.pos.has(c) ? c : null); if (CV.on){ const k = c >= 0 && CARDS.cards[c] ? c : CV.ci; if (AL.pos.has(k)) cvSet(k); else cvClose(true); } } }).observe($('#cardWrap'), { attributes: true, attributeFilter: ['hidden'] });
  // «mostra sulla mappa» e simili: l'album si fa da parte
  const fly0 = flyTo; flyTo = function(){ alClose(); return fly0.apply(this, arguments); };
  document.addEventListener('click', e => { if (!AL.on || !e.target.closest('#card')) return; const b = e.target.closest('button'); if (b && b.dataset.c !== 'close' && $('#cardWrap').hidden) alClose(); });
}
addEventListener('keydown', e => {
  if (!AL.on || !$('#cardWrap').hidden || !$('#lbx').hidden) return; const typ = e.target.type === 'search'; if (CV.on){ if (e.key === 'Escape') cvClose(); else if (e.key === 'ArrowRight') cvStep(1); else if (e.key === 'ArrowLeft') cvStep(-1); else { e.stopImmediatePropagation(); return; } e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (e.key === 'Escape') alClose(); else if (!typ && e.key === 'ArrowRight') alGo(AL.at + 1); else if (!typ && e.key === 'ArrowLeft') alGo(AL.at - 1); else if (e.key !== 'Tab' && !typ && e.key !== 'Enter' && e.key !== ' '){ e.stopImmediatePropagation(); return; } else { e.stopImmediatePropagation(); return; }
  e.preventDefault(); e.stopImmediatePropagation();
}, true);
window.__al = AL;
