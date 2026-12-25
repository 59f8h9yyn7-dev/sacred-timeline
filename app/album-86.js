'use strict';
/* Sacred Timeline — l'album delle varianti (richiesta dell'utente, 25/12/2026). Script classico: usa le variabili di index.html, arriva con needApp('album').
   Un libro da sfogliare: un capitolo per universo in ordine numerico, dentro un blocco per il titolo in cui ognuno compare per la prima volta,
   figurine numerate da 1 in ogni universo. Ogni figurina apre il suo fascicolo; la foto è quella del fascicolo (doc.cardPhotos), niente dati in più. */
const AL = { on: false, el: null, U: [], P: [], at: 0, pos: null, dirty: true, leaf: null, q: '', open: new Set(), ph: new Map(), size: '' };
const ALKEY = 'stl-album-v1';

document.head.insertAdjacentHTML('beforeend', `<style>
#al{position:absolute;inset:0;z-index:59;display:flex;flex-direction:column;overflow:hidden;color:#f6e6cb;font-family:var(--font-ui);-webkit-user-select:none;user-select:none;
  --pp:#f0e4c9;--pp2:#e4d4b1;--ik:#2c1d10;--ik2:#6b4f35;--or:#c4561a;--br:#5a3015;--type:"Courier Prime","Courier New",Courier,monospace;
  background:radial-gradient(90% 60% at 50% 30%,#5b2f12,#2a1408 60%,#160a04)}
#al[hidden]{display:none}
.al-top,.al-bar{flex:none;display:flex;align-items:center;gap:10px;padding:0 12px}
.al-top{padding-top:max(8px,env(safe-area-inset-top,0px));padding-bottom:6px;justify-content:space-between}
.al-top b{font:800 21px/1 var(--font-display);letter-spacing:.05em;text-transform:uppercase}
.al-bar{padding-top:8px;padding-bottom:max(10px,env(safe-area-inset-bottom,0px));justify-content:space-between}
.al-bar>div{display:flex;align-items:center;gap:8px}.al-bar span{min-width:92px;text-align:center;font:600 14px/1 var(--font-ui);font-variant-numeric:tabular-nums}
.al-b{height:44px;min-width:44px;padding:0 16px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;border:1px solid rgba(246,230,203,.32);background:rgba(0,0,0,.28);color:inherit;font:600 15px/1 var(--font-ui)}
.al-b.r{padding:0;width:44px}.al-b:disabled{opacity:.35}
.al-bk{position:relative;flex:1;min-height:0;width:min(600px,calc(100% - 16px));margin:0 auto;perspective:1700px;touch-action:pan-y}
.al-pg{position:absolute;inset:0;transform-origin:0 50%;transform-style:preserve-3d;-webkit-transform-style:preserve-3d}
.al-f{position:absolute;inset:0;overflow:hidden;border-radius:3px 10px 10px 3px;color:var(--ik);backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;padding:10px 14px 8px;
  background:linear-gradient(90deg,rgba(60,30,8,.34),rgba(60,30,8,.06) 14px,transparent 30px),repeating-linear-gradient(0deg,transparent 0 23px,rgba(110,70,30,.055) 23px 24px),linear-gradient(160deg,var(--pp),var(--pp2));box-shadow:0 10px 30px rgba(0,0,0,.5)}
.al-r{position:absolute;inset:0;border-radius:10px 3px 3px 10px;transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;background:linear-gradient(270deg,rgba(60,30,8,.4),transparent 40px),var(--pp2)}
.al-sh{position:absolute;inset:0;background:#1a0a02;opacity:0;pointer-events:none;border-radius:3px 10px 10px 3px}
.al-hd,.al-ft{flex:none;height:20px;display:flex;justify-content:space-between;gap:10px;font:700 11px/20px var(--type);color:var(--ik2);white-space:nowrap}
.al-hd span:first-child{overflow:hidden;text-overflow:ellipsis}
.al-ch{flex:none;height:84px;margin:4px 0 8px;padding:0 12px;display:flex;align-items:center;gap:12px;background:var(--or);color:#fff3dc;border-radius:4px;box-shadow:inset 0 0 0 3px var(--or),inset 0 0 0 4px rgba(255,243,220,.6)}
.al-ch .cd-seal{flex:none;width:58px;height:58px;color:#ffe6bd}.al-ch .cd-seal text{font:700 6px/1 var(--type);fill:currentColor}
.al-ch div{min-width:0;flex:1}.al-ch b{display:block;font:800 30px/1 var(--font-display);letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.al-ch small{display:block;margin-top:4px;font:600 13px/1.2 var(--font-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.al-ch em{flex:none;font:700 15px/1 var(--type);font-style:normal}
.al-ti{flex:none;height:26px;margin-bottom:6px;display:flex;align-items:center;gap:8px;border-bottom:2px solid var(--br);color:var(--br)}
.al-ti b{flex:1;min-width:0;font:800 17px/1 var(--font-display);letter-spacing:.03em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.al-ti span{flex:none;font:700 12px/1 var(--type)}
.al-gr{flex:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:8px}
.al-s{position:relative;display:block;width:100%;padding:0;border:0;background:none;color:inherit;text-align:center;min-width:0}
.al-s .im{position:relative;display:block;height:var(--ih);overflow:hidden;border-radius:4px;border:1.5px dashed rgba(90,48,21,.55);background:repeating-linear-gradient(135deg,rgba(90,48,21,.07) 0 6px,transparent 6px 12px)}
.al-s .im svg{position:absolute;left:18%;bottom:0;width:64%;height:68%;color:rgba(90,48,21,.2);fill:currentColor;stroke:none}
.al-s .im i{position:absolute;inset:14% 0 auto;font:800 30px/1 var(--font-display);font-style:normal;color:var(--br)}
.al-s.ok .im{border:4px solid #fffaf0;background:#cbb68f;box-shadow:0 2px 5px rgba(50,25,5,.45)}
.al-s.ok:nth-child(3n+1){transform:rotate(-.7deg)}.al-s.ok:nth-child(3n){transform:rotate(.6deg)}
.al-s.ok img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.al-s.ok .im i{inset:auto auto 0 0;padding:3px 6px 2px;font-size:15px;background:#fffaf0;border-radius:0 5px 0 0}
.al-s.new .im{animation:alstick .5s cubic-bezier(.2,.9,.3,1.2)}@keyframes alstick{from{transform:scale(1.5) rotate(-9deg);opacity:0}}
.al-s.hit .im{outline:3px solid var(--or);outline-offset:2px}
.al-s strong,.al-s small{display:block;height:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.al-s strong{margin-top:3px;font:700 12px/15px var(--font-ui)}.al-s small{font:500 11px/14px var(--font-ui);color:var(--ik2)}
.al-ft{margin-top:auto}
/* copertina */
.al-cv{align-items:center;justify-content:space-between;text-align:center;padding:34px 24px 28px;color:#ffe6bd;background:linear-gradient(90deg,rgba(0,0,0,.45),rgba(0,0,0,.08) 20px,transparent 34px),radial-gradient(90% 60% at 50% 38%,#c9601f,#8e3b10 70%,#6d2a0a)}
.al-cv::after{content:"";position:absolute;inset:12px 12px 12px 24px;border:2px solid rgba(255,230,189,.55);border-radius:6px;pointer-events:none}
.al-cv .cd-seal{width:min(48vw,28vh,210px);height:auto;color:#ffe6bd}.al-cv .cd-seal text{font:700 6px/1 var(--type);fill:currentColor}
.al-cv h2{margin:0;font:800 clamp(38px,12vw,60px)/.92 var(--font-display);text-transform:uppercase;letter-spacing:.01em}
.al-cv p{margin:8px 0 0;font:700 15px/1.35 var(--type)}
.al-cv .go{display:grid;gap:10px;justify-items:center;position:relative;z-index:1}.al-cv .al-b{background:#ffe6bd;color:#5b2207;border:0;min-width:190px}.al-cv .al-b.g{background:none;color:#ffe6bd;border:1.5px solid rgba(255,230,189,.7)}
/* indice */
.al-ix h2{flex:none;margin:2px 0 8px;font:800 30px/1 var(--font-display);text-transform:uppercase;color:var(--br)}
.al-ix input{flex:none;height:44px;width:100%;margin-bottom:6px;padding:0 14px;border-radius:8px;border:1.5px solid rgba(90,48,21,.5);background:#fffaf0;color:var(--ik);font:500 16px/1 var(--font-ui);-webkit-user-select:text;user-select:text}
.al-sc{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.al-sc h3{margin:14px 0 4px;font:700 13px/1.2 var(--type);color:var(--or)}
.al-u{display:flex;align-items:stretch;border-bottom:1px solid rgba(90,48,21,.22)}
.al-u button,.al-l{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;padding:5px 0;border:0;background:none;color:inherit;text-align:left;min-width:0}
.al-u .x{flex:none;width:44px;justify-content:center;color:var(--br)}.al-u .x svg{width:18px;height:18px;transition:transform .2s}.al-u .x[aria-expanded=true] svg{transform:rotate(90deg)}
.al-u b{flex:none;width:86px;font:800 19px/1 var(--font-display);color:var(--br);overflow:hidden;text-overflow:ellipsis}
.al-u span,.al-l span{flex:1;min-width:0;font:600 14px/1.2 var(--font-ui)}.al-u em,.al-l em{flex:none;font:700 12px/1 var(--type);font-style:normal;color:var(--ik2)}
.al-l{padding-left:14px;min-height:40px;border-bottom:1px dotted rgba(90,48,21,.3)}.al-l span small{display:block;font-weight:500;font-size:12px;color:var(--ik2)}
.al-no{padding:18px 4px;font:600 15px/1.4 var(--font-ui)}
#al :focus-visible{outline:3px solid #ffb469;outline-offset:2px}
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
  AL.dirty = false; AL.size = '';
}
function alNm(U){
  if (AL_NM[U.uc]) return AL_NM[U.uc]; const s = [...U.us].sort((a, b) => b[1] - a[1])[0][0] || '', n = s.replace(/^Terra-\S+(?: · )?/, '').replace(new RegExp(' · ' + U.uc + '$'), '');
  if (n) return n; let pi = null; for (const k of U.T instanceof Map ? U.T.keys() : U.T.map(t => t.pi)) if (pi == null || CARDS.prods[k][2] < CARDS.prods[pi][2]) pi = k; return pi == null ? '' : CARDS.prods[pi][1];
}
const alPh = ci => doc.cardPhotos && doc.cardPhotos[CARDS.cards[ci].id];
const alHas = L => { let n = 0; for (const ci of L) if (alPh(ci)) n++; return n; };

/* ---- pagine: quante righe ci stanno dipende dallo schermo ---- */
function alPages(){
  const b = $('.al-bk', AL.el), W = b.clientWidth, H = b.clientHeight, sz = W + 'x' + H; if (sz === AL.size || !W) return false; AL.size = sz;
  const TI = 32, CH = 96, CAP = 33, G = 8, room = H - 18 - 40, cw = (W - 28 - 16) / 3, n = Math.max(1, Math.round((room - TI) / (cw * 4 / 3 + CAP + G))), ih = Math.floor(Math.min(cw * 1.42, Math.max(cw * 0.95, (room - TI) / n - CAP - G))), RH = ih + CAP + G;
  AL.el.style.setProperty('--ih', ih + 'px'); AL.P = [{ t: 'cv' }, { t: 'ix' }];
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
  const c = CARDS.cards[ci], ph = alPh(ci), n = AL.pos.get(ci)[1], was = AL.ph.get(ci), nw = AL.ph.has(ci) && ph && was !== ph; AL.ph.set(ci, ph);
  return `<button type="button" class="al-s${ph ? ' ok' : ''}${nw ? ' new' : ''}" data-al="card" data-i="${ci}" aria-label="Figurina ${n}, ${esc(c.n)}${c.a ? ', ' + esc(c.a) : ''}${ph ? '' : ', senza foto'}: apri il fascicolo"><span class="im">${ph ? `<img src="${esc(srcFor(ph))}" alt="" draggable="false" decoding="async" style="${cropCss(ph)}">` : '<svg viewBox="0 0 60 64" aria-hidden="true"><use href="#i-person"/></svg>'}<i>${n}</i></span><strong>${esc(c.n)}</strong><small>${esc(c.a || '')}</small></button>`;
}
function alFace(k){
  const p = AL.P[k]; if (p.t === 'cv'){
    const tot = AL.pos.size, n = alHas(AL.pos.keys()), s = store.get(ALKEY), back = s && CARDS.cards.findIndex(c => c.id === s), bp = back >= 0 && AL.pos.has(back) ? alPageOf(back) : -1;
    return `<div class="al-f al-cv"><p>T.V.A. · Ufficio Archivio</p>${SEAL}<div><h2>Archivio delle varianti</h2><p>${tot.toLocaleString('it-IT')} figurine, ${AL.U.length} universi<br>${n.toLocaleString('it-IT')} già attaccate</p></div><div class="go">${bp > 1 ? `<button class="al-b" data-al="to" data-p="${bp}">Riprendi da pagina ${bp}</button><button class="al-b g" data-al="ix">Indice</button>` : '<button class="al-b" data-al="ix">Apri l\'album</button>'}</div></div>`;
  }
  if (p.t === 'ix') return `<div class="al-f al-ix"><h2>Indice</h2><input type="search" placeholder="Nome, universo o titolo" aria-label="Cerca nell'album" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(AL.q)}"><div class="al-sc">${alIx()}</div></div>`;
  const U = AL.U[p.ui], h = alHead(U);
  return `<div class="al-f"><div class="al-hd"><span>T.V.A. · ${esc(h)}</span><span>${alHas(U.L)} / ${U.L.length}</span></div>${p.first ? `<div class="al-ch">${SEAL}<div><b>${esc(h)}</b>${U.nm !== h ? `<small>${esc(U.nm)}</small>` : ''}</div></div>` : ''}${p.B.map(b => { const P = CARDS.prods[b.pi]; return `<div class="al-ti"><b>${esc(P[1])}</b><span>${b.more ? 'segue' : P[2].slice(0, 4)}</span></div><div class="al-gr">${b.L.map(alSt).join('')}</div>`; }).join('')}<div class="al-ft"><span>Per tutti i tempi. Sempre.</span><span>${k}</span></div></div>`;
}
const alL = (p, i, t, s, e) => `<button type="button" class="al-l" data-al="to" data-p="${p}"${i == null ? '' : ` data-i="${i}"`}><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span><em>${e}</em></button>`;
function alIx(){
  const s = norm(AL.q).trim(), row = U => { const m = U.T.length > 1, o = AL.open.has(U.uc); return `<div class="al-u"><button type="button" data-al="to" data-p="${U.p}"><b>${esc(U.g === 0 ? U.uc : U.g === 1 ? U.uc : AL_CD[U.uc] || U.uc)}</b><span>${esc(U.nm)}</span><em>${alHas(U.L)}/${U.L.length}</em></button>${m ? `<button type="button" class="x" data-al="ex" data-u="${esc(U.uc)}" aria-expanded="${o}" aria-label="Titoli di ${esc(alHead(U))}"><svg class="i"><use href="#i-next"/></svg></button>` : '<span class="x" style="flex:none"></span>'}</div>${o ? U.T.map(T => alL(T.p, null, CARDS.prods[T.pi][1], '', `${alHas(T.L)}/${T.L.length}`)).join('') : ''}`; };
  if (!s) return AL_GR.map((t, g) => { const L = AL.U.filter(U => U.g === g); return L.length ? `<h3>${t}</h3>${L.map(row).join('')}` : ''; }).join('');
  const W = s.split(/\s+/), hit = x => { const n = norm(x); return W.every(w => n.includes(w)); }, u = AL.U.filter(U => hit(alHead(U) + ' ' + U.nm)), t = [], c = [];
  for (const U of AL.U) for (const T of U.T) if (hit(CARDS.prods[T.pi][1])) t.push([U, T]);
  for (const [ci, [ui, n]] of AL.pos){ const x = CARDS.cards[ci], m = x.n + ' ' + (x.a || ''); if (hit(m)) c.push([ci, ui, n, (norm(x.n).startsWith(s) || norm(x.a || '').startsWith(s) ? 0 : 1)]); }
  c.sort((a, b) => a[3] - b[3] || (AL.U[b[1]].uc === '616') - (AL.U[a[1]].uc === '616') || a[1] - b[1] || a[2] - b[2]);
  const o = (u.length ? `<h3>Universi</h3>${u.slice(0, 12).map(row).join('')}` : '') + (t.length ? `<h3>Titoli</h3>${t.slice(0, 5).map(([U, T]) => alL(T.p, null, CARDS.prods[T.pi][1], alHead(U), `${alHas(T.L)}/${T.L.length}`)).join('')}` : '') + (c.length ? `<h3>Figurine (${c.length})</h3>${c.slice(0, 80).map(([ci, ui, n]) => { const x = CARDS.cards[ci]; return alL('c', ci, x.n + (x.a ? ' / ' + x.a : ''), alHead(AL.U[ui]) + (AL.U[ui].nm !== alHead(AL.U[ui]) ? ' · ' + AL.U[ui].nm : ''), 'n. ' + n); }).join('')}${c.length > 80 ? '<p class="al-no">Ce ne sono altre: aggiungi una parola per restringere.</p>' : ''}` : '');
  return o || `<p class="al-no">Nessuna figurina per «${esc(AL.q)}».</p>`;
}

