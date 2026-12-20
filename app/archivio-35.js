'use strict';
/* Sacred Timeline — l'archivio che risponde. Script classico: usa le variabili di index.html e si carica subito dopo la mappa (needApp('archivio')).
   1 la ricerca che capisce le domande (U05) · 2 i rapporti con un testimone (Q04) · 3 il giro con Destino (M06) ·
   4 tutto senza rete (U06) · 5 i rami strappati, i What If dell'utente (V04) */

/* ================= 1. one search bar: names, titles, places, universes… and questions, answered from the dossiers (no network needed) ================= */
const QA = { cat: null, p: null, ix: null, ixK: '', ti: null, ans: null, more: {} };
const qaLoad = () => QA.cat ? Promise.resolve(QA.cat) : QA.p || (QA.p = fetchJson('data/catalogo616.json').then(d => { QA.cat = d; if (!results.hidden) searchRun(); return d; }).catch(() => { QA.p = null; }));
const qaS = s => ' ' + norm(s || '').replace(/[’'`]/g, ' ').replace(/[^a-z0-9:+&-]+/g, ' ').replace(/[:]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
const qaW = s => qaS(s).trim().split(' ').filter(Boolean);
const QA_STOP = new Set('il lo la i gli le l un uno una di del dello della dei degli delle d da dal dallo dalla dai dagli in nel nello nella nei negli nelle n a al allo alla ai agli alle con per su sul sulla tra fra e ed o che chi cosa cos come dove dov quando quanto quanta quanti quante quale quali qual perche si ci ne mi ti lo li sono sia e era erano stato stata stati ha hanno ho aveva fa fanno film serie titolo titoli personaggio personaggi mcu mi dici dimmi sai sapere ma poi ancora adesso ora oggi alla fine tutti tutte tutto'.split(' '));
const qaPl = (n, a, b) => `${n.toLocaleString('it-IT')} ${n === 1 ? a : b}`;
const qaSent = b => (b || '').match(/[^.!?]+(?:\.(?=\w)[^.!?]+)*[.!?]+["”»)]*|[^.!?]+$/g)?.map(s => s.trim()).filter(Boolean) || [];
const qaCut = (s, n) => { s = (s || '').trim(); if (s.length <= n) return s; const k = s.lastIndexOf(' ', n); return s.slice(0, k > 40 ? k : n).replace(/[,;:]$/, '') + '…'; };
const qaFem = c => /^(decedut|prigionier|imprigionat|attiv|distrutt|potat)a\b/i.test(c.s || '') || /\b(donna|figlia|sorella|moglie|madre|regina|principessa)\b/i.test((c.v || '') + ' ' + qaSent(c.b)[0]);

// --- who: a name (or a piece of it, an alias, a nickname, a small mistake) → the dossiers, the best first
function qaIndex(){
  const k = cv + '|' + CARDS.cards.length; if (QA.ixK === k && QA.ix) return QA.ix; QA.ixK = k; const ddp = CARDS.prods.findIndex(p => p[1] === 'Avengers: Doomsday');
  QA.ix = CARDS.cards.map((c, ci) => { const ns = [c.n, (c.n.match(/"([^"]+)"/) || [])[1], c.n.replace(/\s*"[^"]*"\s*/, ' '), ...(c.a || '').split(/\s*[\/,;]\s*/)].filter(Boolean).map(x => qaS(x.replace(/\(.*?\)/g, ' ')).trim()).filter((x, i, a) => x && a.indexOf(x) === i); const n = (c.ap || []).length; const film = (c.ap || []).some(a => titleInfo(a[0]).ty === 'film'); return { ci, ns, film, w: ns.map(x => x.split(' ')), pop: Math.min(26, Math.sqrt(n) * 3.2) + ((c.uc || '616') === '616' && (c.k || 'sl') === 'sl' ? 7 : 0) - (n ? 0 : 12) + (film ? 16 : 0) + ((c.ap || []).some(a => a[0] === ddp) ? 9 : 0) }; });
  QA.lg = doc.items.filter(i => i.t === 'img' && i.tt && !LOGO_PI.has(i.id)).map(i => ({ id: i.id, t: i.tt, w: qaW(i.tt) }));
  QA.ti = CARDS.prods.map((p, pi) => ({ pi, n: qaS(p[1]).trim(), w: qaW(p[1]) }));
  return QA.ix;
}
function qaClean(ph){ const w = qaW(ph); let i = 0, j = w.length; while (i < j && QA_STOP.has(w[i])) i++; while (j > i && QA_STOP.has(w[j - 1])) j--; return w.slice(i, j); }
const QA_NICK = { cap: 'steve rogers', spidey: 'peter parker', spiderman: 'peter parker', tony: 'tony stark', destino: 'dottor destino', doom: 'dottor destino', strange: 'stephen strange', lasorellastark: 'morgan stark', profx: 'charles xavier', nat: 'natasha romanoff' };
function qaForms(w){ w = w.map(x => ({ sue: 'susan', spidey: 'spider-man', cap: 'captain' })[x] && w.length > 1 ? { sue: 'susan', spidey: 'spider-man', cap: 'captain' }[x] : x); // the words as written, plus the other names of the same character
  const out = [w], k = cmp(w.join(' ')); if (QA_NICK[k]) out.push(QA_NICK[k].split(' ')); for (const [s, i] of SYN_IX) if (s === k) for (const a of SYN[i]){ const q = qaW(a); if (cmp(a) !== k) out.push(q); } return out;
}
function qaWho(ph, o = {}){
  const L = qaWho0(ph, o); if (L.length || !/ (zia|zio|signor|signora|dottor|dottore|dottoressa|professor|professore|re|regina|principe|principessa|agente|comandante|capitano|padre|lord|lady|il piccolo) /.test(qaS(ph))) return L;
  return qaWho0(qaS(ph).replace(/ (zia|zio|signor|signora|dottor|dottore|dottoressa|professor|professore|re|regina|principe|principessa|agente|comandante|capitano|padre|lord|lady|piccolo) /g, ' '), o);
}
function qaWho0(ph, o){
  let uc = null; ph = ph.replace(/\b(?:terra|universo|u)[\s-]*(\d{3,6})\b|\b(\d{3,6})\b/i, (_, a, b) => { uc = a || b; return ' '; });
  const w = qaClean(ph); if (!w.length) return []; const F = qaForms(w), R = [];
  for (const e of qaIndex()){
    const c = CARDS.cards[e.ci]; if (uc && String(c.uc) !== uc) continue; let s = 0;
    for (const f of F){ const j = f.join(' '); for (let i = 0; i < e.ns.length; i++){ const nw = e.w[i]; let q = 0;
      if (e.ns[i] === j) q = f.length > 1 || e.pop > 26 ? 100 : 86; else if (f.every(x => nw.includes(x))) q = 66 + 22 * f.length / nw.length + (nw[0] === f[0] || nw[nw.length - 1] === f[f.length - 1] ? 4 : 0);
      else if (f.length > 1 && f.every(x => nw.some(y => y === x || (x.length > 2 && y.startsWith(x))))) q = 66; else if (nw.length > 1 && nw.every(x => f.includes(x))) q = 70 + nw.length * 4; else if (o.loose && nw.length === 1 && nw[0].length > 3 && f.includes(nw[0])) q = 48;
      else if (f.length === nw.length && f.join('').length > 4 && osa(f.join(' '), nw.join(' '), 2) <= (f.join('').length > 8 ? 2 : 1)) q = 52; else if (f.length === 1 && f[0].length > 4 && nw.some(x => Math.abs(x.length - f[0].length) < 2 && osa(x, f[0], 1) <= 1)) q = 40; if (q > s) s = q; } }
    if (s) R.push({ ci: e.ci, c, s: s + e.pop, m: s });
  }
  R.sort((a, b) => b.s - a.s); const seen = new Set(), out = []; for (const r of R){ const k = o.vari ? r.c.id : norm(r.c.n); if (seen.has(k)) continue; seen.add(k); out.push(r); if (out.length >= 6) break; }
  if (!out.length) return out; const top = out[0]; return out.filter((r, i) => !i || (o.vari && norm(r.c.n) === norm(top.c.n) && r.s > top.s - 24) || (top.m < 96 && r.m >= top.m - 8 && r.s > top.s - 16 && r.s > 70)).slice(0, o.n || 3);
}
// --- which title
function qaTitle(ph){
  qaIndex(); const w = qaW(ph).filter(x => !['film', 'serie', 'il', 'la', 'titolo', 'del', 'della', 'di', 'nel', 'in', 'al', 'alla', 'nella'].includes(x) || 0); if (!w.length) return null; const j = w.join(' '); let best = null;
  for (const t of QA.ti){ const core = t.w.filter(x => !QA_STOP.has(x) || /^\d/.test(x)); let s = 0; if (t.n === j || t.n === qaW(ph).join(' ')) s = 100; else if (w.every(x => t.w.includes(x))) s = 55 + 30 * w.length / t.w.length; else if (core.length && core.every(x => w.includes(x)) && core.join('').length > 3) s = 50 + core.length * 5; else if (j.length > 5 && osa(j, t.n, 2) <= 2) s = 50; else if (j.length > 5 && t.w.length > 1 && osa(j, t.w.slice(-w.length).join(' '), 1) <= 1) s = 48; if (!s) continue;
    const ty = titleInfo(t.pi).ty; if (ty === 'film') s += 4; if (s > (best ? best.s : 0)) best = { pi: t.pi, s }; }
  return best && best.s >= 50 ? best : null;
}
// --- which place of the catalogue (with the corrections made in the app)
function qaPlaces(){ const L = QA.cat ? { ...QA.cat.luoghi } : {}, e = doc.cat616 || {}; if (e.nuovi) Object.assign(L, e.nuovi); return L; }
function qaPlace(k){ const L = qaPlaces()[k]; if (!L) return null; const e = ((doc.cat616 || {}).p || {})[k] || {}; return { k, n: e.nome || L[0], d: e.dove || L[1], z: e.zona || L[2], ll: e.ll || (L[4] != null ? [L[4], L[5]] : null) }; }
const qaUses = k => (QA.cat ? QA.cat.titoli : []).filter(t => t[2].some(v => v[0] === k)).map(t => [t[0], t[2].find(v => v[0] === k)[1]]);
function qaPlaceFind(ph, n = 3){
  const w = qaClean(ph).filter(x => !['degli', 'del', 'della', 'dei', 'di'].includes(x)).map(x => x === 'torre' ? 'tower' : x); if (!w.length || !QA.cat) return []; const j = w.join(' '), R = [];
  for (const k in qaPlaces()){ const p = qaPlace(k), a = qaW(p.n).map(x => x === 'torre' ? 'tower' : x), b = [...a, ...qaW(p.d)]; let s = 0; if (a.join(' ') === j || qaClean(p.n).join(' ') === j) s = 100; else if (w.every(x => a.includes(x))) s = 62 + 20 * w.length / a.length; else if (w.every(x => b.includes(x))) s = 45 + 10 * w.length / b.length; else if (j.length > 4 && a.some(x => x.length > 4 && osa(x, w[w.length - 1], 1) <= 1) && w.length === 1) s = 44; if (s) R.push({ p, s: s + Math.min(8, qaUses(k).length) }); }
  return R.sort((a, b) => b.s - a.s).slice(0, n);
}
// --- universes
function qaUni(ph){
  const m = /(?:^|\D)(\d{3,6})(?:\D|$)/.exec(ph), L = [...META.uni.values()].filter(U => META.lineInfo.has(U.key)); if (m){ const U = L.find(u => String(u.uc) === m[1]); return U ? [U] : []; }
  const w = qaClean(ph).filter(x => !['universo', 'terra', 'linea', 'temporale', 'ramo', 'mondo'].includes(x)); if (!w.length) return []; return L.filter(U => { const b = qaW(uniName(U) + ' ' + uniLabel(U.uc)); return w.every(x => b.some(y => y === x || (x.length > 4 && y.startsWith(x)))); }).slice(0, 5);
}

/* ---- where the map flies ---- */
const qaAp = a => a ? { t: 'l', id: a[1], li: a[2], pi: a[0] } : null;
const qaLast = c => { const iso = todayIso(), L = (c.ap || []).filter(a => /[fcn]/.test(a[3]) && (prodDate(a[0]) <= iso || qaT(a[0]) === 'Avengers: Doomsday')); return L[L.length - 1] || (c.ap || []).filter(a => /[fcn]/.test(a[3])).pop() || (c.ap || [])[0]; };
const qaFirst = c => (c.ap || []).find(a => /[fcn]/.test(a[3])) || (c.ap || [])[0];
const qaT = pi => CARDS.prods[pi][1];
function qaGo(g){
  if (!g) return; results.hidden = true; q.blur(); if (g.t !== 'c' && g.t !== 't') closeCard();
  if (g.t === 'l'){ if (MV.on) mvInstantOff(); const it = byId.get(g.id); if (it) flyToLine(it, Math.min(g.li, textParts(it).length - 1)); else goProd(g.pi); }
  else if (g.t === 'p') goProd(g.pi); else if (g.t === 'c') openCard(g.ci, true); else if (g.t === 't') openTitle(g.pi, true); else if (g.t === 'u') goUni(g.key);
  else if (g.t === 'k'){ const p = qaPlace(g.k); if (p && p.ll){ toast('Apro il mondo…'); needMondi().then(() => { $('#toast').hidden = true; return c6Fly(g.k); }, appMiss).catch(() => toast('Il luogo non si è aperto: riprova')); } else { const u = qaUses(g.k)[0], pi = u ? CARDS.prods.findIndex(x => x[1] === u[0]) : -1; if (pi >= 0) goProd(pi); } }
  else if (g.t === 'path') startPath(g.ci); else if (g.t === 'logo') goLogo(g.id); else if (g.t === 'room') ddPlay(g.id); else if (g.t === 'w') needMondi().then(() => w6Open({ u: g.u }), appMiss); else if (g.t === 'ramo') rmGo(g.id); else if (g.t === 'q'){ q.value = g.q; searchRun(); q.focus(); }
}

/* ---- how somebody died: the status, the note of the title, the report ---- */
const QA_DIE = /\b(muore|muoiono|mor[iì]|morir[eàa]|perde la vita|(?:viene|vengono|è|sono stat[ie]|stat[oa]) (?:uccis|assassinat|giustiziat|ferit\w a morte|dissolt|decapitat|divorat|disintegrat)\w*|uccis[oa]\b|si sacrifica\w*|decedut\w|trafitt\w|giustiziat\w|assassinat\w|l'uccisione|la sua morte|polverizzat\w)/i;
const qaSelf = t => QA_DIE.test((t || '').replace(/\b(ha|hanno|aver|avere|avendo|aveva|avevano|avrebbe)\s+(\w+\s+)?uccis\w+/gi, ' ').replace(/\b(uccide|uccidono|uccidendo|vendicare|vendica)\b.*$/i, ' '));
function qaDeath(c){
  const s = c.s || '', par = (/\((.*)\)/.exec(s) || [])[1] || '', A = (c.ap || []).filter(a => a[3] !== 'r'); let ap = null, tx = '';
  const byTitle = t => { const n = qaS(t); let b = null; for (const a of A){ const p = qaS(qaT(a[0])).trim(), tail = p.replace(/^(avengers|captain america|thor|spider-man|x-men|guardiani della galassia|black panther|doctor strange|ant-man and the wasp)\s+/, ''); for (const x of [p, tail]) if (x.length > 4 && n.includes(' ' + x + ' ') && (!b || x.length > b[1])) b = [a, x.length]; } return b && b[0]; };
  if (par) ap = byTitle(par);
  const notes = A.filter(a => qaSelf(a[4]));
  if (!ap && notes.length) ap = notes[notes.length - 1]; if (ap && ap[4] && (qaSelf(ap[4]) || /che l[oa] uccide/.test(ap[4]))) tx = ap[4];
  const bs = qaSent(c.b).filter(qaSelf), last = bs[bs.length - 1]; if (!tx && last){ tx = last; if (!ap) ap = byTitle(last); }
  if (!ap && /^\d{4}$/.test(par)){ const Y = A.filter(a => String(titleInfo(a[0]).y || '').includes(par)); ap = Y.filter(a => /[fcn]/.test(a[3])).pop() || Y.pop() || null; }
  if (!tx && par && !/^(in )/i.test(par) && !/^\d/.test(par)) tx = par[0].toUpperCase() + par.slice(1) + '.';
  return { dead: /^(decedut|uccis|mort)/i.test(s), ap: ap || (/^decedut/i.test(s) ? qaLast(c) : null), sure: !!ap, tx, yr: /^\d{4}$/.test(par) ? par : '' };
}
// the place of the catalogue where it happens
function qaDeathPlace(c, pi){
  if (!QA.cat || pi == null) return null; const t = QA.cat.titoli.find(x => x[0] === qaT(pi)); if (!t) return null;
  const nm = [...new Set([...qaW(c.n.replace(/".*?"/, ' ')), ...(c.a || '').split('/').flatMap(x => qaW(x))])].filter(x => x.length > 2 && !QA_STOP.has(x) && !['man', 'the', 'von'].includes(x)).map(x => x.replace(/[^a-z0-9-]/g, '')); if (!nm.length) return null;
  const N = `(?:${nm.join('|')})`, r1 = new RegExp(`(?:muore|muoiono|morte di|uccis[oa]|uccidono|uccide|uccise|sacrifica|perde)(?: \\w+){0,3} ${N}\\b`), r2 = new RegExp(`\\b${N}(?: \\w+){0,4} (?:muore|si sacrifica|viene ucciso|viene uccisa|cade)\\b`);
  const v = t[2].find(x => x[1] && (r1.test(qaS(x[1])) || r2.test(qaS(x[1])))); return v ? { p: qaPlace(v[0]), tx: ((doc.cat616 || {}).n || {})[t[0] + '|' + v[0]] || v[1] } : null;
}

/* ---- the questions ---- */
const qaAlive = c => /^(in vita|attiv)/i.test(c.s || '');
const qaSub = c => [c.us || c.u, (c.i || '').split(/;\s*/)[0]].filter(Boolean).join(' · ');
const qaTag = (c, many) => many && c.us && c.uc !== '616' ? `${c.n} (${c.us})` : c.n;
function qaDieAns(r, many){
  const c = r.c, d = qaDeath(c), n = qaTag(c, many), pl = d.ap && qaDeathPlace(c, d.ap[0]), b = [['Fascicolo', { t: 'c', ci: r.ci }]];
  if (!d.dead && !(d.sure && d.tx && !qaAlive(c))){ const st = (c.s || 'Sorte ignota').replace(/\s*\(/, ': ').replace(/\)$/, ''); return { t: qaAlive(c) ? `${n} è ancora in vita` : `${n}: ${st.toLowerCase()}`, x: qaAlive(c) ? [(/\((.*)\)/.exec(c.s) || [])[1], qaLast(c) ? `Ultima presenza in ${qaT(qaLast(c)[0])}` : ''].filter(Boolean).map(z => z[0].toUpperCase() + z.slice(1) + '.').join(' ') : qaCut(qaSent(c.b).pop(), 180), g: qaAp(qaLast(c)), b }; }
  if (pl && pl.p) b.unshift([pl.p.ll ? pl.p.n : pl.p.n, { t: 'k', k: pl.p.k }]);
  const y = d.yr || (d.ap && String(titleInfo(d.ap[0]).y || '').match(/^\d{4}$/)?.[0]) || '';
  return { t: d.sure ? `${n} muore in ${qaT(d.ap[0])}${pl && pl.p ? ': ' + pl.p.n : ''}` : `${n} è ${qaFem(c) ? 'morta' : 'morto'}${d.yr ? ' nel ' + d.yr : ''}`, x: qaCut([d.tx || (pl && pl.tx) || '', pl && pl.p && pl.p.d ? pl.p.d[0].toUpperCase() + pl.p.d.slice(1) + '.' : '', !d.sure ? 'L\'archivio non dice in quale titolo.' : y ? `Nella storia è il ${y}.` : ''].filter(Boolean).join(' '), 260), g: qaAp(d.ap), b };
}
const QA_REL = [[/\bpadr|\bpapa\b|\bgenitor/, /^(padre|genitor|madre)/, 'i genitori'], [/\bmadre|\bmamma/, /^madre/, 'la madre'], [/\bfigli/, /^figli/, 'i figli'], [/\bmogli|\bmarit|\bspos/, /^(ex )?(moglie|marito|spos)/, 'il coniuge'], [/\bfratell|\bsorell/, /^(fratell|sorell|gemell)/, 'fratelli e sorelle'], [/\bcompagn|\bfidanzat|\bama\b|innamorat|\bsta con\b/, /./, 'i legami', 'r'], [/\bnemic/, /./, 'i nemici', 'n'], [/\bamic|\balleat|\bcompagni/, /./, 'gli alleati', 'a'], [/\bfamiglia|\bparent/, /./, 'la famiglia', 'f'], [/\bnonn/, /^nonn/, 'i nonni'], [/\bzi[oa]\b/, /^zi[oa]/, 'gli zii'], [/\bcugin/, /^cugin/, 'i cugini'], [/\bmentor|\bmaestr/, /^(mentor|maestr)/, 'i mentori']];
const QA_INT = /^\s*(dove|dov|chi|come|quando|quant[oiae]|cosa|che|cos|qual|quale|quali|perche|in che|in quali|in quale|di che|da che|da dove|con chi|e viv|e mort|e ancora|e stat|mi dici|dimmi|sai)\b/;
const qaIsQ = raw => /\?\s*$/.test(raw) || QA_INT.test(norm(raw).replace(/[’']/g, ' ').replace(/è/g, 'e'));
function qaAsk(raw){
  if (!CARDS || !META.ready) return null;
  const s = qaS(raw).replace(/ (terra|universo|u)-(\d)/g, ' $1 $2'), ask = qaIsQ(raw);
  if (!ask && !/ (muore|muoiono|uccis[oa]|poteri|doppiatore|doppiatrice|interprete|regista|trama|cast|apparizione|(padre|madre|figlio|figlia|moglie|marito|fratello|sorella|nemici|amici|alleati|famiglia|universo|morti|voce|attore) (di|del|in|nel|d|italiana)) /.test(s)) return null;
  const W = s.trim().split(' '), cut = words => { const d = new Set(words.split(' ')); return W.filter(w => !d.has(w)).join(' '); }, many = L => L.length > 1, G = 'chi che quali quale qual cosa come dove dov quando quanto quanti quante e ed ha hanno ho aveva stato stata stati state ancora mai poi adesso ora oggi film serie titolo titoli personaggio personaggi si ci c perche in nel nella di del della dei delle da dal dalla il lo la i gli le l un una ';
  const iso = todayIso(), dos = r => ['Fascicolo', { t: 'c', ci: r.ci }], tAns = (pi, t, x, b) => ({ t, x, g: { t: 'p', pi }, b: [['Scheda del titolo', { t: 't', pi }], ...(b || [])] }), ret = (ent, a) => { a = (a || []).filter(Boolean); return a.length ? { ent, a: a.slice(0, 3) } : null; }, n1 = L => L.length ? L[0].c.n : ''; let m, r;
  // numbers
  if ((m = / quant[ieoa] (universi|terre|personaggi|fascicoli|titoli|film|serie|corti|videogiochi|luoghi|morti|prigionieri) /.exec(s)) && !qaClean(cut(G + 'quanta universi terre fascicoli corti videogiochi luoghi morti prigionieri esistono mappa sulla archivio nell conti uscite usciti')).length){
    const k = m[1], P = CARDS.prods, ty = t => P.filter((p, i) => titleInfo(i).ty === t && p[2] <= iso).length, pr = ddBuild() ? ddTrophies().map(i => CARDS.cards[i]) : [];
    const v = k === 'universi' || k === 'terre' ? [`${qaPl(META.lineInfo.size, 'universo', 'universi')} sulla mappa`, 'Ognuno col suo ramo. Si vedono tutti insieme nel Multiverso.'] : k === 'personaggi' || k === 'fascicoli' ? [`${qaPl(CARDS.cards.length, 'fascicolo', 'fascicoli')} in archivio`, 'Ogni variante ha il suo.'] : k === 'morti' ? [`${qaPl(CARDS.cards.filter(c => /^decedut/i.test(c.s || '')).length, 'morto', 'morti')} in archivio`, 'Contando ogni variante.'] : k === 'prigionieri' ? [`${qaPl(pr.length, 'prigioniero', 'prigionieri')} del Dottor Destino`, pr.map(c => c.n).join(', ') + '.'] : k === 'luoghi' && QA.cat ? [`${qaPl(Object.keys(qaPlaces()).length, 'luogo', 'luoghi')} nel catalogo`, 'Si aprono nei Mondi 3D.'] : k === 'titoli' ? [`${qaPl(P.filter(p => p[2] <= iso).length, 'titolo uscito', 'titoli usciti')}`, `E ${P.filter(p => p[2] > iso).length} in arrivo.`] : k === 'film' ? [`${ty('film')} film`, 'Già usciti, di tutti gli universi.'] : k === 'serie' ? [`${ty('serie')} stagioni di serie`, 'Già uscite.'] : k === 'corti' ? [`${ty('corto')} corti`, 'Già usciti.'] : k === 'videogiochi' ? [`${ty('gioco')} videogiochi`, 'Già usciti.'] : null;
    return v ? { ent: '', a: [{ t: v[0], x: v[1], b: [] }] } : null;
  }
  // the trophy room, Battleworld
  if (/ (prigionier\w*|trofei) /.test(s) && !/ (?:e|perche) (?!prigionier)\w+ prigionier/.test(s) || (/ battleworld /.test(s) && / chi /.test(s))){
    const bw = / battleworld /.test(s), L = bw ? CARDS.cards.map((c, ci) => ({ c, ci })).filter(x => /battleworld/i.test(x.c.s || '')) : ddBuild() ? ddTrophies().map(ci => ({ c: CARDS.cards[ci], ci })) : [];
    if (L.length) return ret('', [{ t: bw ? `Su Battleworld: ${qaPl(L.length, 'nome', 'nomi')}` : `${qaPl(L.length, 'prigioniero', 'prigionieri')} del Dottor Destino`, x: L.map(x => x.c.n).join(', ') + '.', g: qaAp(qaLast(L[0].c)), b: [[bw ? 'Apri Battleworld' : 'Entra nella sala dei trofei', { t: 'room', id: bw ? 'bw' : 'vetro' }]] }]);
  }
  // two characters together
  if (/ (insieme|incontran[o]?|incontra|incontrat[ie]|in comune) /.test(s)){
    const x = W.filter(w => !'chi che quali quale in film titoli serie titolo sono stanno appaiono compaiono insieme si incontrano incontrati comune dove quando hanno mai volta prima i il la lo hanno sono'.split(' ').includes(w)).join(' '), q2 = x.split(/ (?:e|ed|con|incontra) /);
    if (q2.length > 1){ const A = qaWho(q2[0], { n: 1 })[0], B = qaWho(q2.slice(1).join(' '), { n: 1 })[0];
      if (A && B){ const inB = new Map(B.c.ap.filter(a => /[fcn]/.test(a[3])).map(a => [a[0], a])), L = A.c.ap.filter(a => /[fcn]/.test(a[3]) && inB.has(a[0])), T = L.map(a => qaT(a[0]));
        return ret(A.c.n, [{ t: T.length ? `${A.c.n} e ${B.c.n}: ${qaPl(T.length, 'titolo', 'titoli')} insieme` : `${A.c.n} e ${B.c.n} non compaiono mai insieme`, x: T.length ? qaCut(`Il primo è ${T[0]}${T.length > 1 ? `. Poi ${T.slice(1, 9).join(', ')}` : ''}${T.length > 9 ? ` e altri ${T.length - 9}` : ''}.`, 330) : '', g: L.length ? qaAp(L[0]) : null, b: [[A.c.n, { t: 'c', ci: A.ci }], [B.c.n, { t: 'c', ci: B.ci }]] }]); } }
  }
  // who dies in a title
  if ((m = / (?:chi (?:e )?(?:muore|muoiono|morto|morti|cade|si sacrifica|sono i morti)|quali personaggi muoiono|(?:i )?morti) (?:in|nel|nella|di|del|durante|a) (.+) $/.exec(s))){
    const T = qaTitle(m[1]); if (T){ const L = []; CARDS.cards.forEach((c, ci) => { const a = (c.ap || []).find(x => x[0] === T.pi && x[3] !== 'r'); if (!a) return; const d = qaDeath(c); if ((d.dead && d.sure && d.ap && d.ap[0] === T.pi) || (/^\W*(muore|viene uccis|si sacrifica|vengono uccis|uccis[oa] da)/i.test(a[4] || '') && !/torna in vita|sopravviv/i.test(a[4]))) L.push({ c, ci, a }); }); L.sort((a, b) => (b.c.ap || []).length - (a.c.ap || []).length);
      return ret(qaT(T.pi), [tAns(T.pi, L.length ? `In ${qaT(T.pi)}: ${qaPl(L.length, 'morto', 'morti')} in archivio` : `In ${qaT(T.pi)} l'archivio non registra morti`, qaCut(L.slice(0, 16).map(x => x.c.n).join(', ') + (L.length > 16 ? ` e altri ${L.length - 16}` : ''), 420), L.slice(0, 3).map(x => [x.c.n, { t: 'l', id: x.a[1], li: x.a[2], pi: T.pi }]))]); }
  }
  // death, or still alive
  if (/ (muor\w*|mort[oaie]|mori|uccis\w*|uccid\w*|sacrific\w*|viv[oa]|fine) /.test(s)){
    const x = cut(G + 'muore muoiono morto morta morti morte mori morire ucciso uccisa uccide uccise sacrifica sacrificato sacrificata vivo viva fine fa fatto veramente davvero qualcuno'), L = qaWho(x);
    if (L.length){ const A = L.map(q3 => qaDieAns(q3, many(L))); if (/ (muore|morto|morta|uccide|ucciso) /.test(s) && qaAlive(L[0].c) && L.length < 3) for (const v of qaWho(x, { vari: true, n: 6 })) if (A.length < 3 && norm(v.c.n) === norm(L[0].c.n) && v.ci !== L[0].ci){ const d = qaDeath(v.c); if ((d.dead || d.tx) && d.sure) A.push(qaDieAns(v, true)); } return ret(n1(L), A); }
  }
  // the voice, the actor
  if (/ (doppia\w*|voce) /.test(s)){ const L = qaWho(cut(G + 'doppia doppiato doppiata doppiatore doppiatrice doppiatori voce italiana italiano voci')), R = L.filter(q3 => q3.c.di && q3.c.di.length); if (R.length) return ret(n1(R), R.map(q3 => ({ t: `${q3.c.n}: ${q3.c.di.map(d => d[0]).slice(0, 3).join(', ')}`, x: 'Voce italiana.' + (q3.c.i ? ` In originale ${q3.c.i.split(/;\s*/)[0]}.` : ''), g: qaAp(qaLast(q3.c)), b: [dos(q3)] }))); if (L.length) return ret(n1(L), [{ t: `Di ${n1(L)} l'archivio non ha la voce italiana`, x: L[0].c.i ? 'In originale ' + L[0].c.i.split(/;\s*/)[0] + '.' : '', g: qaAp(qaLast(L[0].c)), b: [dos(L[0])] }]); }
  if (/ (interpret\w*|recita\w*|attore|attrice|interprete|attori) /.test(s)){
    const x = cut(G + 'ruolo ruoli interpreta interpretato interpretata interpretano interprete recita recitato attore attrice attori fa fatto'), xw = qaClean(x), R = [];
    if (xw.length > 1) CARDS.cards.forEach((c, ci) => { if (c.i && c.i.split(/[;,(]/).some(y => xw.every(z => qaW(y).map(k => k.replace(/\W/g, '')).includes(z.replace(/\W/g, ''))))) R.push({ c, ci }); });
    if (R.length){ R.sort((a, b) => b.c.ap.length - a.c.ap.length); const nm = (R[0].c.i.split(/[;,(]\s*/).find(y => xw.every(z => qaW(y).includes(z))) || x).trim(), N = [...new Set(R.map(y => y.c.n + (y.c.uc !== '616' && y.c.us ? ` (${y.c.us})` : '')))]; return ret('', [{ t: `${nm}: ${qaPl(N.length, 'ruolo', 'ruoli')}`, x: qaCut(N.join(', '), 320), g: qaAp(qaLast(R[0].c)), b: R.slice(0, 3).map(y => [y.c.n, { t: 'c', ci: y.ci }]) }]); }
    const L = qaWho(x); if (L.length) return ret(n1(L), L.map(q3 => { const o = [...new Set((q3.c.ov || []).map(k => CARDS.cards[k] && CARDS.cards[k].i).filter(i => i && i !== q3.c.i))]; return { t: q3.c.i ? `${qaTag(q3.c, many(L))}: ${q3.c.i.split(/;\s*/).join(', ')}` : `Di ${q3.c.n} l'archivio non ha l'interprete`, x: o.length ? `Le altre versioni in archivio: ${o.slice(0, 5).join(', ')}.` : '', g: qaAp(qaFirst(q3.c)), b: [dos(q3)] }; }));
  }
  if (/ (poter[ie]|abilita|sa fare|capace) /.test(s)){ const L = qaWho(cut(G + 'poteri potere abilita sa fare capace')), P = L.filter(y => y.c.p && y.c.p !== '—'); if (L.length) return ret(n1(L), P.length ? P.slice(0, 2).map(q3 => ({ t: `I poteri di ${qaTag(q3.c, many(P))}`, x: qaCut(q3.c.p, 300), g: qaAp(qaLast(q3.c)), b: [dos(q3)] })) : [{ t: `Di ${n1(L)} l'archivio non ha i poteri`, x: '', g: qaAp(qaLast(L[0].c)), b: [dos(L[0])] }]); }
  // relations
  for (const [re, lb, lab, ty] of QA_REL){
    const i = W.findIndex(w => re.test(w)); if (i < 0 || !/ (chi|quali|qual|quanti|ha|e|di|del) /.test(s)) continue;
    const x = W.slice(i + 1).filter((w, j) => j || !['di', 'del', 'd'].includes(w)).join(' '), L = qaWho(x.length > 1 ? x : W.slice(0, i).join(' ')); if (!L.length) break; const q3 = L[0], R = (q3.c.rl || []).filter(y => (!ty || y[0] === ty) && (ty ? true : lb.test(y[2] || '')));
    if (!ty){ const E = R.filter(y => norm(y[2]).split(/[ /]/).includes(W[i])); if (E.length) R.splice(0, R.length, ...E); }
    const N = R.slice(0, 6).map(y => CARDS.cards[y[1]].n), lb2 = ty ? lab : W[i].replace(/^(padre|madre|figlia|figlio|moglie|marito|fratello|sorella|nonno|nonna|zio|zia|mentore|maestro)$/, w => ({ padre: 'il padre', madre: 'la madre', figlia: 'la figlia', figlio: 'il figlio', moglie: 'la moglie', marito: 'il marito', fratello: 'il fratello', sorella: 'la sorella', nonno: 'il nonno', nonna: 'la nonna', zio: 'lo zio', zia: 'la zia', mentore: 'il mentore', maestro: 'il maestro' }[w])).replace(/^(?!il |la |lo ).*$/, lab);
    return ret(q3.c.n, [{ t: N.length ? N.join(', ') : `L'archivio non registra ${lb2} di ${q3.c.n}`, x: N.length ? `${lb2[0].toUpperCase() + lb2.slice(1)} di ${q3.c.n}.` + (R.length > 6 ? ` E altri ${R.length - 6} nel fascicolo.` : '') : '', g: qaAp(qaLast(N.length ? CARDS.cards[R[0][1]] : q3.c)), b: N.length ? R.slice(0, 3).map(y => [CARDS.cards[y[1]].n, { t: 'c', ci: y[1] }]) : [dos(q3)] }]);
  }
  // first time, last time, where he appears
  if (/ (prima (apparizione|volta|presenza)|debutt\w*|esordi\w*|ultima (apparizione|volta|presenza)) /.test(s)){ const la = / ultima /.test(s), L = qaWho(cut(G + 'prima ultima apparizione volta presenza appare compare apparso apparsa debutta debutto debuttato esordio esordisce per vede visto')); if (L.length) return ret(n1(L), L.map(q3 => { const a = la ? qaLast(q3.c) : qaFirst(q3.c); return a ? { t: `${qaTag(q3.c, many(L))}: ${qaT(a[0])}`, x: `${la ? 'Ultima' : 'Prima'} presenza, ${fmtDate(prodDate(a[0]))}.${!la && q3.c.fu ? ` Nei fumetti: ${q3.c.fu.split(' · ')[0]}.` : ''}${a[4] ? ' ' + a[4] : ''}`, g: qaAp(a), b: [dos(q3)] } : null; })); }
  const onT = / (appare|compare|appaiono|compaiono|vede|vedono|apparizioni|presente|volte) /.test(s) || / (quali|che|quanti|quante) (film|serie|titoli|produzioni) /.test(s);
  if (onT && !/ chi (appare|compare) /.test(s)){
    const L = qaWho(cut(G + 'appare compare appaiono compaiono vede vedono apparizioni presente volte volta produzioni sta stanno fatto')); if (L.length) return ret(n1(L), L.slice(0, 2).map(q3 => { const A = q3.c.ap.filter(a => a[3] !== 'r'), F = A.filter(a => /[fcn]/.test(a[3])); return { t: `${qaTag(q3.c, many(L))}: ${qaPl(F.length || A.length, 'titolo', 'titoli')}`, x: qaCut((F.length ? F : A).map(a => qaT(a[0])).join(', '), 340) + '.' + (F.length && A.length > F.length ? ` In più ${qaPl(A.length - F.length, 'presenza indiretta', 'presenze indirette')}.` : ''), g: qaAp(qaLast(q3.c)), b: [dos(q3), ['Segui il suo percorso', { t: 'path', ci: q3.ci }]] }; }));
  }
  // titles
  const tq = (words, f) => { if (!words.split(' ').some(w => W.includes(w))) return null; const x = qaClean(cut('chi che quali cosa quando quanto quanti anno data ha e stato stata film serie ' + words)).join(' '), T = qaTitle(x); if (T) return f(T.pi, titleInfo(T.pi)); return null; };
  if (/ (esce|uscira|arriva|uscito|uscita) /.test(s)){ const x = qaClean(cut('chi che quando anno data uscita esce uscira arriva uscito uscira e film serie al cinema in')), lg = QA.lg.map(y => ({ y, s: x.length && x.every(w => y.w.includes(w)) ? x.length / y.w.length : 0 })).sort((a, b) => b.s - a.s)[0], T = qaTitle(x.join(' ')); if (lg && lg.s && (!T || T.s < 100) && (lg.s > 0.6 || !T)) return ret('', [{ t: `${lg.y.t}: ${/secret wars/i.test(lg.y.t) ? '17 dicembre 2027' : 'in arrivo'}`, x: /secret wars/i.test(lg.y.t) ? `Mancano ${Math.max(0, Math.ceil((Date.UTC(2027, 11, 17) - new Date(iso)) / 864e5))} giorni.` : 'È già sulla mappa, ma senza una data.', g: { t: 'logo', id: lg.y.id }, b: [] }]); }
  if ((r = tq('esce uscito uscita uscira uscite arriva', (pi, i) => ret(qaT(pi), [tAns(pi, `${qaT(pi)}: ${prodDate(pi) < '9999' ? fmtDate(prodDate(pi)) : 'data da annunciare'}`, prodDate(pi) > iso && prodDate(pi) < '9999' ? `Manca${Math.ceil((new Date(prodDate(pi)) - new Date(iso)) / 864e5) === 1 ? ' 1 giorno' : `no ${Math.ceil((new Date(prodDate(pi)) - new Date(iso)) / 864e5)} giorni`}.` : i.y ? `La storia si svolge: ${i.y}.` : '')])))) return r;
  if ((r = tq('diretto dirige regista regia diretta sceneggiatura scritto ideato creatore', (pi, i) => ret(qaT(pi), [tAns(pi, i.re ? `${qaT(pi)}: ${i.re}` : `Di ${qaT(pi)} l'archivio non ha la regia`, i.sc ? 'Sceneggiatura: ' + i.sc + '.' : '')])))) return r;
  if ((r = tq('dura durata episodi', (pi, i) => i.du ? ret(qaT(pi), [tAns(pi, `${qaT(pi)}: ${i.du}`, '')]) : null))) return r;
  if ((r = tq('ambientato ambientata svolge girato girata luoghi location posti si', (pi, i) => { if (!/ (ambientat[oa]|svolge|girat[oa]|luoghi|location|posti) /.test(s)) return null; const C = QA.cat && QA.cat.titoli.find(x => x[0] === qaT(pi)), P = C ? C[2].map(v => qaPlace(v[0])).filter(Boolean) : []; if (/ (quando|anno) /.test(s) || !P.length) return i.y ? ret(qaT(pi), [tAns(pi, `${qaT(pi)} è ambientato: ${i.y}`, P.length ? 'Luoghi: ' + qaCut(P.map(p => p.n).join(', '), 200) : '')]) : null; return ret(qaT(pi), [tAns(pi, `${qaT(pi)}: ${qaPl(P.length, 'luogo', 'luoghi')}`, qaCut(P.map(p => p.n).join(', '), 300), P.slice(0, 3).map(p => [p.n, { t: 'k', k: p.k }]))]); }))) return r;
  if (/ (di cosa parla|trama|storia di|storia del|riassunto|succede) /.test(s)){ const x = cut('di cosa parla la trama del della storia riassunto succede in nel nella a che'), T = qaTitle(x), P = qaPlaceFind(x, 1)[0]; if (P && (!T || P.s > T.s + 5)) return ret('', [qaPlaceAns(P.p)]); if (T){ const i = titleInfo(T.pi); if (i.sy) return ret(qaT(T.pi), [tAns(T.pi, qaT(T.pi), qaCut(i.sy, 420))]); } }
  if ((m = / (?:chi c e|chi ce|chi ci sono|chi appare|chi compare|(?:quali|che|quanti) personaggi(?: ci sono| appaiono)?|il cast|cast|personaggi) (?:in|nel|nella|di|del|della|a|ad)? ?(.+) $/.exec(s))){ const T = qaTitle(m[1]); if (T){ const L = []; CARDS.cards.forEach((c, ci) => { const a = (c.ap || []).find(x => x[0] === T.pi && x[3] !== 'r'); if (a) L.push({ c, ci, a }); }); const ord = META.prodLists[T.pi] || []; L.sort((x, y) => ord.indexOf(x.a[1]) - ord.indexOf(y.a[1]) || x.a[2] - y.a[2]); return ret(qaT(T.pi), [tAns(T.pi, `${qaT(T.pi)}: ${qaPl(L.length, 'personaggio', 'personaggi')}`, qaCut(L.slice(0, 18).map(x => x.c.n).join(', ') + (L.length > 18 ? ` e altri ${L.length - 18}` : ''), 420))]); } }
  // universes
  if (/ (universo|terra|temporale|ramo) /.test(s)){
    const U = qaUni(s), x = cut(G + 'universo terra linea temporale ramo viene vive appartiene tipo'); if (U.length && (/\d{3}/.test(s) || !qaWho(x, { n: 1 }).length)) return ret('', U.slice(0, 3).map(qaUniAns)); { const n = /\b(\d{3,6})\b/.exec(s); if (n && !qaClean(x.replace(n[1], ' ')).length){ const a = qaUniNo(n[1]); if (a) return ret('', [a]); } }
    const L = qaWho(x, { vari: true }), T = qaTitle(x);
    if (T && (!L.length || T.s > L[0].m + 6)){ const V = META.prodUni[T.pi]; if (V) return ret(qaT(T.pi), [{ ...tAns(T.pi, `${qaT(T.pi)}: ${uniLabel(V.uc) ? 'Universo ' + uniLabel(V.uc) : uniName(V)}`, uniName(V)), g: { t: 'u', key: V.key } }]); }
    if (L.length) return ret(n1(L), L.map(q3 => { const V = [...META.uni.values()].find(v => String(v.uc) === String(q3.c.uc) && META.lineInfo.has(v.key)); return { t: `${q3.c.n}: ${q3.c.us || q3.c.u}`, x: q3.c.v || '', g: V && V.uc !== '616' ? { t: 'u', key: V.key } : qaAp(qaLast(q3.c)), b: [dos(q3)] }; }));
  }
  // where is
  if (/ (dove|dov|indirizzo|trova|posto) /.test(s)){
    const x = cut(G + 'trova trovano sta stanno sono indirizzo posto luogo vive vivono abita nasce nato nata finito finita'), P = qaPlaceFind(x, 2), L = qaWho(x);
    if (/ (nat[oa]|nasce) /.test(s) && L.length) return ret(n1(L), [{ t: L[0].c.or ? `${L[0].c.n}: ${L[0].c.or}` : `Di ${L[0].c.n} l'archivio non dice l'origine`, x: L[0].c.v || '', g: qaAp(qaFirst(L[0].c)), b: [dos(L[0])] }]);
    if (P.length && (P[0].s >= 62 || !L.length) && (!L.length || P[0].s >= L[0].m)) return ret('', P.filter((p, i) => !i || p.s > P[0].s - 6).map(p => qaPlaceAns(p.p)));
    if (L.length) return ret(n1(L), L.map(q3 => { const a = qaLast(q3.c); return { t: `${qaTag(q3.c, many(L))}: ${(q3.c.s || 'sorte ignota').replace(/^In vita \((.*)\)$/, (_, z) => z[0].toUpperCase() + z.slice(1))}`, x: a ? `${a[4] || ''} Ultima presenza in ${qaT(a[0])}.`.trim() : '', g: qaAp(a), b: [dos(q3)] }; }));
  }
  if (/ (nat[oa]|origin\w*|specie|razza|viene) /.test(s)){ const L = qaWho(cut(G + 'viene nato nata origine origini specie razza')); if (L.length){ const c = L[0].c; return ret(c.n, [{ t: `${c.n}: ${[c.or, c.sp].filter(Boolean).join(' · ') || c.us || 'origine non in archivio'}`, x: c.v || '', g: qaAp(qaFirst(c)), b: [dos(L[0])] }]); } }
  // who is, what is
  if (ask){
    const x = cut('chi cos cosa che e era sono sia chiama come mi dici dimmi parlami di nome vero identita sai si il la lo un una perche'), L = qaWho(x), P = qaPlaceFind(x, 1), T = qaTitle(x), U = qaUni(x), bl = L.length ? L[0].m : 0, why = / perche /.test(s);
    if (/ (chi sono|chi fa parte|membri|chi c e) /.test(s)){ const w = qaClean(cut(G + 'sono fa fanno parte membri squadra gruppo team')), t = w.join(' '); if (t.length > 2 && !(bl >= 90)){ const M = CARDS.cards.map((c, ci) => ({ c, ci })).filter(y => splitTop(y.c.f || '', ',').some(z => { const k = qaClean(z.replace(/\(.*?\)/g, ' ')).join(' '); return k === t; })).sort((a, b) => b.c.ap.length - a.c.ap.length); if (M.length > 2) return ret('', [{ t: `${splitTop(M[0].c.f, ',').find(z => qaClean(z.replace(/\(.*?\)/g, ' ')).join(' ') === t).trim()}: ${qaPl(M.length, 'membro', 'membri')} in archivio`, x: qaCut([...new Set(M.map(y => y.c.n))].slice(0, 18).join(', '), 330), g: qaAp(qaFirst(M[0].c)), b: M.slice(0, 3).map(y => [y.c.n, { t: 'c', ci: y.ci }]) }]); } }
    if (!why){
      if (bl >= 60 && (!P.length || bl >= P[0].s - 12)) return ret(n1(L), L.slice(0, 2).map(q3 => ({ t: q3.c.a ? `${q3.c.n}, ${q3.c.a}` : q3.c.n, x: qaCut(qaSent(q3.c.b).slice(0, 2).join(' ') || q3.c.v || qaSub(q3.c), 300), g: qaAp(qaLast(q3.c)), b: [dos(q3), ['Segui il suo percorso', { t: 'path', ci: q3.ci }]] })));
      if (P.length && P[0].s >= 62) return ret('', [qaPlaceAns(P[0].p)]); if (U.length) return ret('', [qaUniAns(U[0])]); if (T && T.s > 55){ const i = titleInfo(T.pi); return ret(qaT(T.pi), [tAns(T.pi, qaT(T.pi), qaCut(i.sy || fmtDate(prodDate(T.pi)), 380))]); }
    }
    // no answer: at least who or what it was about
    const w = qaClean(x); let b = null; for (let n = Math.min(3, w.length); n && !b; n--) for (let i = 0; i + n <= w.length; i++){ const g = qaWho(w.slice(i, i + n).join(' '), { n: 1 })[0]; if (g && g.m >= 58 && (!b || g.s > b.s)) b = g; } return { ent: b ? b.c.n : w.join(' '), a: [], no: true };
  }
  return null;
}
function qaPlaceAns(p){ const u = qaUses(p.k); return { t: p.n, x: qaCut([p.d ? p.d[0].toUpperCase() + p.d.slice(1) + '.' : '', ...u.slice(0, 3).map(([t, n]) => `${t}: ${n || 'compare'}`)].join(' '), 320), g: { t: 'k', k: p.k }, gl: p.ll ? 'Vedi il luogo' : 'Vola sulla mappa', b: u.slice(0, 2).map(([t]) => [t, { t: 'p', pi: CARDS.prods.findIndex(x => x[1] === t) }]).filter(x => x[1].pi >= 0) }; }
// a universe that has no branch of its own on the map: who lives there
const QA_W3 = ['616', '828', '838', '10005', '41578'];
function qaUniNo(n){ const L = CARDS.cards.map((c, ci) => ({ c, ci })).filter(x => String(x.c.uc) === n && (x.c.ap || []).length).sort((a, b) => b.c.ap.length - a.c.ap.length); if (!L.length) return null; const u = L[0].c; return { t: u.us || u.u, x: qaCut(`${qaPl(L.length, 'personaggio', 'personaggi')} in archivio: ${L.slice(0, 10).map(x => x.c.n).join(', ')}${L.length > 10 ? '…' : ''}`, 320), g: qaAp(qaLast(u)), b: QA_W3.includes(n) ? [['Aprila in 3D', { t: 'w', u: n }]] : [] }; }
function qaUniAns(U){ const inf = META.lineInfo.get(U.key), T = inf.prods.map(qaT); return { t: `${uniLabel(U.uc) ? 'Universo ' + uniLabel(U.uc) : uniName(U)}`, x: qaCut(`${uniName(U)}. ${qaPl(T.length, 'titolo', 'titoli')}: ${T.slice(0, 8).join(', ')}${T.length > 8 ? '…' : ''}`, 300), g: { t: 'u', key: U.key }, b: QA_W3.includes(String(U.uc)) ? [['Aprila in 3D', { t: 'w', u: String(U.uc) }]] : [] }; }

/* ---- inside the results: the answer first, then places, universes and torn branches next to the old groups ---- */
HOOK.cards.push(() => { QA.ixK = ''; });
document.head.insertAdjacentHTML('beforeend', `<style>
.qa{margin:2px 2px 8px;border:1px solid rgb(var(--fl) / .5);border-radius:11px;background:rgb(var(--fl) / .09);overflow:hidden}
.qa-m{display:block;width:100%;border:0;background:none;text-align:left;padding:11px 12px 10px;color:var(--ink)}.qa-m:hover,.qa-m:focus-visible{background:rgb(var(--fl) / .08)}
.qa-m b{display:block;font:700 16px/1.25 var(--font-ui)}.qa-m span{display:block;margin-top:4px;font:400 14px/1.42 var(--font-ui);color:var(--ink-2)}
.qa-m em{display:inline-flex;align-items:center;gap:5px;margin-top:8px;font:600 13px/1 var(--font-ui);color:var(--flare)}.qa-m em svg{width:15px;height:15px}
.qa-b{display:flex;flex-wrap:wrap;gap:6px;padding:0 10px 10px}.qa-b button{border:1px solid var(--rule);background:none;color:var(--ink);border-radius:999px;padding:8px 12px;font:500 13px/1 var(--font-ui);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.qa-b button:hover{background:var(--hull-3)}
.qa-no{padding:9px 10px;color:var(--ink-2);font-size:14px;line-height:1.4}
.sx-i{flex:none;width:54px;display:flex;justify-content:center;font:700 13px/1 var(--font-ui);color:var(--ink-3)}.sx-i i{width:9px;height:9px;border-radius:50%;background:var(--c)}.sx-i svg{width:18px;height:18px}
</style>`);
const QA_EX = ['dove muore Scott?', 'chi interpreta Sentry?', 'chi muore in Infinity War?', 'in quali film appare Wong?', 'da che universo viene Logan?', 'chi è il padre di Thor?', 'dov\'è il Sanctum Sanctorum?', 'quando esce Secret Wars?', 'chi doppia Loki?', 'Bucky è vivo?', 'che poteri ha Wanda?', 'Tony e Steve sono mai insieme?', 'di cosa parla WandaVision?', 'chi sono i nemici di Daredevil?'];
QA.ex = QA_EX.slice().sort(() => Math.random() - 0.5).slice(0, 4);
function sxRead(raw){ qaLoad(); if (raw.length < 4) return null; let r = null; try { r = qaAsk(raw); } catch (e){ console.error(e); } QA.ans = r; return r; }
function sxHtml(X){
  if (X.no || !X.a.length) return `<p class="qa-no">A questa non so rispondere da solo${X.ent ? `, ma ecco cosa c'è su «${esc(X.ent)}»` : ''}. Prova con «dove», «chi», «quando», «in quali film».</p>`;
  return X.a.map((a, i) => `<div class="qa"><button class="qa-m" data-qa="${i}"${a.g ? '' : ' disabled'}><b>${esc(a.t)}</b>${a.x ? `<span>${esc(a.x)}</span>` : ''}${a.g ? `<em>${a.gl || (a.g.t === 'u' ? 'Vai al suo ramo' : a.g.t === 'k' ? 'Vedi il luogo' : 'Vola sulla mappa')}<svg class="i"><use href="#i-next"/></svg></em>` : ''}</button>${a.b && a.b.length ? `<div class="qa-b">${a.b.map((b, j) => `<button data-qa="${i}" data-qb="${j}">${esc(b[0])}</button>`).join('')}</div>` : ''}</div>`).join('');
}
function sxMore(Q){ // places of the catalogue, universes, the branches you tore
  let h = ''; const rows = (lab, L, n, key) => { const all = QA.more[key]; h += `<div class="rs-h"><span>${lab}</span><em>${L.length}</em></div>` + L.slice(0, all ? 40 : n).join('') + (L.length > n && !all ? `<button class="rs-more" data-sxm="${key}">Mostra altri ${Math.min(40, L.length) - n}</button>` : ''); };
  const U = [...META.uni.values()].filter(U => META.lineInfo.has(U.key) && (Q.line(uniName(U)) || (/^\d+$/.test(Q.nc.replace(/^(terra|universo|u)/, '')) && String(U.uc).startsWith(Q.nc.replace(/^(terra|universo|u)/, '')))));
  if (U.length) rows('Universi', U.map(U => `<button class="res sres" data-sxu="${esc(U.key)}"><span class="sx-i" style="--c:${U.color}"><i></i></span><span class="rt"><b>${esc(uniLabel(U.uc) ? 'Universo ' + uniLabel(U.uc) : uniName(U))}</b><small>${esc(uniName(U))} · ${META.lineInfo.get(U.key).prods.length === 1 ? '1 titolo' : META.lineInfo.get(U.key).prods.length + ' titoli'}</small></span></button>`), 3, 'u');
  const P = []; for (const k in qaPlaces()){ const p = qaPlace(k), r = Q.line(p.n) ? 0 : Q.line(p.d || '') ? 1 : -1; if (r >= 0) P.push([r, p]); } P.sort((a, b) => a[0] - b[0]);
  if (P.length) rows('Luoghi', P.map(([, p]) => { const u = qaUses(p.k); return `<button class="res sres" data-sxk="${esc(p.k)}"><span class="sx-i"><svg class="i"><use href="#i-pin"/></svg></span><span class="rt"><b>${esc(p.n)}</b><small>${esc([p.d, u.length ? u[0][0] + (u.length > 1 ? ` e altri ${u.length - 1}` : '') : ''].filter(Boolean).join(' · '))}</small></span></button>`; }), 4, 'k');
  const B = (doc.rami || []).filter(b => Q.line([b.t, b.x, ...(b.ch || []).map(rmName)].join(' '))); if (B.length) rows('I tuoi rami', B.map(b => `<button class="res sres" data-sxr="${esc(b.id)}"><span class="sx-i" style="--c:#b18cff"><i></i></span><span class="rt"><b>${esc(b.t || 'Ramo senza nome')}</b><small>${esc(b.x || 'What If tuo')}</small></span></button>`), 4, 'r');
  return h;
}
const sxIdle = () => `<div class="rs-h"><span>Puoi anche chiedere</span></div><div class="rq-row">${QA.ex.map(x => `<button class="rq" data-rq="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
if (!document.getElementById('i-pin')) document.querySelector('svg symbol').parentNode.insertAdjacentHTML('beforeend', '<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></symbol>');
results.addEventListener('click', e => {
  const b = e.target.closest('[data-qa],[data-sxu],[data-sxk],[data-sxr],[data-sxm]'); if (!b) return; e.stopPropagation();
  if (b.dataset.sxm){ QA.more[b.dataset.sxm] = 1; searchRun(); return; } remember(q.value.trim());
  if (b.dataset.sxu) return qaGo({ t: 'u', key: b.dataset.sxu }); if (b.dataset.sxk) return qaGo({ t: 'k', k: b.dataset.sxk }); if (b.dataset.sxr) return qaGo({ t: 'ramo', id: b.dataset.sxr });
  const a = QA.ans && QA.ans.a[+b.dataset.qa]; if (a) qaGo(b.dataset.qb != null ? a.b[+b.dataset.qb][1] : a.g);
}, true);
q.addEventListener('input', () => { QA.more = {}; });
q.addEventListener('focus', qaLoad);

/* ================= 2. Doomsday told by who was there (Q04): data/testimoni.json, shown with the lever down; what you confirm or correct goes in doc.testi ================= */
const TS = { d: null, p: null, ed: '' };
const tsLoad = () => TS.d ? Promise.resolve(TS.d) : TS.p || (TS.p = fetchJson('data/testimoni.json').then(d => { TS.d = d.t; if (cardView && (cardView.t === 'card' || cardView.t === 'testi') && !$('#cardWrap').hidden) refreshCard(); return TS.d; }).catch(() => { TS.p = null; }));
const tsGet = id => { const b = TS.d && TS.d[id]; if (!b) return null; const o = (doc.testi || {})[id] || {}; return { w: b[0], h: b[1], t: o.t || b[2], q: b[3] || '', ok: !!o.ok, mine: !!o.t }; };
const tsCi = id => CARDS.cards.findIndex(c => c.id === id);
document.head.insertAdjacentHTML('beforeend', `<style>
.ts{position:relative;margin:2px 0 0;padding:0 0 2px}
.ts-h{margin:0 0 9px;font:700 12.5px/1.45 var(--type);color:var(--ink-3)}
.ts-t{margin:0;font:400 16px/1.62 var(--type);color:var(--ink);text-wrap:pretty}
.ts-s{display:flex;align-items:center;gap:12px;margin:14px 0 0 auto;width:fit-content;max-width:100%;border:0;background:none;padding:4px 0;color:var(--ink);text-align:right}
.ts-s .fi{font:400 31px/1.1 "Snell Roundhand","Savoye LET","Apple Chancery","Segoe Script","Brush Script MT",cursive;color:#1d3a7c;transform:rotate(-2.5deg);padding:0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ts-s small{display:block;font:400 12px/1.4 var(--type);color:var(--ink-3)}.ts-s .ph{flex:none;width:44px;height:52px;border:1.5px solid var(--ink-2);background:var(--paper-2);overflow:hidden;display:grid;place-items:center;font:800 15px/1 var(--font-display)}.ts-s .ph img{width:100%;height:100%;object-fit:cover;object-position:50% 15%}
.ts-c{margin:14px 0 0;padding:10px 0 0;border-top:1px dashed var(--ink-3)}.ts-c p{margin:0 0 9px;font:400 13px/1.5 var(--type);color:var(--ink-2)}.ts-c div{display:flex;flex-wrap:wrap;gap:8px}.ts-c .cf-b{height:42px;padding:0 15px}
.ts textarea{width:100%;min-height:230px;border:1.5px solid var(--ink-2);background:rgba(255,255,255,.35);color:var(--ink);font:400 16px/1.55 var(--type);padding:10px;border-radius:3px;resize:vertical}
.ts-old{margin-top:18px}.ts-old summary{cursor:pointer;font:700 13px/1.4 var(--type);color:var(--ink-2);padding:8px 0}.ts-old .cd-txt{margin-top:6px}
.ts-l{list-style:none;margin:14px 0 0;padding:0;border-top:1.5px solid var(--ink-2)}.ts-l button{display:flex;align-items:center;gap:12px;width:100%;border:0;border-bottom:1px solid var(--rule-p);background:none;color:var(--ink);padding:10px 0;text-align:left}.ts-l b{display:block;font:700 15px/1.3 var(--type)}.ts-l small{display:block;font:400 12.5px/1.4 var(--type);color:var(--ink-3)}.ts-l i{margin-left:auto;flex:none;font:700 12px/1 var(--type);font-style:normal;color:var(--acc)}
</style>`);
HOOK.card.push((v, el) => {
  if (v.t !== 'card' || DD.to < 0.5 || !CARDS) return; if (!TS.d){ tsLoad(); return; }
  const c = CARDS.cards[v.ci], T = tsGet(c.id); if (!T) return;
  let sec = $$('.cd-sec', el).find(s => { const h = $('h3', s); return h && /Rapporto/.test(h.textContent); });
  if (!sec){ const f = $('.cd-sec', el) || $('.cd-foot', el); if (!f) return; f.insertAdjacentHTML('beforebegin', '<section class="cd-sec"><h3><i>Sez. 1</i>Rapporto</h3></section>'); sec = f.previousElementSibling; }
  const h3 = $('h3', sec), old = [...sec.children].filter(x => x !== h3), wi = tsCi(T.w), W = CARDS.cards[wi], self = T.w === c.id, ph = doc.cardPhotos && doc.cardPhotos[W.id], edit = TS.ed === c.id;
  if (!$('em', h3)) h3.insertAdjacentHTML('beforeend', '<em>dopo Doomsday</em>');
  h3.insertAdjacentHTML('afterend', `<div class="ts"><p class="ts-h">${self ? 'Non c\'erano altri testimoni' : 'La TVA non c\'è più. Lo racconta chi c\'era'} · ${esc(T.h)}</p>
    ${edit ? `<textarea aria-label="Testimonianza">${esc(T.t)}</textarea><div class="ts-c" style="border:0;padding-top:0"><div><button class="cf-b pri" data-ts="save">Salva</button><button class="cf-b" data-ts="no">Annulla</button>${T.mine ? '<button class="cf-b" data-ts="orig">Testo originale</button>' : ''}</div></div>`
      : `<p class="ts-t">«${esc(T.t)}»</p><button class="ts-s" data-ts="w" aria-label="Apri il fascicolo di ${esc(W.n)}"><span><span class="fi">${esc(W.n.replace(/\s*".*?"/, ''))}</span><small>${esc(self ? 'firma del soggetto' : (W.a || '').split(/\s*\/\s*/)[0] || W.us || '')}</small></span><span class="ph">${ph ? `<img src="${esc(srcFor(ph))}" alt="">` : esc(initials(W.n))}</span></button>
    ${readOnly ? '' : T.ok ? `<div class="ts-c"><div><button class="cf-b" data-ts="ed">Correggi</button></div></div>` : `<div class="ts-c"><p>${T.q ? `Da controllare: ${esc(T.q)}. Non viene dai tuoi fascicoli.` : 'Scritto a partire dai tuoi fascicoli.'}</p><div><button class="cf-b pri" data-ts="ok">Va bene così</button><button class="cf-b" data-ts="ed">Correggi</button></div></div>`}`}</div>${old.length ? `<details class="ts-old"${c.id === '616:mobius' ? ' open' : ''}><summary>Il rapporto di prima</summary></details>` : ''}`);
  const d = $('.ts-old', sec); if (d) old.forEach(x => d.append(x));
});
$('#card').addEventListener('click', e => {
  const b = e.target.closest('[data-ts]'); if (!b || !cardView) return; e.stopPropagation(); const a = b.dataset.ts;
  if (a === 'open'){ if (DD.to < 0.5) ddSet(1); openCard(tsCi(b.dataset.id), false); return; } if (cardView.t !== 'card') return;
  const id = CARDS.cards[cardView.ci].id, S = doc.testi || (doc.testi = {}), o = S[id] || {};
  if (a === 'w'){ const w = tsCi(TS.d[id][0]); if (w >= 0 && w !== cardView.ci) openCard(w, false); return; }
  if (a === 'ed') TS.ed = id; else if (a === 'no') TS.ed = '';
  else { if (a === 'ok') S[id] = { ...o, ok: 1 }; else if (a === 'orig'){ TS.ed = ''; S[id] = { ok: 1 }; } else if (a === 'save'){ const t = $('.ts textarea', $('#card')).value.trim(); if (!t) return; TS.ed = ''; S[id] = t === TS.d[id][2] ? { ok: 1 } : { t, ok: 1 }; } markDirty(); maybeExplainSaving(); toast(a === 'ok' ? 'Segnata come giusta' : 'Testimonianza salvata'); }
  refreshCard(); const tx = $('.ts textarea', $('#card')); if (tx) tx.scrollIntoView({ block: 'center' });
}, true);
VIEWS.testi = () => {
  const L = TS.d ? Object.keys(TS.d).map(id => ({ id, ci: tsCi(id), T: tsGet(id) })).filter(x => x.ci >= 0 && tsCi(x.T.w) >= 0) : [], n = L.filter(x => x.T.ok).length; if (!TS.d) tsLoad();
  return bandHtml('Testimonianze', L.length ? `${n} / ${L.length}` : '') + `<div class="cd-scroll"><article class="cd-page"><h2 class="cd-nm">Testimonianze</h2><p class="cf-h">Doomsday raccontato da chi c'era. Ogni testo si legge nel fascicolo, con la leva abbassata: lì lo confermi o lo correggi.</p><ol class="ts-l">${L.sort((a, b) => a.T.ok - b.T.ok).map(({ ci, id, T }) => { const c = CARDS.cards[ci], ph = doc.cardPhotos && doc.cardPhotos[c.id]; return `<li><button data-ts="open" data-id="${esc(id)}"><span class="svm" style="position:relative;flex:none">${esc(initials(c.n))}${ph ? `<img src="${esc(thumbSrc(ph))}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span><span><b>${esc(c.n)}</b><small>lo racconta ${esc(T.w === id ? 'da solo' : CARDS.cards[tsCi(T.w)].n)}</small></span><i>${T.ok ? (T.mine ? 'corretta' : 'va bene') : T.q ? 'da controllare' : 'nuova'}</i></button></li>`; }).join('')}</ol></article></div>`;
};
const tsOpen = () => { closeLayP(); $('#menu').hidden = true; loadCards().then(() => openView({ t: 'testi', k: 'tva' }, true)); };
setTimeout(tsLoad, 4000);

/* ================= 3. the fifth door (M06): the road to Doomsday, told by Doom, who already knows how it ends ================= */
document.querySelector('svg symbol').parentNode.insertAdjacentHTML('beforeend', '<symbol id="i-torre" viewBox="0 0 24 24"><path d="M7 21V9.5L9.5 7V4l2.5 1.6L14.5 4v3L17 9.5V21M4 21h16M10.3 21v-4.2a1.7 1.7 0 0 1 3.4 0V21M9.6 11.5h.01M14.4 11.5h.01"/></symbol>');
document.head.insertAdjacentHTML('beforeend', `<style>
.dr-door.doom{grid-column:1/-1;min-height:0;display:grid;grid-template-columns:auto 1fr;column-gap:14px;align-items:center;background:linear-gradient(100deg,#0f2a1e,#0b1511 70%);border-color:#2a5c45}.dr-door.doom i{grid-row:1/3;margin:0}.dr-door.doom b{align-self:end}.dr-door.doom span{align-self:start;color:#a9c4b6}
html .dr-door.doom b{color:#eaf4ee}
.tour.dst .tour-hole{box-shadow:0 0 0 200vmax rgba(2,9,6,.72),0 0 0 2px #45d492,0 0 34px 6px rgba(40,190,120,.5)}
.tour.dst .tour-card{border:0;border-radius:6px;color:#e6f0ea;padding:15px 18px 16px;background:linear-gradient(115deg,#3d4844,#1b2320 32%,#2c3732 54%,#121815 80%,#2e3935);box-shadow:inset 0 0 0 1px #6d7d75,inset 0 0 0 4px #101613,inset 0 0 0 5px #4b5a53,0 14px 50px #000}
.tour.dst .tour-card::before,.tour.dst .tour-card::after{content:"";position:absolute;top:10px;width:7px;height:7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#b9c8c0,#3a4641 65%)}.tour.dst .tour-card::before{left:10px}.tour.dst .tour-card::after{right:10px}
.tour.dst .tc-n{color:#57d99b;margin-left:8px}.tour.dst .tc-top button{color:#cfe0d7;margin-right:6px}.tour.dst .tc-t{font-size:25px;color:#f1f7f3}.tour.dst .tc-s{font:500 16px/1.5 var(--font-ui);color:#d3e2da;min-height:4.5em}.tour.dst .tc-s i{opacity:0}
.tour.dst .btn{border-color:#5c6d65;background:rgba(0,0,0,.35);color:#e6f0ea}.tour.dst .btn.primary{background:#2fbf7a;border-color:#2fbf7a;color:#04140c}
</style>`);
DOORS.push(['doom', 'Verso Doomsday', 'Ti accompagna Destino. Sa già come finisce', '#3fd08a', 'i-torre']);
function dmSteps(){
  const N = META.lineInfo.size, out = [], P = re => CARDS.prods.findIndex(p => re.test(p[1])), n = pi => CARDS.cards.filter(c => (c.ap || []).some(a => a[0] === pi)).length;
  const stop = (re, t, s, o = {}) => { const pi = P(re); if (pi < 0) return; const lg = byId.get(CARDS.prods[pi][0]), its = prodItems(pi); if (!lg || !its.length) return; const u = unionBox(its), bx = { x: Math.min(lg.x, Math.max(u.x, lg.x - 60)), y: lg.y, r: Math.max(lg.x + lg.w, Math.min(u.r, lg.x + lg.w + 60)), b: Math.min(u.b, lg.y + lg.h + 210) }; out.push({ t, s, world: { x: bx.x - 60, y: bx.y - 60, r: bx.r + 60, b: bx.b + 40 }, maxZ: 0.95, hole: () => worldHole(bx, 10), ...o }); };
  out.push({ t: 'Siediti', s: `Hai disegnato ${N} universi e la chiami mappa. Io la chiamo inventario. Ti mostro la strada che porta a me. Ce n'è una sola, ma puoi fingere di sceglierla.`, fit: true });
  stop(/^Loki\b.*1$/, 'Una porta aperta', 'Una ragazza col coltello uccide l\'uomo che teneva in piedi una linea sola. Gli altri hanno visto la libertà. Io ho visto una porta lasciata aperta, e nessuno di guardia.');
  stop(/No Way Home/, 'L\'incantesimo', 'Un ragazzo chiede a uno stregone di farsi dimenticare, e lo interrompe sei volte. Per una notte i mondi si toccano. Dilettanti. Ma ho imparato dove il tessuto è più sottile.');
  stop(/Multiverso della Follia/, 'Una parola nuova', 'Qui scoprono la parola Incursione: due Terre nello stesso posto, una di troppo. La ripetono come un avvertimento. A me è sembrata un\'istruzione.');
  stop(/Quantumania/, 'Il rivale', 'Avevano paura di lui. Un uomo con infinite copie di se stesso è un uomo a cui non ne è riuscita una buona. Sconfitto da formiche, mi dicono. Non commento.');
  stop(/^Loki\b.*2$/, 'Il dio seduto', 'Un bugiardo si siede al centro di tutto e tiene insieme i rami con le mani. Lo rispetto. Ha fatto di sé la serratura di ogni mondo. Le serrature non si discutono: si forzano.');
  stop(/^The Marvels$/, 'La ragazza lasciata indietro', 'Monica Rambeau si sveglia nell\'universo sbagliato e nessuno sa come andarla a prendere. Io ho annotato l\'indirizzo.');
  stop(/Deadpool & Wolverine/, 'Due rumorosi', 'Salvano un universo solo e lo chiamano lieto fine. Li ho ritrovati senza fatica: uno non smette mai di parlare, l\'altro non smette mai di lamentarsene.');
  stop(/Brave New World/, 'Cose piccole', 'Intanto, a casa tua, litigavano per un\'isola spuntata dal mare. Di chi è, chiedevano. Le domande piccole hanno sempre molti candidati.');
  stop(/^Thunderbolts/, 'L\'asterisco', 'Si fanno chiamare eroi con una nota a piè di pagina. Tra loro c\'è un uomo capace di tenere lontani due pianeti, e lo lodano perché ha lavato i piatti.');
  stop(/Fantastici Quattro: Gli inizi|First Steps/i, 'Una visita di cortesia', 'Terra-828. La casa più felice in cui sia mai entrato. Mi sono fermato accanto al bambino e me ne sono andato senza svegliare nessuno. Non dire che non ho maniere.');
  stop(/^Spider-Man: Brand New Day/, 'Il ragazzo senza nome', 'Nessuno ricorda più chi sia. Un eroe senza nome è un trofeo senza targhetta. La targhetta l\'ho fatta incidere io.');
  const dp = P(/^Avengers: Doomsday$/);
  stop(/^Avengers: Doomsday$/, 'Eccomi', `${dp >= 0 ? n(dp) : 'Tanti'} nomi, e li hanno messi tutti sotto il mio. Credono di venire a fermarmi. C\'è una leva, da queste parti. Sai già che la abbasserai: ti sto solo lasciando l'onore.`, { next: 'Abbassa la leva', act: () => { ddSet(1); if (navigator.vibrate) navigator.vibrate([40, 60, 160]); } });
  stop(/^Avengers: Doomsday$/, 'Così va meglio', 'Cenere dove c\'erano eccezioni, oro dove c\'è ordine. Se ti consola, la leva torna su. Io no: io sono già dall\'altra parte, e ti aspetto seduto.', { next: 'Entra a Battleworld', act: () => { DM.bw = true; } });
  return out;
}
const DM = { t: 0, bw: false };
function dmSay(card){ // the words come one at a time
  const p = $('.tc-s', card); if (!p || reduced()) return; const w = p.textContent.split(/(\s+)/); p.innerHTML = w.map(x => /\S/.test(x) ? `<i>${esc(x)}</i>` : x).join(''); const L = $$('i', p); p.setAttribute('aria-label', p.textContent); L.forEach(i => i.style.fontStyle = 'normal'); clearInterval(DM.t); let k = 0; DM.t = setInterval(() => { if (!p.isConnected || k >= L.length){ clearInterval(DM.t); return; } L[k++].style.opacity = 1; }, 55);
}
async function dmTour(){
  if (P1.tour || editing) return; await loadCards(); if (!CARDS) return; DM.bw = false; if (DD.to > 0.5) ddSet(0);
  await startTour(() => dmSteps().map(s => ({ on: dmSay, ...s })), 'dst'); const w = setInterval(() => { if (P1.tour) return; clearInterval(w); clearInterval(DM.t); if (DM.bw) ddPlay('bw'); }, 250);
}

/* ================= 4. everything without network (U06): the map, the pictures, the dossiers and the cities of the 3D worlds you choose ================= */
const VG = { k: 'stl-viaggio-v1', st: {}, run: null, list: null, free: 0, pick: null, tpl: '' };
try { VG.st = JSON.parse(store.get(VG.k) || '{}') || {}; } catch {} VG.st.c = VG.st.c || {};
const vgSave = () => store.set(VG.k, JSON.stringify(VG.st));
const VG_CITY = [['ny', 'New York', 40.735, -73.97, 24], ['la', 'Los Angeles', 34.06, -118.34, 32], ['sf', 'San Francisco', 37.8, -122.41, 24], ['dc', 'Washington', 38.89, -77.03, 20], ['lon', 'Londra', 51.507, -0.128, 22], ['latv', 'Latveria e Doomstadt', 45.24, 21.98, 45], ['wak', 'Wakanda', 4.8, 35.45, 45], ['xman', 'X-Mansion, Westchester', 41.3346, -73.5968, 12], ['chi', 'Chicago', 41.875, -87.624, 22], ['west', 'Westview', 40.3, -74.737, 14], ['ber', 'Berlino', 52.52, 13.375, 20], ['tok', 'Talokan e Yucatán', 20.3, -87.4, 160]];
const VG_KB = { 2: 1040, 3: 620, 4: 290, 5: 250, 6: 180, 7: 160, 8: 140, 9: 125, 10: 109, 11: 71, 12: 78, 13: 69, 14: 165 };
const vgKm = (a, b, c, d) => { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
function vgTiles(id){ // the squares of one city: its neighbours from afar, and the streets around every place of the catalogue
  const C = VG_CITY.find(c => c[0] === id), S = new Set(), L = qaPlaces(), P = []; for (const k in L){ const p = qaPlace(k); if (p.ll && vgKm(C[2], C[3], p.ll[0], p.ll[1]) <= C[4]) P.push(p.ll); } if (!P.length) P.push([C[2], C[3]]);
  const add = (la, lo, km, z) => { const n = 2 ** z, f = (a, b) => [(b + 180) / 360 * n, (1 - Math.asinh(Math.tan(a * Math.PI / 180)) / Math.PI) / 2 * n], dl = km / 111.3, dn = dl / Math.cos(la * Math.PI / 180), a = f(la + dl, lo - dn), b = f(la - dl, lo + dn); for (let x = Math.floor(a[0]); x <= Math.floor(b[0]); x++) for (let y = Math.max(0, Math.floor(a[1])); y <= Math.min(n - 1, Math.floor(b[1])); y++) S.add(`${z}/${(x + n) % n}/${y}`); };
  for (let z = 2; z <= 9; z++) add(C[2], C[3], 40075 / 2 ** z * 0.42, z); const R = Math.min(C[4], Math.max(6, ...P.map(p => vgKm(C[2], C[3], p[0], p[1])))) + 3; add(C[2], C[3], R + 6, 10); add(C[2], C[3], Math.min(R + 2, 26), 11); for (const p of P){ add(p[0], p[1], 5, 12); add(p[0], p[1], 2.4, 13); add(p[0], p[1], 1.05, 14); }
  return { t: [...S], n: P.length };
}
const vgMb = L => L.reduce((s, t) => s + VG_KB[+t.split('/')[0]], 0) / 1024;
const vgFmt = mb => mb < 10 ? mb.toLocaleString('it-IT', { maximumFractionDigits: 1 }) + ' MB' : mb < 1000 ? Math.round(mb).toLocaleString('it-IT') + ' MB' : (mb / 1024).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + ' GB';
async function vgFiles(){ // the app's own files, with their weight (data/offline.json is written at every release), plus the pictures added after it
  if (!VG.list){ const d = await fetchJson('data/offline.json'); VG.list = d.f; } const L = VG.list.slice(), has = new Set(L.map(x => x[0])), more = f => { if (!f) return; const u = srcFor(f); if (/^(blob|data):/.test(u)) return; if (!has.has(decodeURIComponent(u))){ has.add(decodeURIComponent(u)); L.push([decodeURIComponent(u), 90000]); } };
  for (const i of doc.items) if (i.t === 'img') more(i.f); for (const k in doc.cardPhotos || {}) more(doc.cardPhotos[k]); for (const k in doc.cardGallery || {}) for (const g of [].concat(doc.cardGallery[k] || [])) more(typeof g === 'string' ? g : g && g.f); return L;
}
const vgUrl = p => new URL(p.split('/').map(encodeURIComponent).join('/'), new URL('.', document.baseURI)).href, vgKey = t => new URL('stl-viaggio/' + t, new URL('.', document.baseURI)).href;
async function vgRun(){
  if (VG.run || !window.caches) return; const R = VG.run = { n: 0, tot: 1, mb: 0, all: 0, err: 0, stop: false, t0: performance.now(), lab: 'Preparo l\'elenco…' }; vgDraw(); let lock = null; try { lock = await navigator.wakeLock.request('screen'); } catch {} try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch {}
  try {
    await qaLoad(); const jobs = [], F = await vgFiles(), run = await caches.open('run'), trip = await caches.open('viaggio'), font = await caches.open('font');
    const net = async (u, o) => { for (let i = 0; ; i++){ try { const r = await fetch(u, o); if (!r.ok) throw new Error(r.status); return r; } catch (e){ if (i > 1 || R.stop || /^4/.test(e.message)) throw e; await new Promise(k => setTimeout(k, 900 * (i + 1))); } } };
    for (const [p, b] of F) jobs.push({ g: 'base', mb: b / 1048576, f: async () => { const u = vgUrl(p); if (await caches.match(u, { ignoreSearch: true })) return; let r; try { r = await net(u); } catch (e){ if (/404/.test(e.message)) return; throw e; } await run.put(u, r); } }); // a picture that no longer exists is not an error
    jobs.push({ g: 'base', mb: 0.6, f: async () => { const l = $('link[href*="fonts.googleapis.com"]'); if (!l) return; const r = await net(l.href, { mode: 'cors', credentials: 'omit' }), css = await r.clone().text(); await font.put(l.href, r); for (const m of css.matchAll(/url\((https:[^)]+)\)/g)) if (!await font.match(m[1], { ignoreVary: true })) await font.put(m[1], await net(m[1], { mode: 'cors', credentials: 'omit' })); } });
    const C = VG_CITY.filter(c => VG.pick.has(c[0])); if (C.length){ await needMondi(); VG.tpl = await m6Url(); } const seen = new Set();
    for (const c of C) for (const t of vgTiles(c[0]).t){ if (seen.has(t)) continue; seen.add(t); jobs.push({ g: c[0], mb: VG_KB[+t.split('/')[0]] / 1024, f: async () => { const k = vgKey(t); if (await trip.match(k)) return; const [z, x, y] = t.split('/'), r = await net(VG.tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y), { redirect: 'error', mode: 'cors', credentials: 'omit' }); await trip.put(k, new Response(await r.arrayBuffer(), { headers: { 'Content-Type': 'application/x-protobuf' } })); } }); }
    R.tot = jobs.length; R.all = jobs.reduce((s, j) => s + j.mb, 0); R.lab = 'Scarico'; const bad = {}, mb = {}; let i = 0;
    await Promise.all(Array.from({ length: 6 }, async () => { while (i < jobs.length && !R.stop){ const j = jobs[i++]; try { await j.f(); mb[j.g] = (mb[j.g] || 0) + j.mb; } catch (e){ R.err++; bad[j.g] = (bad[j.g] || 0) + 1; if (e && e.name === 'QuotaExceededError'){ R.full = R.stop = true; } else if (R.err > 25 && R.err > R.n * 0.5) R.stop = R.lost = true; } R.n++; R.mb += j.mb; vgDraw(); } }));
    if (!R.stop){ const t = todayIso(); VG.st.base = { t, mb: Math.round(mb.base || 0), bad: bad.base || 0, v: APPV }; for (const c of C) VG.st.c[c[0]] = { t, mb: Math.round(vgMb(vgTiles(c[0]).t)), bad: bad[c[0]] || 0 }; vgSave(); }
    R.end = R.full ? 'Lo spazio sul telefono è finito. Quello già scaricato resta.' : R.lost ? 'La rete è caduta. Quello già scaricato resta: riprendi quando torna.' : R.stop ? 'Fermato. Quello già scaricato resta.' : R.err ? `Fatto, ma ${R.err} file non sono arrivati: ritocca per riprovare.` : 'Tutto scaricato: in aereo funziona come a casa.'; toast(R.end);
  } catch (e){ console.error(e); R.end = 'Serve la rete per scaricare: riprova quando c\'è.'; toast(R.end); }
  VG.end = R.end; VG.run = null; if (lock) lock.release().catch(() => {}); vgFree(); vgDraw(true);
}
async function vgDrop(id){ const keep = new Set(); for (const c in VG.st.c) if (c !== id) for (const t of vgTiles(c).t) keep.add(t); const c = await caches.open('viaggio'); for (const t of vgTiles(id).t) if (!keep.has(t)) await c.delete(vgKey(t)); delete VG.st.c[id]; VG.pick.delete(id); vgSave(); vgFree(); vgDraw(true); toast('Tolta dal telefono'); }
function vgFree(){ if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(e => { VG.free = (e.quota - e.usage) / 1048576; VG.used = e.usage / 1048576; vgDraw(true); }).catch(() => {}); }
document.head.insertAdjacentHTML('beforeend', `<style>
.vg-b{margin:16px 0 0;padding:14px 0 16px;border-top:1.5px solid var(--ink-2);border-bottom:1px solid var(--rule-p)}.vg-b>b{display:block;font:700 16px/1.3 var(--type)}.vg-b>small{display:block;margin-top:3px;font:400 13px/1.45 var(--type);color:var(--ink-2)}
.vg-c{list-style:none;margin:0;padding:0}.vg-c li{display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--rule-p)}.vg-c label{flex:1;display:flex;align-items:center;gap:12px;padding:11px 0;min-width:0;cursor:pointer}.vg-c input{width:22px;height:22px;accent-color:var(--acc);flex:none}.vg-c b{display:block;font:700 15px/1.25 var(--type)}.vg-c small{display:block;font:400 12.5px/1.4 var(--type);color:var(--ink-3)}.vg-c .cf-b{height:38px;padding:0 12px;flex:none}
.vg-go{position:sticky;bottom:0;margin:18px -4px 0;padding:12px 4px calc(6px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,var(--paper) 16px)}.vg-go .cf-b{width:100%;justify-content:center;height:50px;font-size:14px}.vg-go p{margin:8px 0 0;font:400 13px/1.45 var(--type);color:var(--ink-2);text-align:center}
.vg-p{height:12px;border:1.5px solid var(--ink);border-radius:2px;overflow:hidden;margin-bottom:9px}.vg-p i{display:block;height:100%;background:var(--acc);width:0}
</style>`);
function vgGo(){ // the button, or how far it is
  const R = VG.run; if (R) return `<div class="vg-p"><i style="width:${(100 * R.mb / Math.max(0.1, R.all)).toFixed(1)}%"></i></div><button class="cf-b" data-vg="stop">Ferma</button><p aria-live="off">${R.lab}${R.all ? ` ${vgFmt(R.mb)} di ${vgFmt(R.all)}` : ''}. Lascia l'app aperta.</p>`;
  let mb = 0; if (!VG.st.base) mb += VG.list ? VG.list.reduce((s, x) => s + x[1], 0) / 1048576 : 48; const A = new Set(); for (const c of VG_CITY) if (VG.pick.has(c[0]) && !VG.st.c[c[0]]) for (const t of vgTiles(c[0]).t) A.add(t); mb += vgMb([...A]);
  const bad = (VG.st.base && VG.st.base.bad) || Object.values(VG.st.c).some(c => c.bad); return `<button class="cf-b pri" data-vg="go"><svg class="i"><use href="#i-download"/></svg>${mb > 0.5 ? `Scarica ${vgFmt(mb)}` : bad ? 'Riprova i file mancanti' : 'Controlla e aggiorna'}</button>${VG.end ? `<p>${esc(VG.end)}</p>` : ''}`;
}
let vgT = 0;
function vgDraw(full){ if (!cardView || cardView.t !== 'viaggio' || $('#cardWrap').hidden) return; if (full){ refreshCard(); return; } const n = performance.now(); if (n - vgT < 140) return; vgT = n; const g = $('.vg-go'); if (!g) return; const i = $('.vg-p i', g), p = $('p', g); if (VG.run && i){ i.style.width = (100 * VG.run.mb / Math.max(0.1, VG.run.all)).toFixed(1) + '%'; p.textContent = `${VG.run.lab} ${VG.run.all ? vgFmt(VG.run.mb) + ' di ' + vgFmt(VG.run.all) : ''}. Lascia l'app aperta.`; } else g.innerHTML = vgGo(); }
VIEWS.viaggio = () => {
  if (!VG.pick) VG.pick = new Set(Object.keys(VG.st.c).length ? Object.keys(VG.st.c) : ['ny', 'latv']); const b = VG.st.base, when = t => fmtDate(t).replace(/ \d{4}$/, '');
  let h = bandHtml('Tutto senza rete', VG.free ? `${vgFmt(VG.free)} liberi` : '') + '<div class="cd-scroll"><article class="cd-page"><h2 class="cd-nm">Tutto senza rete</h2>';
  if (!window.caches) return h + '<p class="cf-h">Qui non si può scaricare: apri l\'app dalla schermata Home.</p></article></div>';
  h += `<div class="vg-b"><b>Mappa, foto e fascicoli</b><small>${b ? `Sul telefono dal ${when(b.t)}${b.bad ? ` · mancano ${b.bad} file` : ''}. I salvataggi fatti senza rete partono da soli quando torna.` : 'Tutte le immagini, il cielo, il globo, le stanze di Doomsday. I salvataggi fatti senza rete partono da soli quando torna.'}</small></div>`;
  h += '<div class="vg-b" style="border-bottom:0;padding-bottom:4px"><b>Città dei mondi 3D</b><small>Valgono per tutte le Terre: la New York del 616 serve anche all\'828.</small></div><ul class="vg-c">';
  if (QA.cat) for (const c of VG_CITY){ const T = vgTiles(c[0]), st = VG.st.c[c[0]]; h += `<li><label><input type="checkbox" data-vgc="${c[0]}"${VG.pick.has(c[0]) ? ' checked' : ''}${st || VG.run ? ' disabled' : ''}><span><b>${c[1]}</b><small>${T.n === 1 ? '1 luogo' : T.n + ' luoghi'} · ${vgFmt(vgMb(T.t))}${st ? ` · sul telefono dal ${when(st.t)}${st.bad ? `, mancano ${st.bad} pezzi` : ''}` : ''}</small></span></label>${st && !VG.run ? `<button class="cf-b" data-vg="del" data-k="${c[0]}">Togli</button>` : ''}</li>`; }
  else { h += '<li><p class="cf-h">Apro l\'elenco…</p></li>'; qaLoad().then(() => vgDraw(true)); }
  return h + `</ul><div class="vg-go">${vgGo()}</div></article></div>`;
};
$('#card').addEventListener('click', e => { const b = e.target.closest('[data-vg]'); if (!b) return; e.stopPropagation(); const a = b.dataset.vg; if (a === 'go'){ VG.end = ''; vgRun().catch(() => {}); refreshCard(); } else if (a === 'stop' && VG.run) VG.run.stop = true; else if (a === 'del') armOrRun(b, 'Sicuro?', () => vgDrop(b.dataset.k)); }, true);
$('#card').addEventListener('change', e => { const b = e.target.closest('[data-vgc]'); if (!b) return; e.stopPropagation(); if (b.checked) VG.pick.add(b.dataset.vgc); else VG.pick.delete(b.dataset.vgc); VG.end = ''; $('.vg-go').innerHTML = vgGo(); }, true);
function vgOpen(){ $('#menu').hidden = true; vgFree(); if (!VG.list) fetchJson('data/offline.json').then(d => { VG.list = d.f; vgDraw(true); }).catch(() => {}); openView({ t: 'viaggio', k: 'tva' }, true); }
$('#mVers').insertAdjacentHTML('afterend', '<button id="mViaggio"><svg class="i"><use href="#i-download"/></svg>Tutto senza rete</button>'); $('#mViaggio').addEventListener('click', vgOpen);

/* ================= 5. a branch of your own (V04): hold the white line of the 616 (or pinch it) and pull. The What Ifs you write stay in doc.rami, out of the canon;
   the TVA notices now and then, but it never deletes anything: a pruned branch grows back ================= */
const RM = { pull: null, back: null, st: {}, grow: new Map(), tva: null, lay: new Map() }, RM_COL = ['#b18cff', '#ff6fa5', '#58c7ff', '#63dd9a', '#ffcf5a'], RMK = 'stl-rami-v1', RM_Z = 0.16;
try { RM.st = JSON.parse(store.get(RMK) || '{}') || {}; for (const k in RM.st) if (RM.st[k].cut) RM.st[k].cut = 1; } catch {}
const rmSt = (id, o) => { if (o) RM.st[id] = { ...RM.st[id], ...o }; else delete RM.st[id]; store.set(RMK, JSON.stringify(RM.st)); };
const rmAll = () => doc.rami || [], rmGet = id => rmAll().find(r => r.id === id), rmOn = () => META.ready && META.mainY && !CHR.on && !MV.on && !editing;
function rmName(x){ if (x[0] === '=') return x.slice(1); const c = CARDS && CARDS.cards[tsCi(x)]; if (!c) return x; const a = qaFirst(c), it = a && byId.get(a[1]), t = it && it.t === 'text' && cleanLine(textParts(it)[a[2]] || ''); return t && t.startsWith(c.n) ? t : c.n; } // as the map writes it
// where it stands: tied to the title it leaves from, so it follows the map if the map moves
function rmPos(r){ const lg = byId.get(r.an), x = lg ? lg.x + r.ox : r.x, up = r.dy < 0, y = up ? META.mainY.y0 : META.mainY.y1; return { x, y, ex: x + r.dx, ey: y + r.dy, up }; }
function rmAnchor(x){ let b = null; CARDS.prods.forEach((p, pi) => { const U = META.prodUni[pi], lg = byId.get(p[0]); if (!U || U.uc !== '616' || !lg || Math.abs(lg.y - META.mainY.y0) > 900) return; const c = lg.x + lg.w / 2; if (c <= x + 20 && (!b || c > b.c)) b = { c, lg, pi }; }); return b; }
function rmLay(r){ // the words under the end of the branch, in map units
  const k = r.id + '|' + r.t + '|' + r.d + '|' + (r.ch || []).join() + '|' + r.an, h = RM.lay.get(r.id); if (h && h.k === k) return h;
  const L = [], W = 250, put = (s, f, lh, c) => { mctx.font = f; let l = ''; for (const w of s.split(/\s+/)){ if (l && mctx.measureText(l + ' ' + w).width > W){ L.push([l, f, lh, c]); l = w; } else l = l ? l + ' ' + w : w; } if (l) L.push([l, f, lh, c]); }, pi = CARDS.prods.findIndex(p => p[0] === r.an);
  put((r.t || 'E se…').toUpperCase(), ddFont(24), 26, 0); L.push([pi >= 0 ? `What If · dopo ${qaCut(qaT(pi), 40)}` : 'What If', ddUI(9), 17, 2]); if (r.d){ put(r.d, ddUI(10, 500), 13.5, 1); L.push(['', ddUI(9), 8, 1]); } for (const x of r.ch || []) L.push([rmName(x), '500 10px "Helvetica Neue",Helvetica,Arial,sans-serif', 13.8, 1]);
  let w = 120; for (const l of L){ mctx.font = l[1]; w = Math.max(w, mctx.measureText(l[0]).width); } const o = { k, L, w: Math.min(W + 4, w) + 30, h: L.reduce((s, l) => s + l[2], 0) + 22 }; RM.lay.set(r.id, o); return o;
}
const rmBox = (r, P) => { const l = rmLay(r); return { x: P.ex - l.w / 2, y: P.up ? P.ey - l.h - 10 : P.ey + 10, r: P.ex + l.w / 2, b: P.up ? P.ey - 10 : P.ey + l.h + 10 }; };
const rmInk = (r, k = 0) => { const c = r.c || RM_COL[0]; return RM.st[r.id] && RM.st[r.id].cut ? (TEMA.day ? '#8b8276' : '#7a7470') : TEMA.day ? ddHex(c, '#1c0f2c', 0.45 + k) : c; };
function rmPath(c, X, Y, P, g, z){ // up (or down) from the line, a bend, and away; g = how much of it has grown
  const R = Math.min(34, Math.abs(P.ey - P.y) * 0.5, Math.abs(P.ex - P.x)), sx = Math.sign(P.ex - P.x) || 1, sy = P.up ? -1 : 1; c.beginPath(); c.moveTo(X(P.x), Y(P.y)); const l1 = Math.abs(P.ey - P.y) - R, l2 = Math.abs(P.ex - P.x) - R, T = (l1 + l2 + R) * g;
  if (T <= l1 || R < 1){ c.lineTo(X(P.x), Y(P.y + sy * Math.min(T, Math.abs(P.ey - P.y)))); return; } c.lineTo(X(P.x), Y(P.ey - sy * R)); c.quadraticCurveTo(X(P.x), Y(P.ey), X(P.x + sx * R), Y(P.ey)); if (T > l1 + R) c.lineTo(X(P.x + sx * (R + T - l1 - R)), Y(P.ey));
}
FXH.push((c, d, X, Y, now) => {
  if (!rmOn()) return false; const z = view.z, vr = viewWorld(); let an = false; c.save(); c.lineCap = c.lineJoin = 'round';
  for (const r of rmAll()){
    const pl = RM.pull && RM.pull.r === r && RM.pull.free, P = pl ? { x: RM.pull.x, y: RM.pull.y, ex: RM.pull.p.x, ey: RM.pull.p.y, up: RM.pull.p.y < RM.pull.y } : rmPos(r), B = rmBox(r, P), g0 = RM.grow.get(r.id), cut = RM.st[r.id] && RM.st[r.id].cut; if (Math.max(B.r, P.x) < vr[0] || Math.min(B.x, P.x) > vr[2] || Math.max(B.b, P.y) < vr[1] || Math.min(B.y, P.y) > vr[3]) continue;
    let g = 1, a = 1; if (g0){ g = clamp((now - g0) / 900, 0, 1); a = ddS(0.6, 1, g); if (g >= 1) RM.grow.delete(r.id); an = true; } const col = rmInk(r), bn = cut && cut !== 1 ? clamp((now - cut) / 2200, 0, 1) : cut ? 1 : 0; if (bn && bn < 1) an = true; else if (cut && cut !== 1) rmSt(r.id, { cut: 1 });
    rmPath(c, X, Y, P, g, z); c.strokeStyle = col; if (!cut){ c.globalAlpha = 0.22; c.lineWidth = Math.max(5, 11 * z) * d; c.stroke(); } c.globalAlpha = cut ? 0.6 : 1; c.lineWidth = Math.max(1.6, 3.2 * z) * d; c.setLineDash(cut ? [5 * d, 6 * d] : [Math.max(10, 24 * z) * d, Math.max(3.5, 6 * z) * d]); c.stroke(); c.setLineDash([]);
    c.globalAlpha = 1; c.beginPath(); c.arc(X(P.x), Y(P.y), Math.max(3, 6 * z) * d, 0, 6.2832); c.fillStyle = TEMA.day ? '#f7efd9' : '#000'; c.fill(); c.lineWidth = Math.max(1.5, 2.4 * z) * d; c.stroke(); if (g < 0.5) continue;
    c.globalAlpha = a; if (z * 24 > 7.5){
      const l = rmLay(r), s = z * d, x = X(B.x), y = Y(B.y), w = (B.r - B.x) * s, h = (B.b - B.y) * s; c.fillStyle = TEMA.day ? 'rgba(255,251,240,.94)' : 'rgba(10,6,16,.9)'; c.beginPath(); c.roundRect(x, y, w, h, 8 * s); c.fill(); c.strokeStyle = col; c.lineWidth = Math.max(1, 1.4 * z) * d; c.stroke(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; let ty = y + 11 * s; const day = TEMA.day, tx = [cut ? '#9a938e' : rmInk(r, 0.15), cut ? (day ? '#8b8276' : '#8d8782') : day ? '#2a2018' : '#f2ecf8', day ? '#6c5f50' : '#a99bb8'];
      for (const [t, f, lh, k] of l.L){ ty += lh * s; if (!t || ty < 0 || ty > c.canvas.height + 40) continue; const px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(f)[1]) * s; if (px < 3.2 * d) continue; c.font = f.replace(/\d+(?:\.\d+)?px/, px.toFixed(2) + 'px'); c.fillStyle = tx[k]; c.fillText(t, X(P.ex), ty - lh * s * 0.24); }
      if (bn){ c.globalAlpha = 0.5 * bn; c.fillStyle = day ? '#d8cdb6' : '#1a1512'; c.beginPath(); c.roundRect(x, y, w, h, 8 * s); c.fill(); if (bn < 1){ const G = c.createLinearGradient(0, y + h * (1 - bn) - 26 * d, 0, y + h * (1 - bn) + 26 * d); G.addColorStop(0, 'rgba(255,120,30,0)'); G.addColorStop(0.5, 'rgba(255,170,70,.95)'); G.addColorStop(1, 'rgba(255,90,20,0)'); c.globalAlpha = 1; c.fillStyle = G; c.fillRect(x, Math.max(y, y + h * (1 - bn) - 26 * d), w, 52 * d); } c.globalAlpha = 1; c.font = ddFont(Math.max(12, 20 * z) * d); c.fillStyle = '#e0702f'; c.save(); c.translate(X(P.ex), y + h / 2); c.rotate(-0.12); c.globalAlpha = bn; c.fillText('POTATO', 0, 0); c.restore(); }
    } else if (z > 0.07){ const t = qaCut(r.t || 'What If', 22), fs = 12 * d; c.font = ddUI(fs, 700); const w = c.measureText(t).width + 16 * d, x = X(P.ex) - w / 2, y = Y(P.ey) - 11 * d; c.fillStyle = TEMA.day ? '#fffaf0' : '#0e0817'; c.beginPath(); c.roundRect(x, y, w, 22 * d, 11 * d); c.fill(); c.strokeStyle = col; c.lineWidth = 1.4 * d; c.stroke(); c.fillStyle = TEMA.day ? '#2a2018' : '#f2ecf8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, X(P.ex), y + 11.5 * d); }
    else { c.beginPath(); c.arc(X(P.ex), Y(P.ey), 4 * d, 0, 6.2832); c.fillStyle = col; c.fill(); }
    c.globalAlpha = 1;
  }
  // the line under the fingers: first it stretches, then it tears
  const q = RM.pull, b = RM.back, M = META.mainY; if (q && !(q.r && q.free)){
    const col = q.c, p = q.p, up = p.y < q.y, w = Math.max(60, 130 / z * 0.6); c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 14 * d;
    if (!q.free){ c.lineWidth = 2.4 * d; for (const s of [-1, 1]){ c.beginPath(); c.moveTo(X(q.x + s * w), Y(q.y)); c.quadraticCurveTo(X(q.x + s * w * 0.28), Y(q.y), X(p.x), Y(p.y)); c.stroke(); } c.beginPath(); c.arc(X(p.x), Y(p.y), 7 * d, 0, 6.2832); c.fillStyle = col; c.fill(); }
    else { rmPath(c, X, Y, { x: q.x, y: q.y, ex: p.x, ey: p.y, up }, 1, z); c.lineWidth = 3 * d; c.stroke(); c.beginPath(); c.arc(X(p.x), Y(p.y), 9 * d, 0, 6.2832); c.fillStyle = col; c.fill(); c.shadowBlur = 0; c.font = ddFont(22 * d); c.textAlign = 'center'; c.textBaseline = 'middle'; const ly = Y(p.y) + (up ? -46 : 46) * d; c.lineWidth = 5 * d; c.strokeStyle = TEMA.day ? '#f7efd9' : '#000'; c.strokeText('E SE…', X(p.x), ly); c.fillStyle = TEMA.day ? ddHex(col, '#1c0f2c', 0.5) : '#fff'; c.fillText('E SE…', X(p.x), ly); const u = clamp((now - q.free) / 420, 0, 1); if (u < 1){ c.globalAlpha = 1 - u; c.strokeStyle = col; c.lineWidth = 2 * d; for (let i = 0; i < 10; i++){ const a = i * 0.628 + 0.2, r0 = (10 + 60 * u) * d; c.beginPath(); c.moveTo(X(q.x) + Math.cos(a) * r0 * 0.6, Y(q.y) + Math.sin(a) * r0 * 0.6); c.lineTo(X(q.x) + Math.cos(a) * r0, Y(q.y) + Math.sin(a) * r0); c.stroke(); } c.globalAlpha = 1; } }
    an = true;
  } else if (b){ const u = (now - b.t) / 620; if (u >= 1) RM.back = null; else { const k = Math.cos(u * 22) * Math.pow(1 - u, 2.2), w = Math.max(60, 130 / z * 0.6); c.strokeStyle = b.c; c.lineWidth = 2.2 * d; c.globalAlpha = 1 - u; c.beginPath(); c.moveTo(X(b.x - w), Y(b.y)); c.quadraticCurveTo(X(b.x), Y(b.y + (b.p.y - b.y) * 1.6 * k), X(b.x + w), Y(b.y)); c.stroke(); } an = true; }
  c.restore(); return an;
});
function rmHit(p){ if (!rmOn()) return null; const w = s2w(p.x, p.y), m = 14 / view.z; for (const r of rmAll()){ const P = rmPos(r), B = rmBox(r, P); if (view.z * 24 > 7.5 && w.x > B.x && w.x < B.r && w.y > B.y && w.y < B.b) return r; if (Math.hypot(w.x - P.ex, w.y - P.ey) < 22 / view.z) return r; const y0 = Math.min(P.y, P.ey), y1 = Math.max(P.y, P.ey), x0 = Math.min(P.x, P.ex), x1 = Math.max(P.x, P.ex); if ((Math.abs(w.x - P.x) < m && w.y > y0 + m && w.y < y1) || (Math.abs(w.y - P.ey) < m && w.x > x0 && w.x < x1)) return r; } return null; }
const rmLine = (p, tol = 17) => { const M = META.mainY; if (!rmOn() || !M) return false; const w = s2w(p.x, p.y), t = tol / view.z; return w.x > M.x0 && w.x < M.x1 && w.y > M.y0 - t && w.y < M.y1 + t; };
function rmGrab(p, r){ if (navigator.vibrate) navigator.vibrate(22); const w = s2w(p.x, p.y), M = META.mainY, P = r && rmPos(r); drag = null; stage.classList.remove('panning'); stopMotion(); clearHover(); hideTip(); RM.pull = { x: r ? P.x : w.x, y: r ? P.y : w.y < (M.y0 + M.y1) / 2 ? M.y0 : M.y1, p: w, r: r || null, c: r ? rmInk(r) : TEMA.day ? ddHex(RM_COL[rmAll().length % 5], '#1c0f2c', 0.45) : RM_COL[rmAll().length % 5], free: r ? performance.now() : 0 }; schedule(); }
function rmMove(p){ const q = RM.pull; if (!q) return; const M = META.mainY; q.p = s2w(p.x, p.y); q.y = q.p.y < (M.y0 + M.y1) / 2 ? M.y0 : M.y1; if (!q.free && Math.abs(q.p.y - q.y) * view.z > 64){ q.free = performance.now(); if (navigator.vibrate) navigator.vibrate([12, 30, 40]); } schedule(); }
function rmDrop(){
  const q = RM.pull; RM.pull = null; if (!q) return; if (!q.free || Math.abs(q.p.y - q.y) * view.z < 40){ if (!q.r) RM.back = { x: q.x, y: q.y, p: q.p, c: q.c, t: performance.now() }; schedule(); return; }
  const dy = Math.sign(q.p.y - q.y) * Math.max(70, Math.abs(q.p.y - q.y)); if (q.r){ q.r.dx = r2(q.p.x - q.x); q.r.dy = r2(dy); markDirty(); maybeExplainSaving(); schedule(); return; }
  const A = rmAnchor(q.x), r = { id: 'r' + Date.now().toString(36), an: A ? A.lg.id : '', ox: A ? r2(q.x - A.lg.x) : 0, x: r2(q.x), dx: r2(q.p.x - q.x), dy: r2(dy), c: RM_COL[rmAll().length % 5], t: '', d: '', ch: [], ts: todayIso() };
  (doc.rami = doc.rami || []).push(r); RM.grow.set(r.id, performance.now()); markDirty(); maybeExplainSaving(); schedule(); setTimeout(() => rmOpen(r.id, true), reduced() ? 50 : 950);
}
(() => {
  let s = null, T = 0; const F = new Map(), inMap = e => e.target && e.target.closest && e.target.closest('#stage') && !e.target.closest('button,input,a,aside,section,.ddlev,.chr,.mini,.layp,.mvp,.rail,.insp,.corner,.p1hint,.banner,.onboard,.tvan'), calm = () => rmOn() && !p1Busy() && !DP && !FO.st && !PT.p;
  window.addEventListener('pointerdown', e => {
    clearTimeout(T); if (!calm() || !inMap(e) || e.button){ s = null; return; } const p = evPt(e);
    if (!ptrs.size){ F.clear(); F.set(e.pointerId, p); s = { k: 'tap', id: e.pointerId, p, t: performance.now(), r: rmHit(p) }; const q = s, ok = s.r || (rmLine(p) && !foAt(p)); if (ok) T = setTimeout(() => { if (s !== q || q.far || ptrs.size !== 1 || FO.st || !calm()) return; if (!q.r && view.z < RM_Z){ toast('Avvicinati alla linea per strapparla'); return; } q.k = 'pull'; PT.path = []; rmGrab(q.p, q.r); }, 400); return; }
    if (ptrs.size === 1 && s && s.k === 'tap'){ F.set(e.pointerId, p); const [a, b] = [...F.values()]; if (F.size === 2 && view.z >= RM_Z && rmLine(a, 34) && rmLine(b, 34) && Math.hypot(a.x - b.x, a.y - b.y) < 130) s = { k: 'pz', d0: Math.hypot(a.x - b.x, a.y - b.y), m0: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }; else s = null; return; } s = null;
  }, true);
  window.addEventListener('pointermove', e => {
    if (!s || !F.has(e.pointerId)) return; const p = evPt(e); F.set(e.pointerId, p);
    if (s.k === 'tap'){ if (Math.hypot(p.x - s.p.x, p.y - s.p.y) > 9){ s.far = true; clearTimeout(T); } return; }
    if (s.k === 'pull'){ PT.path = []; e.stopImmediatePropagation(); rmMove(F.size > 1 ? mid() : p); return; }
    if (s.k === 'pz'){ const [a, b] = [...F.values()], D = Math.hypot(a.x - b.x, a.y - b.y), m = mid(); if (Math.abs(D - s.d0) > 16){ ptrs.set(e.pointerId, p); if (drag && drag.type === 'pinch') Object.assign(drag, { d0: D || 1, z0: view.z, wp: s2w(m.x, m.y) }); s = null; return; } e.stopImmediatePropagation(); PT.path = []; ptrs.set(e.pointerId, p); if (Math.hypot(m.x - s.m0.x, m.y - s.m0.y) > 11){ const m0 = s.m0; s = { k: 'pull' }; rmGrab(m0, null); rmMove(m); } }
  }, true);
  const mid = () => { const L = [...F.values()]; return { x: L.reduce((a, b) => a + b.x, 0) / L.length, y: L.reduce((a, b) => a + b.y, 0) / L.length }; };
  const up = e => { clearTimeout(T); if (!s || !F.has(e.pointerId)) return; const q = s; if (q.k === 'pull'){ s = null; drag = null; tapDown = null; if (e.type === 'pointercancel') RM.pull = null; rmDrop(); schedule(); return; } F.delete(e.pointerId); if (q.k === 'pz'){ s = null; return; } s = null; if (e.type === 'pointerup' && q.r && !q.far && performance.now() - q.t < 400){ drag = null; tapDown = null; stage.classList.remove('panning'); PT.path = []; setTimeout(() => rmOpen(q.r.id), 0); } };
  window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
})();

/* ---- the sheet where you write it ---- */
document.head.insertAdjacentHTML('beforeend', `<style>
.rm label{display:block;margin:16px 0 0;font:700 13px/1.3 var(--type);color:var(--ink-2)}.rm input[type=text],.rm textarea{display:block;width:100%;margin-top:5px;padding:9px 10px;border:1.5px solid var(--ink-3);border-radius:3px;background:rgba(255,255,255,.35);font:400 16px/1.5 var(--type);color:var(--ink)}.rm input.tt{font:800 21px/1.2 var(--font-display);text-transform:uppercase;letter-spacing:.02em}.rm textarea{min-height:130px;resize:vertical}
.rm-ch{display:flex;flex-wrap:wrap;gap:7px;margin:9px 0 0}.rm-ch button{border:1.5px solid var(--ink-2);background:none;border-radius:999px;padding:8px 12px;font:600 14px/1 var(--type);color:var(--ink);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rm-ch button::after{content:" ×";color:var(--acc)}
.rm-sg{margin:6px 0 0;border:1.5px solid var(--ink-3);border-radius:3px;background:var(--paper)}.rm-sg:empty{display:none}.rm-sg button{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid var(--rule-p);background:none;padding:10px;color:var(--ink);font:600 15px/1.3 var(--type)}.rm-sg small{display:block;font:400 12.5px/1.4 var(--type);color:var(--ink-3)}
.rm-cl{display:flex;gap:11px;margin-top:8px}.rm-cl button{width:38px;height:38px;border-radius:50%;border:3px solid var(--paper);outline:1.5px solid var(--ink-3);background:var(--c)}.rm-cl button[aria-pressed=true]{outline:3px solid var(--ink)}
.tvan{position:fixed;z-index:60;left:50%;top:calc(max(10px,env(safe-area-inset-top,0px)) + 54px);width:min(400px,calc(100vw - 24px));transform:translate(-50%,-160%);transition:transform .45s cubic-bezier(.2,1.2,.4,1);background:#e0702f;color:#1d0d03;border-radius:6px;padding:13px 15px 14px;box-shadow:0 12px 40px rgba(0,0,0,.6),inset 0 0 0 3px #e0702f,inset 0 0 0 4.5px #1d0d03}.tvan.on{transform:translate(-50%,0)}
.tvan b{display:block;font:800 21px/1.05 var(--font-display);text-transform:uppercase;letter-spacing:.03em}.tvan p{margin:6px 0 11px;font:500 15px/1.4 var(--font-ui)}.tvan div{display:flex;gap:8px}.tvan button{flex:1;height:44px;border-radius:4px;border:1.5px solid #1d0d03;background:none;color:#1d0d03;font:700 15px/1 var(--font-ui)}.tvan button.p{background:#1d0d03;color:#ffd9bf}.tvan i{display:block;height:5px;margin:0 0 11px;background:rgba(29,13,3,.22)}.tvan i::after{content:"";display:block;height:100%;background:#1d0d03;width:calc(var(--k,1)*100%)}
</style>`);
const rmChips = r => (r.ch || []).map((x, i) => `<button data-rm="del" data-i="${i}" aria-label="Togli ${esc(rmName(x))}">${esc(rmName(x))}</button>`).join('');
VIEWS.ramo = v => {
  const r = rmGet(v.id); if (!r) return bandHtml('Ramo') + '<div class="cd-scroll"><article class="cd-page"><p class="cf-h">Questo ramo non c\'è più.</p></article></div>'; const pi = CARDS.prods.findIndex(p => p[0] === r.an), cut = RM.st[r.id] && RM.st[r.id].cut;
  return bandHtml('Ramo non autorizzato', 'What If') + `<div class="cd-scroll"><article class="cd-page rm"><p class="cf-h" style="margin-top:0">${pi >= 0 ? `Si stacca dal 616 dopo <b>${esc(qaT(pi))}</b>. ` : ''}È tuo e resta fuori dal canone.</p>${cut ? '<div class="vg-b"><b>La TVA lo ha potato</b><small>Non si è perso niente: storia e personaggi sono tutti qui.</small><button class="cf-b pri" style="margin-top:11px" data-rm="grow">Fallo ricrescere</button></div>' : ''}
    <label>Titolo<input class="tt" type="text" data-rf="t" maxlength="70" placeholder="E se…" value="${esc(r.t || '')}" autocomplete="off"></label><label>Cosa succede<textarea data-rf="d" maxlength="900" placeholder="Da qui in poi la storia cambia perché…">${esc(r.d || '')}</textarea></label>
    <label>Personaggi<input type="text" data-rf="q" placeholder="Scrivi un nome" autocomplete="off" spellcheck="false"></label><div class="rm-sg"></div><div class="rm-ch">${rmChips(r)}</div>
    <label>Colore</label><div class="rm-cl">${RM_COL.map((c, i) => `<button data-rm="col" data-c="${c}" style="--c:${c}" aria-label="Colore ${i + 1}" aria-pressed="${r.c === c}"></button>`).join('')}</div>
    <div class="cf-act" style="display:flex;flex-wrap:wrap;gap:9px;margin-top:24px"><button class="cf-b pri" data-rm="see">Vedilo sulla mappa</button><button class="cf-b" data-rm="kill">Elimina</button></div><p class="cf-h">Si salva da solo. Per spostarlo tienilo premuto sulla mappa e trascinalo.</p></article></div>`;
};
function rmOpen(id, fresh){ loadCards().then(() => { openView({ t: 'ramo', k: 'wi', id }, true); if (fresh && !COARSE){ const i = $('.rm .tt', $('#card')); if (i) i.focus(); } }); }
function rmGo(id){ const r = rmGet(id); if (!r) return; closeCard(); if (MV.on) mvInstantOff(); if (CHR.on) chrInstantOff(); if (!rmOn()) return; const P = rmPos(r), B = rmBox(r, P); pushBack(); flyTo(fitBox({ x: Math.min(B.x, P.x - 60), y: Math.min(B.y, P.y - 40), r: Math.max(B.r, P.x + 60), b: Math.max(B.b, P.y + 40) }, 0.14, 1.2), 700); schedule(); }
let rmT = 0; const rmSoon = () => { clearTimeout(rmT); rmT = setTimeout(() => { markDirty(); maybeExplainSaving(); schedule(); }, 500); };
$('#card').addEventListener('input', e => {
  const f = e.target.dataset && e.target.dataset.rf; if (!f || !cardView || cardView.t !== 'ramo') return; const r = rmGet(cardView.id); if (!r) return;
  if (f !== 'q'){ r[f] = e.target.value; rmSoon(); return; } const v = e.target.value.trim(), sg = $('.rm-sg', $('#card')); if (v.length < 2){ sg.innerHTML = ''; return; }
  const keep = { ...SF }; Object.assign(SF, { dead: false, live: false, vari: false, uni: '', unseen: false }); const L = cardSearch(makeQ(v)).filter(x => !x.f).map(x => ({ ...x, o: x.r + (qaIndex()[x.ci].film ? 0 : 3) - Math.min(2, (x.c.ap || []).length / 8) })).sort((a, b) => a.o - b.o).slice(0, 6); Object.assign(SF, keep);
  sg.innerHTML = L.map(x => `<button data-rm="add" data-id="${esc(x.c.id)}">${esc(x.c.n)}<small>${esc([x.c.a, x.c.us || x.c.u].filter(Boolean).join(' · '))}</small></button>`).join('') + `<button data-rm="add" data-id="=${esc(v)}">Aggiungi «${esc(v)}»<small>un personaggio tuo</small></button>`;
});
$('#card').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.rf === 'q'){ e.preventDefault(); const b = $('.rm-sg button', $('#card')); if (b) b.click(); } });
$('#card').addEventListener('click', e => {
  const b = e.target.closest('[data-rm]'); if (!b || !cardView || cardView.t !== 'ramo') return; e.stopPropagation(); const r = rmGet(cardView.id), a = b.dataset.rm, C = $('#card'); if (!r) return;
  if (a === 'add'){ r.ch = r.ch || []; if (!r.ch.includes(b.dataset.id)) r.ch.push(b.dataset.id); $('[data-rf="q"]', C).value = ''; $('.rm-sg', C).innerHTML = ''; $('.rm-ch', C).innerHTML = rmChips(r); rmSoon(); }
  else if (a === 'del'){ r.ch.splice(+b.dataset.i, 1); $('.rm-ch', C).innerHTML = rmChips(r); rmSoon(); } else if (a === 'col'){ r.c = b.dataset.c; $$('.rm-cl button', C).forEach(x => x.setAttribute('aria-pressed', x === b)); rmSoon(); }
  else if (a === 'see') rmGo(r.id); else if (a === 'grow'){ rmSt(r.id); RM.grow.set(r.id, performance.now() + 500); rmGo(r.id); toast('È ricresciuto'); }
  else if (a === 'kill') armOrRun(b, 'Sicuro? Tocca ancora', () => { doc.rami = rmAll().filter(x => x !== r); if (!doc.rami.length) delete doc.rami; rmSt(r.id); closeCard(); markDirty(); maybeExplainSaving(); schedule(); toast('Ramo eliminato'); });
}, true);

/* ---- now and then, the TVA. After Doomsday there is no TVA left to prune anything ---- */
function rmTva(id){
  const r = rmGet(id); if (!r || RM.tva) return; document.body.insertAdjacentHTML('beforeend', `<div class="tvan" role="alertdialog" aria-label="Avviso della TVA"><b>T.V.A. · Avviso di potatura</b><p>Il ramo «${esc(r.t || 'senza titolo')}» non è autorizzato. Verrà potato tra <span>20 secondi</span>.</p><i></i><div><button class="p" data-v="hide">Nascondilo</button><button data-v="see">Guardalo</button></div></div>`);
  const el = document.body.lastElementChild, N = RM.tva = { el, t: 20 }, bye = () => { clearInterval(N.iv); el.classList.remove('on'); RM.tva = null; setTimeout(() => el.remove(), 500); }; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v === 'see'){ rmGo(id); return; } rmSt(id, { safe: Date.now() }); bye(); toast('Nascosto. Per ora'); });
  N.iv = setInterval(() => { if (document.hidden) return; N.t -= 0.25; el.style.setProperty('--k', Math.max(0, N.t / 20)); { const n = Math.max(1, Math.ceil(N.t)); $('span', el).textContent = n === 1 ? '1 secondo' : n + ' secondi'; } if (DD.to > 0.5){ bye(); toast('La TVA non c\'è più: nessuno poterà i tuoi rami'); return; } if (N.t <= 0){ bye(); rmGo(id); setTimeout(() => { rmSt(id, { cut: performance.now() }); schedule(); if (navigator.vibrate) navigator.vibrate(60); }, 900); setTimeout(() => toast('Potato. Toccalo per farlo ricrescere'), 3300); } }, 250);
}
setInterval(() => { // at most once every time the app is opened, never while you are doing something else
  if (RM.seen || RM.tva || document.hidden || !rmOn() || DD.to > 0.5 || p1Busy() || DP || !$('#cardWrap').hidden || !results.hidden || Math.random() > 0.06) return; const L = rmAll().filter(r => r.t && !(RM.st[r.id] && (RM.st[r.id].cut || Date.now() - (RM.st[r.id].safe || 0) < 3 * 864e5))); if (!L.length) return; RM.seen = true; rmTva(L[Math.floor(Math.random() * L.length)].id);
}, 10000);

/* ---- the panel «Vista»: the new doors ---- */
HOOK.lay.push(el => {
  const sc = $('.lp-sc', el); if (!sc) return; const first = $('.lp-row', sc); if (first) first.insertAdjacentHTML('beforeend', '<button class="lp-b" data-ar="dest">Il giro con Destino</button><button class="lp-b" data-ar="testi">Testimonianze</button>');
  const nx = $$('h5', sc)[1], h = `<h5>I tuoi rami</h5><p class="lp-n">Tieni premuta la linea bianca del 616, o pizzicala, e tira: nasce un What If tuo.</p>${rmAll().length ? `<div class="lp-row">${rmAll().map(r => `<button class="lp-b" data-ar="ramo" data-id="${esc(r.id)}">${esc(r.t || 'Senza titolo')}</button>`).join('')}</div>` : ''}`; if (nx) nx.insertAdjacentHTML('beforebegin', h); else sc.insertAdjacentHTML('beforeend', h);
});
$('#layP').addEventListener('click', e => { const b = e.target.closest('[data-ar]'); if (!b) return; e.stopImmediatePropagation(); const a = b.dataset.ar; if (a === 'testi') tsOpen(); else { closeLayP(); if (a === 'dest') dmTour(); else rmGo(b.dataset.id); } }, true);
{ const dl = $('#help dl'); if (dl) dl.insertAdjacentHTML('beforeend', '<dt>Tieni premuta la linea bianca e tira</dt><dd>strappi un ramo: un What If tuo, con la sua storia e i suoi personaggi</dd>'); }
if (!store.get('stl-rami-visto')){ const w = setInterval(() => { if (p1Busy() || !revealed || editing || !rmOn() || !$('#cardWrap').hidden || !$('#toast').hidden) return; clearInterval(w); store.set('stl-rami-visto', '1'); toast('Nuovo: tieni premuta la linea bianca e tira'); }, 9000); }
schedule();