/* ---- il libro: la pagina sotto e il foglio che gira ---- */
const alPg = k => { const d = document.createElement('div'); d.className = 'al-pg'; d.innerHTML = alFace(k) + '<div class="al-sh"></div>'; return d; };
function alShow(k, hit){
  alStop(); AL.at = clamp(k, 0, AL.P.length - 1); $('.al-bk', AL.el).replaceChildren(alPg(AL.at)); alUi(hit);
}
function alUi(hit){
  $('.al-n', AL.el).textContent = AL.at ? `${AL.at} / ${AL.P.length - 1}` : 'Copertina'; $('[data-al=pv]', AL.el).disabled = !AL.at; $('[data-al=nx]', AL.el).disabled = AL.at === AL.P.length - 1;
  const p = AL.P[AL.at]; if (p.B) store.set(ALKEY, CARDS.cards[hit != null ? hit : p.B[0].L[0]].id);
  if (hit != null){ const b = $(`.al-s[data-i="${hit}"]`, AL.el); if (b){ b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 2200); } }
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
  const el = AL.el = document.createElement('section'); el.id = 'al'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Archivio delle varianti');
  el.innerHTML = `<div class="al-top"><b>Archivio delle varianti</b><button class="al-b r" data-al="x" aria-label="Chiudi l'album"><svg class="i"><use href="#i-close"/></svg></button></div><div class="al-bk"></div><div class="al-bar"><button class="al-b" data-al="ix">Indice</button><div><button class="al-b r" data-al="pv" aria-label="Pagina precedente"><svg class="i"><use href="#i-back"/></svg></button><span class="al-n" aria-live="polite"></span><button class="al-b r" data-al="nx" aria-label="Pagina successiva"><svg class="i"><use href="#i-next"/></svg></button></div></div>`;
  $('#app').insertBefore(el, $('#cardWrap'));
  let D = null, mute = 0;
  el.addEventListener('click', e => {
    if (performance.now() < mute){ e.preventDefault(); e.stopPropagation(); return; } const b = e.target.closest('[data-al]'); if (!b) return; const a = b.dataset.al;
    if (a === 'x') alClose(); else if (a === 'ix'){ if (AL.at !== 1) alGo(1); } else if (a === 'pv') alGo(AL.at - 1); else if (a === 'nx') alGo(AL.at + 1);
    else if (a === 'to'){ if (document.activeElement) document.activeElement.blur(); const i = b.dataset.i != null ? +b.dataset.i : null; alGo(i != null ? alPageOf(i) : +b.dataset.p, i); }
    else if (a === 'ex'){ const u = b.dataset.u; if (!AL.open.delete(u)) AL.open.add(u); const s = $('.al-sc', el), t = s.scrollTop; s.innerHTML = alIx(); s.scrollTop = t; }
    else if (a === 'card'){ const ci = +b.dataset.i; openCard(ci, true, { alb: 1 }); }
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
  addEventListener('resize', () => { const t = document.activeElement; if (AL.on && !(t && t.type === 'search')) alFit(); });
}
// rifà le pagine se lo schermo o l'archivio sono cambiati, restando sulla stessa figurina
function alFit(ci){
  const p = AL.P[AL.at], keep = ci != null ? ci : p && p.B ? p.B[0].L[0] : null; let id = keep != null && CARDS.cards[keep] ? CARDS.cards[keep].id : null;
  if (AL.dirty) alBuild(); const re = alPages(); let to = AL.at; if ((re || ci != null) && id){ const i = CARDS.cards.findIndex(c => c.id === id), k = i >= 0 ? alPageOf(i) : -1; if (k >= 0) to = k; }
  const s = $('.al-sc', AL.el), t = s && s.scrollTop; alShow(to); const n = $('.al-sc', AL.el); if (n && t) n.scrollTop = t;
}
async function alOpen(){
  if (!CARDS) await loadCards(); if (!CARDS || !doc){ toast('L\'archivio non è ancora pronto: riprova tra un attimo'); return; }
  if (!AL.el) alDom(); AL.ph.clear(); AL.el.hidden = false; AL.on = true; AL.q = ''; AL.at = 0; BB('album'); if (AL.dirty) alBuild(); alPages(); alShow(0); $('[data-al=x]', AL.el).focus({ preventScroll: true });
}
function alClose(){ if (!AL.on) return; alStop(); AL.on = false; AL.el.hidden = true; $('.al-bk', AL.el).replaceChildren(); schedule(); }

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
  new MutationObserver(() => { if (AL.on && $('#cardWrap').hidden){ const c = last; last = -1; alFit(c >= 0 && AL.pos.has(c) ? c : null); } }).observe($('#cardWrap'), { attributes: true, attributeFilter: ['hidden'] });
  // «mostra sulla mappa» e simili: l'album si fa da parte
  const fly0 = flyTo; flyTo = function(){ alClose(); return fly0.apply(this, arguments); };
  document.addEventListener('click', e => { if (!AL.on || !e.target.closest('#card')) return; const b = e.target.closest('button'); if (b && b.dataset.c !== 'close' && $('#cardWrap').hidden) alClose(); });
}
addEventListener('keydown', e => {
  if (!AL.on || !$('#cardWrap').hidden || !$('#lbx').hidden) return; const typ = e.target.type === 'search';
  if (e.key === 'Escape') alClose(); else if (!typ && e.key === 'ArrowRight') alGo(AL.at + 1); else if (!typ && e.key === 'ArrowLeft') alGo(AL.at - 1); else if (e.key !== 'Tab' && !typ && e.key !== 'Enter' && e.key !== ' '){ e.stopImmediatePropagation(); return; } else { e.stopImmediatePropagation(); return; }
  e.preventDefault(); e.stopImmediatePropagation();
}, true);
window.__al = AL;
