/* Le altre Terre (dicembre 2026): la stessa mappa vera del Mondo 616 con i luoghi, i colori e la luce di altri universi.
   1 tavolozze e mondi · 2 la Latveria · 3 i modelli · 4 cosa si muove · 5 passare da una Terra all'altra · 6 il mare di Talokan.
   Si aggancia a W6_WORLDS, M6_FREE, M6_FP, G6_PRE (app/mondi) e a DD_ROOMS, DG_FS (app/doomsday). Arriva dopo di loro, con needMondi(). */

/* ================= 1. the colours: for every colour of the 616's map, the one of another Earth ================= */
const TR_K = ['#1c212d', '#1b3025', '#1d3228', '#1a2c2e', '#1e2629', '#36322b', '#aeb9c6', '#272a32', '#1f2431', '#25253a', '#22252f', '#1e3128', '#2b2232', '#28263a', '#1f3a2b', '#2a2538', '#262428', '#2a2f3a', '#1d3a2a', '#0d2a3f', '#2e3442', '#2a2f3c', '#22262f', '#323849', '#283044', '#353f56',
  '#d69a58', '#5c3d22', '#c4874a', '#4f3720', '#a08a68', '#2a2620', '#6f7a91', '#161a24', '#606a80', '#4f596d', '#141822', '#454e61', '#4a5263', '#5a637a', '#6d717f', '#2a2d38', '#2f5a7a', '#0b0e15', '#9a8cb2', '#5c566f', 'rgba(12,15,22,.92)', '#d6dce8'];
const trPal = s => { const v = s.split(' '), o = {}; TR_K.forEach((k, i) => { if (v[i] && v[i] !== '-') o[k] = v[i]; }); return o; };
Object.assign(W6_WORLDS, {
  // an old atlas of a Sixties that had already imagined the future
  828: { uc: '828', nome: 'Terra-828', sub: 'anni Sessanta, con il futuro dentro', col: '#5fc9ba', sty: 1, atl: 1, inc: 1, at: [44, -26],
    fog: [0.9, 0.8, 0.62], sky: [[0.99, 0.82, 0.6], [0.66, 0.82, 0.78], [0.26, 0.54, 0.62]], mr: [0.86, 0.64, 0.47], mw: [0.7, 0.46, 0.33],
    pal: trPal('#eadbb4 #b9c48e #cdd09a #b5c9a8 #e6d9a6 #f1dfae #f6f1e2 #d3c29c #e5d0a6 #e8c69b #d8c7a4 #bccb9a #eabfa2 #e6cda0 #aecb96 #e6c3a4 #d5c3a2 #cbb894 #a9c691 #7fb9b3 #cdbb98 #d3c3a1 #dccca8 #bfae8a #d9a47c #a8714f #c8503a #7d2f22 #d2694a #8a3c28 #e29a4f #9a6431 #f3e6c4 #a48d66 #f3e6c4 #f6ecd0 #bfa97e #f1e4c2 #b49c70 #b08a5c #6b5a48 #eadbb4 #4f8f8c #7a6444 #a5453a #b98a6a rgba(244,232,202,.95) #4a3826') },
  // gardens on every roof
  838: { uc: '838', nome: 'Terra-838', sub: 'quella degli Illuminati', col: '#f09ab4', sty: 2, at: [36, -58],
    fog: [0.82, 0.66, 0.66], sky: [[1.0, 0.76, 0.66], [0.84, 0.66, 0.78], [0.32, 0.46, 0.68]], mr: [0.3, 0.46, 0.34], mw: [0.24, 0.36, 0.32],
    pal: trPal('#1d332f #215238 #27603f #1f4a44 #24453a #4a4636 #c8d6d2 #2c3c3a #21403a #2b4150 #273b3b #2a5a3e #4a3346 #344058 #2c6a44 #4a3a54 #2c3d38 #2c3f3f #2a7046 #155064 #3c4d4e #344546 #284039 #43575a #3a5f52 #58806e #f2a9b8 #6a3a4a #e695a8 #5c3442 #d8b7a4 #2c3b38 #9fb6b4 #16302c #8fa8a6 #7a9694 #132a27 #6a8684 #6f8a78 #93a68a #8f9c9a #21403a #4a93a8 #0c201d #e9a9c2 #7f8f8c rgba(10,26,24,.92) #e6f2ec') },
  // steel grey: the school, and the machines that come for it
  10005: { uc: '10005', nome: 'Terra-10005', sub: 'Deadpool e la scuola degli X-Men', col: '#e4564a', sty: 3, inc: 1, at: [40, -72],
    fog: [0.44, 0.43, 0.47], sky: [[0.64, 0.58, 0.57], [0.34, 0.37, 0.45], [0.08, 0.1, 0.16]], mr: [0.25, 0.27, 0.3], mw: [0.18, 0.19, 0.22],
    pal: trPal('#22252a #27322b #2b372f #26302f #2b2e2b #3b3932 #b8bdc4 #2d3034 #272a2f #2d2f36 #292c31 #2b372f #35292e #2f3038 #2c3b31 #32303a #2c2c2f #32353b #2c3c31 #182733 #3a3d44 #35383e #2a2d32 #3e4249 #33373e #474c55 #c9b27a #4d4636 #b39d6c #453f33 #8f8a7c #2b2a28 #7a7f88 #1a1c20 #6b7079 #5a5f68 #181a1e #4e535b #54585f #666b73 #767a82 #2b2e33 #3f5f78 #101215 #a58d8d #625a5e rgba(14,15,18,.92) #dcdfe4') },
  // blue and gold: the films of the X-Men
  41578: { uc: '41578', nome: 'Terra-41578', sub: 'i film degli X-Men', col: '#f2c230', sty: 3, at: [43, -97],
    fog: [0.5, 0.48, 0.54], sky: [[0.84, 0.66, 0.5], [0.36, 0.45, 0.62], [0.08, 0.14, 0.28]], mr: [0.21, 0.26, 0.36], mw: [0.15, 0.19, 0.28],
    pal: trPal('#1a2333 #1c3630 #203b33 #1a3038 #222d34 #3a362c #b4c2d4 #28303c #1d2840 #262b48 #222a3a #20382f #30283c #282c48 #21402f #2c2a44 #262a34 #2a3446 #21422f #0e2c4a #303a50 #2b3448 #222b3a #36425a #2a3652 #3a4a6c #f2c04a #6a5218 #dcaa3c #5a4618 #b09a5c #2c2a20 #7486ac #141c2c #62749a #4e5f84 #121a2a #445374 #4a5876 #5c6c8e #6e7890 #222c40 #2f6496 #0a101c #a8a0c8 #58608a rgba(10,16,30,.92) #dbe4f6') }
});

// what a group of places is called, where the catalogue only knows the universe: [lat, lon, km, name]
{ const N = [[40.74, -73.97, 40, 'New York'], [45.4, 21.8, 110, 'Latveria'], [41.33, -73.6, 30, 'Westchester'], [37.8, -122.45, 40, 'San Francisco'], [38.9, -77.04, 40, 'Washington']]; for (const u of [828, 838, 10005, 41578]) W6_WORLDS[u].cz = N; }

/* ================= 2. Latveria: a country that is not on the real map (the comics put it in the Banat, between Romania, Serbia and
   Hungary; the names are those of the map published with Avengers: Doomsday). The points are a guess, and the app says so ================= */
const TR_LAT = (() => {
  const B = [[46.02, 20.95], [46.1, 21.62], [45.93, 22.3], [45.55, 22.72], [45.12, 22.62], [44.8, 22.3], [44.74, 21.74], [44.96, 21.32], [45.36, 20.98], [45.7, 20.72]], out = [];
  let h = 7; const rn = () => { h = (h * 16807) % 2147483647; return h / 2147483647 - 0.5; };
  const cut = (a, b, n) => { if (!n){ out.push(a); return; } const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2 + rn() * l * 0.26, (a[1] + b[1]) / 2 + rn() * l * 0.36]; cut(a, m, n - 1); cut(m, b, n - 1); };
  B.forEach((a, i) => cut(a, B[(i + 1) % B.length], 5)); return out;
})();
const trIn = (la, lo) => { let c = false; for (let i = 0, j = TR_LAT.length - 1; i < TR_LAT.length; j = i++){ const a = TR_LAT[i], b = TR_LAT[j]; if ((a[0] > la) !== (b[0] > la) && lo < (b[1] - a[1]) * (la - a[0]) / (b[0] - a[0]) + a[1]) c = !c; } return c; };
{ const p = []; for (const q of TR_LAT) p.push(q[1], q[0]); const la = TR_LAT.map(q => q[0]), lo = TR_LAT.map(q => q[1]), W = W6_WORLDS[828];
  // little engraved mountains all around, as on the old maps
  const mt = []; let h = 31; const rn = () => { h = (h * 16807) % 2147483647; return h / 2147483647; };
  for (let i = 0; i < 520 && mt.length < 150; i++){ const a = 44.7 + rn() * 1.45, b = 20.7 + rn() * 2.05; if (!trIn(a, b)) continue; let d = 9; for (const q of TR_LAT) d = Math.min(d, Math.hypot(q[0] - a, (q[1] - b) * 0.7)); if (d > 0.2 + rn() * 0.12 || Math.hypot(a - 45.24, (b - 21.98) * 0.7) < 0.07) continue; let ok = true; for (let k = 0; k < mt.length; k += 2) if (Math.hypot(mt[k] - b, mt[k + 1] - a) < 0.075) ok = false; if (ok) mt.push(b, a); }
  W.geo = [{ p, bb: [Math.min(...lo), Math.min(...la), Math.max(...lo), Math.max(...la)], f: '#a9bd86', a: 0.62, s: '#2c6a4a', w: 2.6, d: [9, 4, 2, 4], mute: true, mt }];
  W.hide = a => a.la > 44.6 && a.la < 46.3 && a.lo > 20.5 && a.lo < 22.9 && trIn(a.la, a.lo);
  W.labs = [['c', 'Latveria', 45.52, 21.72, 5200, 45], ['k', 'Doomstadt', 45.2225, 21.98, 700, 3.2], ['t', 'Doomvale', 45.62, 22.28, 320, 2], ['t', 'Doomsburg', 45.36, 21.36, 320, 2], ['t', 'Doomton', 45.02, 22.08, 320, 2], ['v', 'Foresta di Doomwood', 45.34, 22.2, 200, 2], ['v', 'Monte Victorum', 45.07, 22.42, 200, 2], ['w', 'Doom Falls', 45.18, 22.26, 160, 2]];
}

/* ================= 3. the models (metres: x east, y up, z south) ================= */
const trMesh = (T, S, mat) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(S.p), 3)); g.setAttribute('aCol', new T.BufferAttribute(new Float32Array(S.c), 3)); g.setAttribute('aE', new T.BufferAttribute(new Float32Array(S.e), 1)); g.setIndex(new T.BufferAttribute(S.n > 65535 ? new Uint32Array(S.i) : new Uint16Array(S.i), 1)); g.computeBoundingSphere(); return new T.Mesh(g, mat); };
const trBox = (S, x, y, z, w, h, d, a, col, e = 0) => { const c = Math.cos(a), s = Math.sin(a); w6Box(S, [x, y + h / 2, z], [c * w / 2, 0, s * w / 2], [0, h / 2, 0], [-s * d / 2, 0, c * d / 2], col, e); };
const trCyl = (T, S, x, z, r, y0, y1, col, e = 0, n = 20) => w6Prism(T, S, w6Super(x, z, r, r, 0, n, 2), y0, y1, col, e);
const trCone = (S, x, z, r, y0, y1, col, e = 0, n = 12) => { const b = S.n; for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; S.p.push(x + Math.cos(a) * r, y0, z + Math.sin(a) * r); S.c.push(...col); S.e.push(e); } S.p.push(x, y1, z); S.c.push(...col); S.e.push(e); for (let i = 0; i < n; i++) S.i.push(b + i, b + n, b + (i + 1) % n); S.n += n + 1; };
// a pitched roof over a rectangle, the ridge along w
const trRoof = (S, x, y, z, w, h, d, a, col) => { const c = Math.cos(a), s = Math.sin(a), b = S.n, P = [[-w / 2, 0, -d / 2], [w / 2, 0, -d / 2], [w / 2, 0, d / 2], [-w / 2, 0, d / 2], [-w / 2, h, 0], [w / 2, h, 0]]; for (const p of P){ S.p.push(x + p[0] * c - p[2] * s, y + p[1], z + p[0] * s + p[2] * c); S.c.push(...col); S.e.push(0); } for (const f of [[0, 1, 5], [0, 5, 4], [2, 3, 4], [2, 4, 5], [0, 4, 3], [1, 2, 5]]) S.i.push(b + f[0], b + f[2], b + f[1]); S.n += 6; };

// Baxter Building: an original tower of space-age curves on the block of 42nd and Madison
function trBaxter(T, S, fp){
  fp = w6Ring(fp); const n = fp.length / 2; let cx = 0, cz = 0; for (let i = 0; i < n; i++){ cx += fp[2 * i] / n; cz += fp[2 * i + 1] / n; }
  const A = -29 * Math.PI / 180 + Math.PI / 2, cream = [0.96, 0.9, 0.77], teal = [0.36, 0.68, 0.68], glass = [0.5, 0.82, 0.86], gold = [1.0, 0.8, 0.42], red = [0.86, 0.36, 0.26];
  w6Prism(T, S, fp, 0, 34, cream, 0); w6Prism(T, S, w6Super(cx, cz, 25, 19, A, 32, 3), 34, 37, red, 0);
  w6Prism(T, S, w6Super(cx, cz, 21, 15, A, 36, 2.6), 37, 196, glass, 0.06);
  for (let i = 0; i < 18; i++){ const t = i / 18 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), q = 1 / Math.pow(Math.pow(Math.abs(c), 2.6) + Math.pow(Math.abs(s), 2.6), 1 / 2.6), x = 21.6 * c * q, z = 15.6 * s * q, ca = Math.cos(A), sa = Math.sin(A); trBox(S, cx + x * ca - z * sa, 37, cz + x * sa + z * ca, 1.1, 163, 1.1, A + t, cream); }
  for (const y of [78, 118, 158]) w6Prism(T, S, w6Super(cx, cz, 22.4, 16.4, A, 36, 2.6), y, y + 2.4, teal, 0);
  // the home at the top: a saucer with a ring of lights, then the dome and the mast
  for (const [r, a, b, c, e] of [[24, 196, 200, cream, 0], [33, 200, 203, cream, 0], [36, 203, 211, glass, 0.35], [36.6, 206, 207.2, gold, 1], [37, 211, 214, teal, 0], [26, 214, 219, cream, 0], [14, 219, 226, glass, 0.3]]) trCyl(T, S, cx, cz, r, a, b, c, e, 40);
  trCyl(T, S, cx, cz, 1.3, 226, 262, cream, 0, 8); trCyl(T, S, cx, cz, 3.2, 240, 241.4, red, 0.5, 16); trCyl(T, S, cx, cz, 2.2, 250, 251.2, red, 0.5, 16); w6Ell(S, [cx, 264, cz], [2.2, 2.2, 2.2], gold, 1, 0, 12, 8);
  return { top: 266 };
}
// the launch pad by the river, with a silver rocket waiting
function trRampa(T, S){
  const cream = [0.94, 0.88, 0.76], steel = [0.82, 0.86, 0.88], red = [0.86, 0.34, 0.24], teal = [0.34, 0.64, 0.64], gold = [1.0, 0.82, 0.46];
  trCyl(T, S, 0, 0, 46, 0, 7, cream, 0, 44); trCyl(T, S, 0, 0, 48, 7, 9, teal, 0, 44); trCyl(T, S, 0, 0, 18, 9, 9.6, [0.4, 0.4, 0.42], 0, 32);
  for (let i = 0; i < 24; i++){ const a = i / 24 * Math.PI * 2; trBox(S, Math.cos(a) * 45, 9, Math.sin(a) * 45, 1, 1.4, 1, a, gold, 1); }
  const R = [[0, 3.2], [8, 5.4], [26, 6.2], [42, 5], [54, 2.6], [61, 0.5]]; for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < 4; k++){ const u = k / 4, r = R[i][1] + (R[i + 1][1] - R[i][1]) * u; trCyl(T, S, 0, 0, r, 15 + R[i][0] + (R[i + 1][0] - R[i][0]) * u, 15 + R[i][0] + (R[i + 1][0] - R[i][0]) * (u + 0.26), i === 2 && k < 2 ? red : steel, 0, 24); }
  for (let i = 0; i < 4; i++){ const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a); w6Beam(S, [c * 4.6, 30, s * 4.6], [c * 13, 9.6, s * 13], [c, 0.4, s], 7, 0.8, 0.5, red, 0); }
  trBox(S, 15, 9, -13, 5, 58, 5, 0.7, [0.75, 0.36, 0.28]); for (const y of [28, 44, 58]) w6Beam(S, [15, y, -13], [4, y, -4], [0, 1, 0], 1.6, 2, 1, cream, 0);
  return { top: 80 };
}
// the old ballpark in Brooklyn
function trStadio(T, S){
  const brick = [0.78, 0.45, 0.34], cream = [0.95, 0.88, 0.74], seat = [0.36, 0.56, 0.62], grass = [0.42, 0.66, 0.36], dirt = [0.78, 0.56, 0.36], gold = [1.0, 0.92, 0.7];
  const n = 40, ring = (k, y0, y1, r0, r1, col, f) => { const b = S.n; for (let i = 0; i <= n; i++){ const a = -0.62 + i / n * (Math.PI * 2 - 1.5), c = Math.cos(a), s = Math.sin(a); for (const [r, y] of [[r0, y0], [r1, y1]]){ S.p.push(c * r * 1.06, y, s * r); S.c.push(...col); S.e.push(0); } } for (let i = 0; i < n; i++){ const q = b + 2 * i; S.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } S.n += 2 * n + 2; };
  trCyl(T, S, 0, 0, 78, 0, 0.6, grass, 0, 40); w6Prism(T, S, new Float32Array([-58, 0, -30, 28, 0, 56, 28, 28, 0, 0, -28, -28]), 0.6, 0.9, dirt, 0); w6Prism(T, S, w6Super(-29, 14, 17, 17, 0.785, 4, 1), 0.9, 1.1, grass, 0);
  ring(0, 1, 13, 78, 98, seat); ring(1, 16, 27, 84, 104, seat); ring(2, 0, 30, 105, 105, brick); ring(3, 30, 30.4, 105, 88, cream); ring(4, 27, 30, 104, 105, cream); ring(5, 13, 16, 98, 84, cream);
  for (let i = 0; i < 6; i++){ const a = -0.4 + i * 0.92; trBox(S, Math.cos(a) * 108, 0, Math.sin(a) * 104, 1.4, 52, 1.4, a, cream); trBox(S, Math.cos(a) * 107, 48, Math.sin(a) * 103, 1.2, 7, 12, a, gold, 0.9); }
  return { top: 56 };
}
// a school in a park: the house, the wings, the gardens; with the lever down, what is left of it
function trScuola(T, S, ruin){
  const st = ruin ? [0.66, 0.6, 0.55] : [0.78, 0.73, 0.64], trim = ruin ? [0.74, 0.69, 0.64] : [0.9, 0.87, 0.8], sl = ruin ? [0.3, 0.3, 0.33] : [0.27, 0.31, 0.37], lawn = ruin ? [0.36, 0.33, 0.26] : [0.27, 0.42, 0.25], path = ruin ? [0.52, 0.47, 0.42] : [0.74, 0.69, 0.59], warm = [1.0, 0.8, 0.48], fire = [1.0, 0.36, 0.12];
  w6Prism(T, S, w6Super(0, 10, 150, 118, 0, 48, 5), 0, 0.5, lawn, 0); w6Prism(T, S, w6Super(0, 62, 30, 24, 0, 36, 2), 0.5, 0.8, path, 0); w6Prism(T, S, w6Super(0, 62, 21, 16, 0, 36, 2), 0.8, 1, lawn, 0); trBox(S, 0, 0.5, 105, 9, 0.3, 46, 0, path);
  trCyl(T, S, 0, 62, 5, 1, 2, trim, 0, 20); trCyl(T, S, 0, 62, 1.2, 2, 5, trim, 0, 10);
  const win = (x, z, w, a, fl, h0 = 3.2) => { const c = Math.cos(a), s = Math.sin(a), n = Math.round(w / 4.6); for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++){ const o = (i - (n - 1) / 2) * 4.6, hh = w6Hash(x + i * 3.1, z + f * 7.7); if (ruin && hh > 0.22) continue; trBox(S, x + c * o, h0 + f * 5.1, z + s * o, 1.5, 2.7, 0.3, a, ruin ? fire : warm, hh > 0.34 || ruin ? 0.95 : 0.12); } };
  const wing = (x, z, w, d, h, a, roof) => { trBox(S, x, 0, z, w, h, d, a, st); trBox(S, x, h, z, w + 1.4, 0.9, d + 1.4, a, trim); if (roof) trRoof(S, x, h + 0.9, z, w + 1, d * 0.62, d + 1, a, sl); const c = Math.cos(a), s = Math.sin(a), fl = Math.floor(h / 5); win(x - s * (d / 2 + 0.1), z + c * (d / 2 + 0.1), w - 4, a, fl); win(x + s * (d / 2 + 0.1), z - c * (d / 2 + 0.1), w - 4, a, fl); };
  wing(0, 0, 74, 18, 16, 0, !ruin); wing(-40, 12, 40, 16, 15, Math.PI / 2, true); wing(40, 12, ruin ? 22 : 40, 16, ruin ? 8 : 15, Math.PI / 2, !ruin); wing(0, 12, 18, 12, 20, 0, !ruin);
  for (const [x, z, h] of [[-13, 10, 30], [13, 10, ruin ? 12 : 30]]){ trCyl(T, S, x, z, 4.4, 0, h, st, 0, 14); if (h > 20) trCone(S, x, z, 5.4, h, h + 12, sl, 0, 14); }
  for (const [x, z] of [[-28, -3], [28, -3], [-40, 26], [40, 26]]) trBox(S, x, 14, z, 2.4, ruin ? 5 : 15, 2.4, 0, trim);
  trBox(S, 0, 0, 20, 12, 1.2, 8, 0, trim); for (const x of [-4.5, -1.5, 1.5, 4.5]) trCyl(T, S, x, 21, 0.6, 1.2, 8, trim, 0, 8); trBox(S, 0, 8, 21, 13, 1.2, 4, 0, trim);
  trBox(S, 62, 0.5, -44, 30, 0.2, 17, 0.1, ruin ? path : [0.62, 0.36, 0.26]); // the court, and under it the hangar
  if (ruin){ for (let i = 0; i < 70; i++){ const x = (w6Hash(i, 3) - 0.35) * 110, z = (w6Hash(i, 9) - 0.4) * 90, r = 1 + w6Hash(i, 5) * 4; w6Box(S, [x, r * 0.3, z], [r, r * 0.4, 0], [-r * 0.3, r * 0.6, 0.2], [0, 0, r * 0.8], i % 3 ? st : sl, 0); } for (let i = 0; i < 34; i++){ const x = (w6Hash(i, 21) - 0.34) * 100, z = (w6Hash(i, 22) - 0.3) * 56, h = 4 + w6Hash(i, 24) * 12, r = 1.2 + w6Hash(i, 23) * 2.2; trCone(S, x, z, r, 0.5, h, fire, 1, 6); trCone(S, x, z, r * 0.55, 0.6, h * 0.7, [1.0, 0.8, 0.35], 1, 5); } }
  else for (let i = 0; i < 90; i++){ const a = i * 2.39996, r = 74 + 70 * w6Hash(i, 1), x = Math.cos(a) * r, z = 10 + Math.sin(a) * r * 0.78; if (Math.abs(x) < 12 && z > 40 || Math.hypot(x - 62, z + 44) < 22 || Math.hypot(x, z - 5) < 62) continue; const h = 8 + 8 * w6Hash(i, 2); trCone(S, x, z, 3.2 + h * 0.2, 1.4, h, w6Hash(i, 4) > 0.5 ? [0.2, 0.36, 0.22] : [0.28, 0.42, 0.22], 0, 7); }
  return { top: ruin ? 30 : 44 };
}
const trScuole = due => (T, S) => { const a = trScuola(T, S, false), g = new T.Group(), m0 = trMesh(T, S, M6.fmat); m0.renderOrder = 10; g.add(m0); let m1 = null; if (due){ const R = w6Acc(); trScuola(T, R, true); m1 = trMesh(T, R, M6.fmat); m1.renderOrder = 10; m1.visible = false; g.add(m1); } return { obj: g, top: a.top, tick: due ? () => { m1.visible = DD.x > 0.5; m0.visible = !m1.visible; } : null }; };
// the dam in the woods, and the door of what is under it
function trDiga(T, S){
  const con = [0.6, 0.6, 0.58], dark = [0.1, 0.1, 0.11], ice = [0.72, 0.82, 0.88], red = [1.0, 0.25, 0.16];
  for (let i = 0; i < 24; i++){ const a0 = -0.62 + i * 0.052, a1 = a0 + 0.052, R = 240, p = a => [Math.sin(a) * R, 240 - Math.cos(a) * R], A = p(a0), B = p(a1), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], an = Math.atan2(B[1] - A[1], B[0] - A[0]); trBox(S, m[0], 0, m[1], 13.2, 62, 16, an, con); trBox(S, m[0], 62, m[1], 13.2, 2, 11, an, [0.5, 0.5, 0.49]); if (i % 4 === 1) trBox(S, m[0], 64, m[1], 1, 6, 1, an, red, 0.9); }
  w6Prism(T, S, w6Super(0, -118, 170, 108, 0, 40, 3), 0, 52, ice, 0); trBox(S, 0, 0, 22, 24, 12, 10, 0, dark); trBox(S, 0, 0, 27.2, 14, 8, 0.6, 0, [0.35, 0.37, 0.4]); trBox(S, 0, 9, 27.4, 15, 0.5, 0.5, 0, red, 1);
  for (let i = 0; i < 220; i++){ const x = (w6Hash(i, 1) - 0.5) * 760, z = 70 + w6Hash(i, 2) * 420, h = 14 + 14 * w6Hash(i, 3); if (Math.abs(x) < 26) continue; trCone(S, x, z, h * 0.24, 1, h, [0.15 + 0.06 * w6Hash(i, 4), 0.28, 0.2], 0, 7); }
  return { top: 72 };
}

/* ---- Doomstadt: it is born as you come down. First the plan, drawn on the paper; then the walls, the houses, at last the tower ---- */
const trDsMat = T => { const u = { uB: { value: 0 }, uT: M6.u.uT, uFogC: M6.u.uFogC, uFogK: M6.u.uFogK, uSun: M6.u.uSun, uX: { value: 0 } }, m = new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: `attribute vec3 aCol; attribute vec3 aK; uniform float uB; varying vec3 vC; varying vec3 vL; varying vec3 vK; varying float vG; varying float vD; varying float vY;
    void main(){ vC = aCol; vK = aK; float g = clamp((uB - aK.y) / 0.2, 0.0, 1.0); g = g * g * (3.0 - 2.0 * g); vG = g; vec3 p = position; vL = p; if (aK.z > 0.5){ p.y -= (1.0 - g) * aK.z; vY = p.y; p.y = max(p.y, 0.15); } else { p.y = max(0.15, p.y * g); vY = 1.0; } vec4 mv = modelViewMatrix * vec4(p, 1.0); vD = length(mv.xyz) * 6371000.0; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uT; uniform float uX; uniform vec3 uFogC; uniform float uFogK; uniform vec3 uSun; varying vec3 vC; varying vec3 vL; varying vec3 vK; varying float vG; varying float vD; varying float vY;
    float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    vec2 h22(vec2 p){ float n = h21(p); return vec2(n, h21(p + n * 7.3)); }
    void main(){
      vec3 ink = mix(vec3(0.9, 0.8, 0.58), vC * 0.5 + vec3(0.34, 0.27, 0.16), 0.55);
      if (vK.z > 0.5 && vY < 0.0){ if (vL.y > 4.0) discard; }
      vec3 n = normalize(cross(dFdx(vL), dFdy(vL))); if (n.y < -0.2) n = -n; float k = vK.x, d = max(dot(n, normalize(uSun)), 0.0), far = smoothstep(500.0, 2600.0, vD);
      vec3 li = mix(vec3(0.7, 0.75, 0.72) * (0.64 + 0.28 * n.y) + vec3(1.0, 0.84, 0.6) * d * 0.6, vec3(0.3, 0.2, 0.2) * (0.7 + 0.3 * n.y) + vec3(0.9, 0.3, 0.18) * d * 0.5, uX), c = vC * li; float gl = 0.0; vec2 t = normalize(vec2(-n.z, n.x) + 1e-5); float u = dot(vL.xz, t);
      if (k < 0.5 && abs(n.y) < 0.5){ // a house: plaster, dark beams, little windows
        float fl = fract(vL.y / 3.2), cu = fract(u / 2.7), w = step(0.3, cu) * step(cu, 0.7) * step(0.3, fl) * step(fl, 0.78) * step(1.6, vL.y), id = h21(floor(vec2(u / 2.7, vL.y / 3.2)) + floor(vK.y * 900.0));
        float be = max(step(0.93, fl), step(0.96, fract(u / 5.4))); c = mix(c, vec3(0.2, 0.13, 0.08) * li, be * 0.75 * (1.0 - far)); vec3 wl = id > 0.62 ? mix(vec3(1.0, 0.78, 0.4), vec3(0.45, 1.0, 0.6), step(0.86, id)) : vec3(0.16, 0.2, 0.18); c = mix(c, wl, w * (1.0 - far * 0.65) * (id > 0.62 ? 0.9 : 0.8)); }
      else if (k > 0.5 && k < 1.5) c *= 0.86 + 0.14 * step(0.5, fract(vL.y / 0.9 + h21(floor(vL.xz)) * 0.3)) * (1.0 - far) + 0.1 * far; // tiles
      else if (k > 1.5 && k < 2.5){ vec2 q = vec2(u / 3.4, vL.y / 1.7); q.x += step(1.0, mod(floor(q.y), 2.0)) * 0.5; vec2 f = fract(q); c *= 0.84 + 0.2 * h21(floor(q)) - 0.16 * (1.0 - far) * max(step(0.93, f.x), step(0.9, f.y)); } // stone
      else if (k > 2.5 && k < 3.5){ // stained glass, green and gold, lit from inside
        vec2 q = vec2(u, vL.y) / 3.1, b = floor(q), f = fract(q); float m1 = 9.0, m2 = 9.0; vec2 id = b; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++){ vec2 o = vec2(float(i), float(j)), r = o + h22(b + o) - f; float dd = dot(r, r); if (dd < m1){ m2 = m1; m1 = dd; id = b + o; } else if (dd < m2) m2 = dd; }
        float h = h21(id * 1.7), e = smoothstep(0.02, 0.1, sqrt(m2) - sqrt(m1)); vec3 g = h < 0.55 ? mix(vec3(0.06, 0.5, 0.26), vec3(0.3, 0.95, 0.5), h * 1.8) : h < 0.86 ? vec3(1.0, 0.8, 0.28) : vec3(0.85, 0.95, 0.75); c = mix(vec3(0.03, 0.06, 0.04), g * (1.0 + 0.16 * sin(uT * 1.1 + h * 9.0)), mix(e, 0.75, far)); gl = 1.0; }
      else if (k > 3.5){ c = vC * (1.05 + 0.2 * sin(uT * 5.0 + vL.x)); gl = 1.0; } // torches, the cases of the trophies
      float pl = 1.0 - smoothstep(0.0, 0.35, vG); c = mix(c, ink * (0.9 + 0.12 * h21(floor(vL.xz / 6.0))), pl);
      c = mix(c, uFogC, (1.0 - exp(-uFogK * vD * vD)) * (1.0 - gl * 0.5)); gl_FragColor = vec4(c, 1.0); }` }); G6.mats.push(m); return { m, u }; };
// a part of the city: kind (0 house, 1 roof, 2 stone, 3 glass, 4 light), when it is born, how high it is if it comes up whole
function trPart(S){ const K = []; let n0 = 0; return { S, K, mark(k, b, H = 0){ for (; n0 < S.n; n0++) K.push(k, b, H); } }; }
const trDsMesh = (T, P, D) => { const m = trMesh(T, P.S, D.m); m.geometry.setAttribute('aK', new T.BufferAttribute(new Float32Array(P.K), 3)); m.geometry.boundingSphere = null; m.frustumCulled = false; m.renderOrder = 10; return m; };
const trGrow = D => { let b = 0, l = 0; return (o, km) => { const now = performance.now(), dt = l ? Math.min(0.1, (now - l) / 1000) : 0.016; l = now; const g = 1 - smooth(Math.log(1.5), Math.log(9), Math.log(Math.max(0.05, G6.alt))), v = dt * (reduced() ? 9 : 0.42), b0 = b; b += clamp(g - b, -v * 1.8, v); D.u.uB.value = b * 1.22; D.u.uX.value = DD.x; if (b !== b0 || km < 12) G6.dirty = Math.max(G6.dirty, 1); o.h = b; }; };
function trDoomstadt(T){
  const S = w6Acc(), P = trPart(S), stone = [0.62, 0.62, 0.55], slate = [0.22, 0.36, 0.3], TX = 0, TZ = -422, wall = [], R = a => 830 + 46 * Math.sin(a * 3 + 1) + 34 * Math.sin(a * 5), gates = [0.55, 1.72, 2.8, 3.9, 5.1, 6.02];
  // the ground of the city and its streets
  for (let i = 0; i < 18; i++){ const a = i / 18 * Math.PI * 2, r = R(a); wall.push(Math.cos(a) * r, Math.sin(a) * r * 0.94); }
  w6Prism(T, S, new Float32Array(wall), 0, 0.3, [0.84, 0.77, 0.6], 0); P.mark(5 - 3, 0);
  for (const a of gates){ const r = R(a) + 60; w6Beam(S, [Math.cos(a) * 70, 0.5, 40 + Math.sin(a) * 60], [Math.cos(a) * r, 0.5, Math.sin(a) * r * 0.94], [-Math.sin(a), 0, Math.cos(a)], 11, 0.5, 1, [0.97, 0.91, 0.76], 0); } P.mark(2, 0);
  // the walls, with a tower at every corner
  for (let i = 0; i < 18; i++){ const j = (i + 1) % 18, x0 = wall[2 * i], z0 = wall[2 * i + 1], x1 = wall[2 * j], z1 = wall[2 * j + 1], b = 0.04 + i / 18 * 0.16; trBox(S, (x0 + x1) / 2, 0, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), 15, 6, Math.atan2(z1 - z0, x1 - x0), stone); for (let k = 0; k < 9; k++){ const u = (k + 0.5) / 9; trBox(S, x0 + (x1 - x0) * u, 15, z0 + (z1 - z0) * u, 7, 2, 6, Math.atan2(z1 - z0, x1 - x0), stone); } P.mark(2, b); trCyl(T, S, x0, z0, 10, 0, 25, stone, 0, 14); P.mark(2, b); trCone(S, x0, z0, 12, 25, 43, slate, 0, 14); P.mark(1, b); }
  // the houses, in rings around the square, with the lanes between them
  const pl = [[0.93, 0.85, 0.66], [0.88, 0.72, 0.48], [0.82, 0.84, 0.7], [0.9, 0.78, 0.68], [0.72, 0.78, 0.64]], rf = [[0.2, 0.36, 0.28], [0.26, 0.42, 0.32], [0.46, 0.25, 0.18], [0.32, 0.24, 0.2]];
  for (let r = 92, ri = 0; r < 830; r += 33 + 16 * w6Hash(ri, 77), ri++){
    const n = Math.floor(Math.PI * 2 * r / 17.2), f1 = w6Hash(ri, 5) * 6.28, f2 = w6Hash(ri, 6) * 6.28, wb = a => r * (1 + 0.055 * Math.sin(3 * a + 1.1) + 0.035 * Math.sin(5 * a + 0.4) + 0.012 * Math.sin(9 * a + f2)) ;
    for (let i = 0; i < n; i++){
      const a = (i + 0.5 + (w6Hash(i, ri + 90) - 0.5) * 0.36) / n * Math.PI * 2, jr = wb(a) + (w6Hash(i, r) - 0.5) * 13, x = Math.cos(a) * jr, z = 40 + Math.sin(a) * jr * 0.94; if (Math.hypot(x, z / 0.94) > R(a) - 26) continue;
      if (Math.hypot(x - TX, z - TZ) < 215 || (Math.abs(x) < 24 && z < -60)) continue; if (gates.some(g => { const d = Math.abs(w6Ang(g, a)); return d < 0.8 && Math.sin(d) * r < 14; })) continue; { const c = Math.sin(a * 11 + ri * 2.4 + f1) + Math.sin(a * 7 - ri * 1.3); if (c > 1.62 || w6Hash(i * 1.7, r) > 0.94) continue; } // lanes and little yards
      const w = 12 + 4 * w6Hash(i, r + 1), d = 10 + 5 * w6Hash(i, r + 2), h = (r < 110 ? 13 : 7) + 5 * w6Hash(i, r + 3), t = Math.atan2(Math.cos(a) * 0.94, -Math.sin(a)) + Math.cos(3 * a + 1.1) * -0.15 + (w6Hash(i, r + 4) - 0.5) * 0.3, b = 0.2 + r / 800 * 0.36 + w6Hash(i, r + 5) * 0.1, side = w6Hash(i, r + 6) > 0.4;
      trBox(S, x, 0, z, w, h, d, t, pl[Math.floor(w6Hash(i, r + 7) * 5)]); P.mark(0, b); if (side) trRoof(S, x, h, z, w + 1, d * 0.72, d + 1.4, t, rf[Math.floor(w6Hash(i, r + 8) * 4)]); else trRoof(S, x, h, z, d + 1, w * 0.62, w + 1.4, t + Math.PI / 2, rf[Math.floor(w6Hash(i, r + 8) * 4)]); P.mark(1, b);
    }
  }
  // the market square: the town hall, the fountain, the clock tower
  trBox(S, 0, 0, 14, 44, 18, 17, 0, pl[0]); P.mark(0, 0.3); trRoof(S, 0, 18, 14, 45, 15, 18.5, 0, rf[0]); P.mark(1, 0.3); trBox(S, 0, 0, 24, 9, 34, 9, 0, stone); P.mark(2, 0.34); trCone(S, 0, 24, 8, 34, 54, slate, 0, 4); P.mark(1, 0.34); trCyl(T, S, 0, 62, 6, 0, 1.4, stone, 0, 18); trCyl(T, S, 0, 62, 1, 1.4, 6, stone, 0, 8); P.mark(2, 0.3);
  const D = trDsMat(T); return { obj: trDsMesh(T, P, D), top: 60, tick: trGrow(D) };
}
function trTorre(T){
  const S = w6Acc(), P = trPart(S), st = [0.46, 0.5, 0.44], dk = [0.3, 0.35, 0.31], sl = [0.15, 0.27, 0.22], gold = [1.0, 0.78, 0.36], H = 430, B = 0.62, up = (k, h = H) => P.mark(k, B, h);
  // the rock it stands on
  for (let i = 0; i < 5; i++) w6Prism(T, S, (() => { const o = new Float32Array(44), r = 196 - i * 17; for (let k = 0; k < 22; k++){ const a = k / 22 * Math.PI * 2, q = r * (1 + 0.1 * (w6Hash(k, i) - 0.5)); o[2 * k] = Math.cos(a) * q; o[2 * k + 1] = Math.sin(a) * q; } return o; })(), i * 8, i * 8 + 8, [0.42 + i * 0.02, 0.43 + i * 0.02, 0.36], 0); P.mark(2, 0.46);
  // the castle: the ring of walls, eight towers
  for (let i = 0; i < 8; i++){ const a = (i + 0.5) / 8 * Math.PI * 2, b = (i + 1.5) / 8 * Math.PI * 2, r = 104, p = [Math.cos(a) * r, Math.sin(a) * r], q = [Math.cos(b) * r, Math.sin(b) * r]; trBox(S, (p[0] + q[0]) / 2, 40, (p[1] + q[1]) / 2, Math.hypot(q[0] - p[0], q[1] - p[1]), 22, 7, Math.atan2(q[1] - p[1], q[0] - p[0]), dk); P.mark(2, 0.54); trCyl(T, S, p[0], p[1], 9.5, 40, 84, st, 0, 12); P.mark(2, 0.56); trCone(S, p[0], p[1], 11.5, 84, 116, sl, 0, 12); P.mark(1, 0.56); }
  // the long stairs down to the city, a torch on every step
  for (let i = 0; i < 22; i++){ trBox(S, 0, 0, 118 + i * 5.4, 26, 40 - i * 1.8, 5.6, 0, st); P.mark(2, 0.5); if (i % 2 === 0) for (const x of [-15, 15]){ trBox(S, x, 0, 118 + i * 5.4, 2, 46 - i * 1.8, 2, 0, dk); P.mark(2, 0.5); trCone(S, x, 118 + i * 5.4, 1.1, 46 - i * 1.8, 50 - i * 1.8, [1.0, 0.66, 0.24], 1, 6); P.mark(4, 0.54); } }
  // the keep and its great window, then the tower
  trBox(S, 0, 40, 0, 66, 84, 58, 0, st); trBox(S, 0, 40, 34, 34, 70, 14, 0, dk); up(2); trRoof(S, 0, 110, 34, 36, 16, 16, 0, sl); up(1);
  for (const x of [-33, 33]) for (const z of [-29, 29]){ trBox(S, x, 40, z, 13, 116, 13, 0, st); up(2); trCone(S, x, z, 10.5, 156, 204, sl, 0, 4); up(1); } for (const x of [-21, 21]) for (let k = 0; k < 4; k++){ trBox(S, x, 44 + k * 18, 41.4, 3, 15, 0.6, 0, gold); up(3); }
  trBox(S, 0, 48, 41.6, 19, 52, 1, 0, gold); up(3); trBox(S, 0, 46, 41, 22, 2, 2, 0, dk); up(2); for (const s of [-1, 1]) for (let k = 0; k < 4; k++){ trBox(S, s * 33.4, 56, -18 + k * 12, 0.8, 46, 6, 0, gold); up(3); }
  const seg = [[40, 124, 190], [34, 190, 262], [28, 262, 306]]; for (const [w, a, b] of seg){ trBox(S, 0, a, 0, w, b - a, w, 0, st); trBox(S, 0, b - 2.4, 0, w + 4, 3, w + 4, 0, dk); for (const x of [-1, 1]) for (const z of [-1, 1]){ trBox(S, x * w / 2, a, z * w / 2, 5, b - a + 10, 5, 0, dk); } up(2); for (let q = 0; q < 4; q++){ const an = q * Math.PI / 2, c = Math.cos(an), s = Math.sin(an); trBox(S, -s * (w / 2 + 0.4), a + 8, c * (w / 2 + 0.4), w * 0.34, b - a - 18, 0.8, an, gold); } up(3); for (const x of [-1, 1]) for (const z of [-1, 1]) trCone(S, x * w / 2, z * w / 2, 4.2, b + 8, b + 28, sl, 0, 4); up(1); }
  // the hall of the trophies, all glass, with the cases lit inside
  for (let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); trBox(S, c * 15.4, 310, s * 15.4, 1.5, 25, 1.5, a, dk); } trCyl(T, S, 0, 0, 18.4, 305, 310, dk, 0, 24); trCyl(T, S, 0, 0, 17.6, 335, 339, dk, 0, 24); up(2);
  for (let i = 0; i < 9; i++){ const a = i / 9 * Math.PI * 2; trBox(S, Math.cos(a) * 10.5, 311, Math.sin(a) * 10.5, 3, 13, 3, a, i % 3 ? [0.62, 1.0, 0.72] : [1.0, 0.86, 0.5], 1); } up(4);
  trCone(S, 0, 0, 18.6, 339, 424, sl, 0, 12); up(1); trCyl(T, S, 0, 0, 0.8, 420, 448, dk, 0, 6); up(2); trCone(S, 0, 0, 2.2, 424, 431, [0.5, 1.0, 0.6], 1, 6); up(4);
  const D = trDsMat(T); return { obj: trDsMesh(T, P, D), top: 446, tick: trGrow(D) };
}
// the monorail over Seventh Avenue, from Penn Station to the park, and the cars in the air
const TR_MOV = (T, geo, vs, n) => { const u = { uT: M6.u.uT, uFogC: M6.u.uFogC, uFogK: M6.u.uFogK, uSun: M6.u.uSun }, m = new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: `attribute vec3 aCol; attribute float aE; attribute vec4 aO; uniform float uT; varying vec3 vC; varying float vE; varying vec3 vL; varying float vD; ${vs} void main(){ vC = aCol; vE = aE; vec3 p = mv(position, aO); vL = p; vec4 q = modelViewMatrix * vec4(p, 1.0); vD = length(q.xyz) * 6371000.0; gl_Position = projectionMatrix * q; }`,
  fragmentShader: `uniform vec3 uFogC; uniform float uFogK; uniform vec3 uSun; varying vec3 vC; varying float vE; varying vec3 vL; varying float vD; void main(){ vec3 n = normalize(cross(dFdx(vL), dFdy(vL))); if (n.y < -0.2) n = -n; vec3 c = vC * mix(vec3(0.78, 0.82, 0.8) * (0.68 + 0.26 * n.y) + vec3(1.0, 0.86, 0.62) * max(dot(n, normalize(uSun)), 0.0) * 0.6, vec3(1.25), vE); gl_FragColor = vec4(mix(c, uFogC, (1.0 - exp(-uFogK * vD * vD)) * (1.0 - vE * 0.5)), 1.0); }` });
  G6.mats.push(m); geo.setAttribute('aO', new T.InstancedBufferAttribute(n, 4)); const M = new T.Mesh(geo, m); M.frustumCulled = false; M.renderOrder = 10; return M; };
const trInst = (T, S, n) => { const a = trMesh(T, S, null).geometry, g = new T.InstancedBufferGeometry(); for (const k of ['position', 'aCol', 'aE']) g.setAttribute(k, a.getAttribute(k)); g.setIndex(a.index); g.instanceCount = n; return g; };
function trMono(T, S){
  const A = g6Axes(40.75701, -73.985972), m = (la, lo) => { const v = g6V(la, lo).map((x, i) => x - A.U[i]), d = w => (v[0] * w[0] + v[1] * w[1] + v[2] * w[2]) * M6_RM; return [d(A.E), -d(A.N)]; }, p = m(40.7503, -73.9910), q = m(40.7651, -73.9799), L = Math.hypot(q[0] - p[0], q[1] - p[1]), a = Math.atan2(q[1] - p[1], q[0] - p[0]), c = Math.cos(a), s = Math.sin(a), cream = [0.95, 0.9, 0.78], teal = [0.36, 0.66, 0.66], g = new T.Group();
  for (let u = 0; u <= L; u += 46) trBox(S, p[0] + c * u, 0, p[1] + s * u, 1.6, 13.4, 2.2, a, cream); for (const o of [-4, 4]) trBox(S, (p[0] + q[0]) / 2 - s * o, 13.4, (p[1] + q[1]) / 2 + c * o, L, 1.5, 1.3, a, cream); for (let u = 0; u <= L; u += 46) trBox(S, p[0] + c * u, 12.6, p[1] + s * u, 1.4, 1, 10, a, teal);
  const t0 = trMesh(T, S, M6.fmat); t0.renderOrder = 10; g.add(t0);
  const C = w6Acc(); for (let i = 0; i < 4; i++){ const x = (i - 1.5) * 15.4; w6Ell(C, [x, 2.6, 0], [8, 2.4, 2], i === 0 || i === 3 ? [0.88, 0.4, 0.3] : cream, 0, 0, 14, 8); trBox(C, x, 2.4, 0, 12, 1, 4.06, 0, [0.35, 0.6, 0.66], 0.25); } trBox(C, 31, 2, 0, 0.6, 0.8, 1.6, 0, [1, 0.95, 0.75], 1); trBox(C, -31, 2, 0, 0.6, 0.6, 1.6, 0, [1, 0.3, 0.2], 1);
  const O = [[0, 4, 1, 0], [0.5, 4, 1, 0], [0.25, -4, -1, 0], [0.75, -4, -1, 0]], G = trInst(T, C, O.length), M = TR_MOV(T, G, `vec3 mv(vec3 q, vec4 o){ float L = ${L.toFixed(1)}, u = fract(o.x + uT * 0.0135) * L, d = o.z; if (d < 0.0) u = L - u; float x = u + q.x * d, z = o.y + q.z * d, c = ${c.toFixed(6)}, s = ${s.toFixed(6)}; float e = step(0.0, x) * step(x, L); return vec3(${p[0].toFixed(2)} + x * c - z * s, mix(-400.0, 14.9 + q.y, e), ${p[1].toFixed(2)} + x * s + z * c); }`, new Float32Array(O.flat()));
  g.add(M);
  // the cars: big loops over the avenues, each at its own height
  const K = w6Acc(); w6Ell(K, [0, 0, 0], [3.1, 0.8, 1.35], [1, 1, 1], 0, 0, 10, 6); w6Ell(K, [-0.2, 0.75, 0], [1.3, 0.75, 1], [0.6, 0.85, 0.9], 0.2, 0, 10, 6); trBox(K, 3, -0.2, 0, 0.3, 0.3, 1.6, 0, [1, 0.95, 0.7], 1); trBox(K, -3, -0.2, 0, 0.3, 0.3, 1.6, 0, [1, 0.28, 0.18], 1);
  const n = COARSE ? 60 : 90, Q = new Float32Array(n * 4); for (let i = 0; i < n; i++){ Q[4 * i] = w6Hash(i, 1); Q[4 * i + 1] = i % 3; Q[4 * i + 2] = 70 + 26 * (i % 3) + 150 * Math.pow(w6Hash(i, 2), 2); Q[4 * i + 3] = i % 2 ? 1 : -1; }
  g.add(TR_MOV(T, trInst(T, K, n), `vec3 mv(vec3 q, vec4 o){ float W = 330.0 + o.y * 260.0, H = 900.0 + o.y * 330.0, r = 70.0, P = 4.0 * (W + H) - 8.0 * r + 6.28318 * r, u = fract(o.x + uT * 0.0034 * (1.0 + o.y * 0.12)) * P, a = 0.0; vec2 c, d; float l1 = 2.0 * (H - r), l2 = 2.0 * (W - r), q4 = 1.5708 * r;
      for (int i = 0; i < 4; i++){ float L = i == 0 || i == 2 ? l1 : l2; if (u < L){ d = vec2(1.0, 0.0); c = vec2(u - L * 0.5, (i == 0 || i == 2 ? W : H)); break; } u -= L; if (u < q4){ float b = u / r; d = vec2(cos(b), -sin(b)); c = vec2(L * 0.5 + sin(b) * r, (i == 0 || i == 2 ? W : H) - r + cos(b) * r); break; } u -= q4; a += 1.5708; }
      vec3 k = vec3(q.x * d.x + q.z * d.y * -1.0, q.y, q.x * d.y + q.z * d.x); vec2 w = c + k.xz; float ca = cos(a), sa = -sin(a); w = vec2(w.x * ca - w.y * sa, w.x * sa + w.y * ca); if (o.w < 0.0) w.y = -w.y; float A = ${(a).toFixed(6)}; return vec3(w.x * cos(A) - w.y * sin(A), o.z + k.y + sin(uT * 0.7 + o.x * 40.0) * 2.0, w.x * sin(A) + w.y * cos(A)); }`, Q));
  return { obj: g, top: 24, tick: (o, km) => { if (km < 9 && !reduced()) G6.dirty = Math.max(G6.dirty, 1); } };
}
Object.assign(M6_FP, { baxter: trBaxter }); Object.assign(M6_FPV, { baxter: { alt: 1.1, v3: [0.95, 1.1, -0.35] } });
Object.assign(M6_FREE, { rampa: { make: trRampa, km: 60, clear: 60, alt: 0.5, v3: [0.32, 1.1] }, stadio: { make: trStadio, km: 60, clear: 125, alt: 0.7, v3: [0.42, 1.02] }, monorotaia: { make: trMono, km: 40, alt: 0.7, v3: [0.17, 1.2, 0.515, [40.7572, -73.98585]] }, scuola: { make: trScuole(false), km: 60, clear: 170, alt: 0.55, v3: [0.34, 1.12, 0] }, scuola2: { make: trScuole(true), km: 60, clear: 170, alt: 0.55, v3: [0.34, 1.12, 0] }, diga: { make: trDiga, km: 80, clear: 260, alt: 1, v3: [0.62, 1.1, 0] },
  doomstadt: { make: trDoomstadt, km: 400, clear: 1000, alt: 3.4, v3: [1.5, 1.18, 0] }, torre: { make: trTorre, km: 400, alt: 1.5, v3: [0.85, 1.22, 0] } });

/* ================= 4. what moves over the other Earths: the quarters that go dark, the machines in the sky ================= */
const TR = { off: 0, pat: null, chip: new Set() };
G6_BUILT.push((T, mat, add) => {
  TR.off = 0; TR.pat = null; if (w6U().uc !== '10005') return;
  // flying machines of no film: a dark wedge, three lights, a searchlight that combs the ground
  const S = w6Acc(), dk = [0.09, 0.09, 0.12], vi = [0.95, 0.4, 0.95], b = S.n, V = [[0, 0, 34], [-46, 2, -20], [46, 2, -20], [0, 12, -12], [0, -9, -6], [0, 2, -30]]; for (const v of V){ S.p.push(...v); S.c.push(...dk); S.e.push(0); } for (const f of [[0, 3, 1], [0, 2, 3], [0, 1, 4], [0, 4, 2], [1, 3, 5], [3, 2, 5], [1, 5, 4], [4, 5, 2]]) S.i.push(b + f[0], b + f[1], b + f[2]); S.n += 6;
  for (const x of [-9, 0, 9]) trBox(S, x, -3, 14 - Math.abs(x) * 0.5, 2.4, 2.4, 2.4, 0.7, vi, 1);
  const g = new T.Group(), N = 9, hulls = [], cones = [], mh = new T.MeshBasicMaterial({ color: 0x14141c }); G6.mats.push(mh);
  const cg = new T.CylinderGeometry(3, 70, 1, 28, 1, true); cg.translate(0, -0.5, 0); const cm = mat({ uniforms: { uA: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float vY; varying vec2 vU; void main(){ vY = -position.y; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uA; varying float vY; void main(){ gl_FragColor = vec4(vec3(0.9, 0.62, 1.0) * uA * (0.5 * pow(1.0 - vY, 1.5) + 0.08), 1.0); }' });
  const hm = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'attribute vec3 aCol; attribute float aE; varying vec3 vC; void main(){ vC = aCol * (0.6 + aE); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); }' }); G6.mats.push(hm);
  const hg = trMesh(T, S, hm).geometry; for (let i = 0; i < N; i++){ const h = new T.Mesh(hg, hm), c = new T.Mesh(cg, cm); h.frustumCulled = c.frustumCulled = false; h.renderOrder = 12; c.renderOrder = 13; g.add(h, c); hulls.push(h); cones.push(c); }
  g.matrixAutoUpdate = false; g.visible = false; G6.scene.add(g); G6.objs.push(Object.assign(g, { geometry: { dispose(){ hg.dispose(); cg.dispose(); } } })); TR.pat = { g, hulls, cones, cm, at: null, a: 0 };
});
G6_PRE.push((now, dt, hk) => {
  const U = w6U(), x = U.uc === '10005' ? DD.x : 0; if (!M6.u) return;
  if (x > 0.5 && G6.alt < 4000) TR.off = Math.min(1, TR.off + dt / 46); else TR.off = Math.max(0, TR.off - dt / 1.6);
  const o = x * (0.1 + 0.82 * TR.off) + (x < 0.5 ? TR.off * 0.9 * (1 - x) : 0); if (Math.abs(o - M6.u.uOff.value) > 1e-5){ M6.u.uOff.value = o; G6.dirty = Math.max(G6.dirty, 1); }
  const P = TR.pat; if (P){ const a = x * (1 - smooth(5, 16, G6.alt)); P.g.visible = a > 0.01; if (P.g.visible){
    const s = 0.045, la = Math.round(G6.lat / s) * s, lo = Math.round(G6.lon / s) * s, key = la.toFixed(3) + '/' + lo.toFixed(3); if (P.at !== key){ P.at = key; P.g.matrix.copy(m6Frame(W6.T, la, lo)); P.g.matrixWorldNeedsUpdate = true; }
    const t = reduced() ? 0 : now / 1000; P.cm.uniforms.uA.value = a; P.hulls.forEach((h, i) => { const r = 380 + 520 * (i % 3) + 160 * w6Hash(i, 1), w = (i % 2 ? 1 : -1) * (0.03 + 0.02 * w6Hash(i, 2)), an = i * 2.1 + t * w, X = Math.cos(an) * r, Z = Math.sin(an) * r, Y = 230 + 90 * w6Hash(i, 3) + 10 * Math.sin(t * 0.6 + i); h.position.set(X, Y, Z); h.rotation.set(0, -an + (w > 0 ? 0 : Math.PI), 0.08 * Math.sin(t * 0.5 + i)); const c = P.cones[i]; c.position.set(X, Y - 4, Z); c.scale.set(1, Y * 1.25, 1); c.rotation.set(0.42 * Math.sin(t * 0.5 + i * 1.3), 0, 0.42 * Math.cos(t * 0.37 + i)); }); G6.dirty = Math.max(G6.dirty, 1); } }
  // one hint per visit, where there is something to do with the fingers
  const tip = (k, t) => { if (!TR.chip.has(k) && !G6.fly){ TR.chip.add(k); w6Chip(t, 5200); } };
  if (U.uc === '616' && TR.talo == null && C6.data){ const q = c6Place('talokan'); TR.talo = q && q.lat != null ? [q.lat, q.lon] : false; }
  if (U.uc === '616' && TR.talo && G6.alt < 40 && g6Km([G6.lat, G6.lon], TR.talo) < Math.max(14, G6.alt)){ tip('mare', COARSE ? 'Continua ad allargare con due dita: il mare si apre' : 'Avvicinati ancora: il mare si apre'); if (G6.alt < 0.8 && !DP && !TR.mare && (G6.ptrs.size > 1 || !COARSE)){ TR.mare = true; ddPlay('mare', { open: true }); } } if (G6.alt > 1.2) TR.mare = false;
  if (DD.x > 0.5 && (U.uc === '616' || U.uc === '828') && G6.alt > 3000 && now - W6.t0 > 9000) tip('cade', `Tocca ${U.uc === '616' ? 'l\'altra Terra' : 'la Terra-616'} per caderci dentro`);
});

/* ================= 5. from one Earth to another ================= */
document.head.insertAdjacentHTML('beforeend', `<style>
.w6-t{cursor:pointer;-webkit-tap-highlight-color:transparent;padding:7px 12px 6px;border-radius:12px;background:rgba(14,16,23,.74)}.w6-t small::after{content:"";display:inline-block;width:5px;height:5px;margin:0 0 2px 6px;border-right:1.6px solid;border-bottom:1.6px solid;transform:rotate(45deg)}
.w6-menu{position:absolute;left:10px;top:calc(max(10px,env(safe-area-inset-top)) + 50px);z-index:8;width:min(310px,calc(100% - 84px));padding:6px;border-radius:14px;background:rgba(18,20,27,.96);border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 44px -12px #000;display:flex;flex-direction:column;gap:2px}
.w6-menu[hidden]{display:none}.w6-menu button{display:flex;align-items:center;gap:11px;min-height:50px;padding:7px 10px;border:0;border-radius:10px;background:none;color:var(--ink);text-align:left;font:inherit}.w6-menu button.on{background:rgba(255,255,255,.09)}.w6-menu i{flex:none;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 34% 30%,#fff8,transparent 46%),var(--c)}.w6-menu b{display:block;font:700 14px/1.2 var(--font-ui)}.w6-menu small{display:block;font:500 11.5px/1.25 var(--font-ui);color:var(--ink-2);margin-top:1px}
.w6-tw{margin:10px 0 2px}.w6-tw small{display:block;font:600 11.5px/1.2 var(--font-ui);color:var(--ink-2);margin-bottom:6px}.w6-tw button{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;margin-top:5px;padding:6px 12px 6px 7px;border-radius:11px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:var(--ink);font:600 13.5px/1.2 var(--font-ui);text-align:left}.w6-tw i{flex:none;font:800 12px/1 var(--font-ui);font-style:normal;padding:8px 9px;border-radius:8px;background:rgb(var(--fl) / .22);color:var(--ink)}
.w6-swap{position:absolute;inset:0;width:100%;height:100%;z-index:9;touch-action:none}
#w6[data-u="828"] .g6-l{color:#4b3320;text-shadow:0 0 3px #f6ead0,0 0 6px #f6ead0,0 1px 8px #f6ead0}#w6[data-u="828"] .g6-l.c{color:#7a3b2c}#w6[data-u="828"] .g6-l.w{color:#1f6663}#w6[data-u="828"] .g6-l.k{font-family:Georgia,"Times New Roman",serif;color:#33210f}
</style>`);
const trCount = u => { const s = new Set(); if (C6.data) for (const T of C6.data.titoli) for (const r of c6Rows(T[0])) if (r.s !== -1 && c6Uni(r.p.zona) === u) s.add(r.k); return s.size; };
function trMenu(on){ const el = W6.el, m = $('.w6-menu', el); if (!on){ m.hidden = true; return; } m.innerHTML = Object.keys(W6_WORLDS).sort((a, b) => a.length - b.length || a - b).map(u => { const U = W6_WORLDS[u], n = trCount(u); return `<button type="button" data-u="${u}" class="${u === W6.uni ? 'on' : ''}" style="--c:${U.col || '#4f8fd6'}"><i></i><span><b>${esc(U.nome)}</b><small>${esc(U.sub || 'quella dei film')} · ${n} luoghi</small></span></button>`; }).join(''); m.hidden = false; }
{ const w6Dom1 = w6Dom; w6Dom = function(){ const el = w6Dom1(); if ($('.w6-menu', el)) return el;
  el.insertAdjacentHTML('beforeend', '<div class="w6-menu" role="menu" aria-label="Scegli la Terra" hidden></div>'); const t = $('.w6-t', el); t.setAttribute('role', 'button'); t.tabIndex = 0; t.setAttribute('aria-label', 'Cambia Terra'); t.style.pointerEvents = 'auto';
  t.addEventListener('click', () => trMenu($('.w6-menu', el).hidden)); t.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); trMenu($('.w6-menu', el).hidden); } });
  $('.w6-menu', el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; trMenu(false); if (b.dataset.u !== W6.uni) w6To(b.dataset.u, {}); });
  // a tap on the other Earth in the sky
  let d = null; el.addEventListener('pointerdown', e => { if (!e.target.closest('.w6-t,.w6-menu')) trMenu(false); d = e.target === W6.cv && G6.ptrs.size === 0 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; }, true);
  el.addEventListener('pointerup', e => { if (!d || e.target !== W6.cv || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 9 || performance.now() - d.t > 400) return; const r = el.getBoundingClientRect(), h = trSkyHit(e.clientX - r.left, e.clientY - r.top); if (h) setTimeout(() => { if (W6.on && G6.ptrs.size === 0) w6To(W6.uni === '616' ? '828' : '616', { fall: h }); }, 60); }, true); return el; }; }
function trSkyHit(x, y){ const S = IW.S; if (!S || !S.m.visible || !G6.cam || DD.x < 0.5) return null; const el = W6.el, w = el.clientWidth, h = el.clientHeight, v = S.m.position.clone(), q = v.clone().project(G6.cam), X = (q.x + 1) / 2 * w, Y = (1 - q.y) / 2 * h, ds = v.distanceTo(G6.cam.position), R = S.m.scale.x / ds / Math.tan(G6.cam.fov * G6_D2R / 2) * h / 2; const H = g6Hit({ x, y }); if (H || Math.hypot(x - X, y - Y) > R) return null; return { x: X, y: Y, r: R }; }
const trTiles = () => G6.alt > 2600 || (M6.sel && M6.sel.length && M6.sel.every(L => { const t = M6.tex.get(L.b.key); return t && t.st === 2; }));
// the same spot on another Earth: what you were looking at stays as a picture, the other world is made underneath and shows through
async function w6To(u, opt){
  if (W6.busy || !W6.on || u === W6.uni || !w6Has(u)) return; opt = opt || {};
  const el = W6.el, w = el.clientWidth, h = el.clientHeight, d = Math.min(devicePixelRatio || 1, 2), im = ddMk(w * d, h * d), cv = ddMk(w * d, h * d), c = cv.getContext('2d'), col = W6_WORLDS[u].col || '#7db6ff', F = opt.fall;
  W6.R.render(G6.scene, G6.cam); im.getContext('2d').drawImage(W6.cv, 0, 0, im.width, im.height); cv.className = 'w6-swap'; el.append(cv); BB('altra-terra', u);
  for (const e of ['pointerdown', 'pointermove', 'pointerup', 'wheel']) cv.addEventListener(e, q => q.stopPropagation(), { passive: true });
  let st = 0, t0 = performance.now(), r0 = t0, dead = false, done; const end = new Promise(r => { done = r; }), P = F || { x: w / 2, y: h * 0.42 }, far = Math.hypot(w, h);
  const draw = now => { if (dead) return; const t = (now - t0) / 1000, k = st ? Math.min(1, (now - r0) / (reduced() ? 260 : 950)) : 0, e = k * k * (3 - 2 * k); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height);
    const z = F && !reduced() ? Math.exp(Math.min(1.7, t * t * 1.5)) : 1; c.setTransform(d * z, 0, 0, d * z, P.x * d * (1 - z), P.y * d * (1 - z)); c.drawImage(im, 0, 0, w, h); c.setTransform(d, 0, 0, d, 0, 0);
    if (F){ c.globalAlpha = Math.min(1, Math.max(0, t - 0.35) * 1.6); c.fillStyle = '#fff3e4'; c.fillRect(0, 0, w, h); c.globalAlpha = 1; if (k){ cv.style.opacity = 1 - e; } }
    else { const R = st ? far * e * 1.05 : 26 + 5 * Math.sin(t * 7); if (st){ c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(P.x, P.y, R, 0, 6.2832); c.fill(); c.globalCompositeOperation = 'source-over'; } c.globalCompositeOperation = 'lighter'; for (const [lw, a] of [[16, 0.2], [6, 0.5], [2, 1]]){ c.globalAlpha = a * (st ? 1 - e * 0.6 : Math.min(1, t * 4)); c.strokeStyle = lw === 2 ? '#fff' : col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 72; i++){ const q = i / 72 * 6.2832, j = R + Math.sin(q * 9 + t * 11) * 2 + Math.sin(q * 17 - t * 15) * 1.4; i ? c.lineTo(P.x + Math.cos(q) * j, P.y + Math.sin(q) * j) : c.moveTo(P.x + Math.cos(q) * j, P.y + Math.sin(q) * j); } c.stroke(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    if (st && k >= 1){ dead = true; done(); return; } requestAnimationFrame(draw); };
  requestAnimationFrame(draw); await new Promise(r => setTimeout(r, F ? 900 : 120));
  W6.busy = true; W6.on = false; if (W6.raf) cancelAnimationFrame(W6.raf); W6.raf = 0; G6.ptrs.clear(); G6.g = G6.fly = G6.rot = null; g6SheetHome(true);
  try {
    w6Release(); W6.uni = u; w6Name(); if (F || opt.home) G6.seen = false; W6.nb.cur = null; w6Renderer(); m6Start(); W6.on = true; W6.lastF = 0; W6.busy = false; await g6Show(opt.k ? { k: opt.k, stay: opt.stay } : null); if (!W6.on) throw new Error('chiuso');
    if (!W6.raf) W6.raf = requestAnimationFrame(w6Loop); const t1 = performance.now(); await new Promise(r => setTimeout(r, 160)); while (W6.on && !trTiles() && performance.now() - t1 < (opt.k && !opt.stay ? 600 : 3200)) await new Promise(r => setTimeout(r, 80));
  } catch (e){ console.error(e); W6.busy = false; if (W6.on) w6Close(); }
  st = 1; r0 = performance.now(); setTimeout(() => { dead = true; done(); }, 2500); await end; cv.remove(); const U = w6U(); if (W6.on) w6Chip(`${U.nome}${U.sub ? ' · ' + U.sub : ''}`, 2600);
}
window.w6To = w6To;
// with the lever, the sky of this Earth changes at once
HOOK.leva.push(() => { G6.dirty = 4; });

/* ================= 6. Talokan: the sea opens under your fingers (the room chosen in «Migliorie a tema Doomsday») ================= */
DG_FS.mare = DG_PLANET + `uniform float X,Bm;
float w(float z){return X*(1.25+.25*sin(z*.6+1.))+(X>.01?(ns(vec2(z*1.4,T*.35))-.5)*.22*S(0.,.3,X):0.);}
vec3 cielo(vec3 d){float y=d.y;vec3 c=mix(vec3(.95,.33,.16),vec3(.16,.02,.03),S(-.02,.5,y));float n=fb(d.xy/(y+.35)*1.3+T*.015);c=mix(c,vec3(.04,.01,.015),S(.42,.8,n)*.75);return c;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);vec3 o=vec3(0.,.62,-3.2),d=normalize(vec3(p.x,p.y*1.-.12,1.25));vec3 c=cielo(d);
 if(d.y>-.02){vec4 a=planet(vec2(d.x,d.y)/d.z,vec3(.16,.95,.42),1.+T*.01,.2,1.,normalize(vec3(-.5,-.75,.35)),vec2(0,-1),.55);c=mix(c,a.rgb*.9+c*.12,a.a)+a.rgb*(1.-a.a)*.6;}
 float far=60.,ht=far;vec3 ps;
 if(d.y<0.){float t0=-o.y/d.y;vec3 h=o+d*t0;bool inn=abs(h.x)<w(h.z);
  if(!inn){vec2 q=h.xz*1.6;float a=fb(q+vec2(T*.12,T*.2)),b=fb(q+vec2(.06,0)+vec2(T*.12,T*.2)),e=fb(q+vec2(0,.06)+vec2(T*.12,T*.2));vec3 n=normalize(vec3((a-b)*3.,1.,(a-e)*3.));vec3 rf=reflect(d,n);rf.y=abs(rf.y);float fr=.06+.94*pow(1.-max(0.,dot(-d,n)),4.);c=mix(vec3(.01,.09,.12),cielo(rf),fr);float ed=abs(h.x)-w(h.z);c+=vec3(.7,.95,1.)*S(.22,.0,ed)*S(.3,.7,fb(h.xz*7.+T*.6)+S(.1,0.,ed)*.4)*S(.02,.1,X);ht=t0;}
  else{float tf=(-2.2-o.y)/d.y,sg=sign(d.x),tw=1e5;float W=w(h.z);if(abs(d.x)>1e-4)for(int i=0;i<4;i++){tw=(sg*W-o.x)/d.x;W=w(o.z+d.z*tw);}
   if(tw<tf){vec3 q=o+d*tw;float y=(q.y+2.2)/2.2;vec2 u=vec2(q.z*1.7,q.y*2.6+T*1.1);float a=fb(u*vec2(1.6,.5)),b=fb(vec2(q.z*.7,q.y*.9)+a);c=mix(vec3(.005,.07,.1),vec3(.04,.42,.5),y*y*.8+a*.35);c+=vec3(.25,.85,.95)*pow(b,3.)*1.1*y+vec3(.8,.95,1.)*(S(.86,1.,y+a*.12)*.8+S(.16,.0,y-a*.12)*.6);c+=vec3(.9,.25,.12)*S(.6,1.,y)*.12;ht=tw;}
   else{vec3 q=o+d*tf;float a=fb(q.xz*2.2),r=sin(q.x*9.+a*6.+q.z*3.)*.5+.5;c=mix(vec3(.23,.15,.09),vec3(.5,.36,.22),a*.8+r*.2);c=mix(c,vec3(.6,.25,.16),S(.5,.75,fb(q.xz*1.1+3.))*.3);float W2=w(q.z)-abs(q.x);c=mix(c,vec3(.75,.9,.92),S(.35,.0,W2)*S(.35,.6,fb(q.xz*6.+T*.5)+S(.2,0.,W2)*.3));ht=tf;}
   c=mix(c,c*1.25+vec3(.06,.3,.36)*Bm,S(4.,.5,length((o+d*ht).xz-vec2(0.,2.4)))*Bm);
   for(int i=0;i<13;i++){float f=float(i);vec3 ce,b,n;if(i<4){ce=vec3(-.78,-2.2+.14+f*.22,4.6);b=vec3(.52-f*.12,.12,.52-f*.12);}else if(i<8){float g=f-4.;ce=vec3(.82,-2.2+.11+g*.18,3.6);b=vec3(.4-g*.095,.1,.4-g*.095);}else if(i<11){float g=f-8.;ce=vec3(0.,-2.2+.2+g*.5,2.4);b=vec3(.3-g*.07,.28,.3-g*.07);}else if(i<12){ce=vec3(0.,-.66,2.4);b=vec3(.11,.3,.11);}else{ce=vec3(0.,-.42,2.4);b=vec3(.2,.05,.2);}
    vec3 iv=1./d;vec3 qq=iv*(o-ce),kk=abs(iv)*b,aa=-qq-kk,dd=-qq+kk;float tn=max(max(aa.x,aa.y),aa.z),tz=min(min(dd.x,dd.y),dd.z);if(tn<tz&&tn>0.&&tn<ht){n=-sign(d)*step(aa.yzx,aa.xyz)*step(aa.zxy,aa.xyz);vec3 q=o+d*tn;float li=.35+.65*max(0.,dot(n,normalize(vec3(-.4,.8,-.5))));float a=fb(q.xy*5.+q.z*4.);vec3 m=i<8?mix(vec3(.3,.26,.18),vec3(.22,.36,.26),a):vec3(.09,.11,.12)+a*.06;c=m*li*1.5;if(i>=8){float g=S(.46,.5,abs(fract(q.y*5.)-.5));c+=vec3(.2,1.,1.)*g*(.12+Bm);}ht=tn;}}
   c=mix(c,vec3(.45,.16,.1),S(5.,22.,ht)*.8);}
  c=mix(c,vec3(.75,.25,.14),S(8.,40.,ht)*.85);}
 if(Bm>.01){float x=abs(d.x/d.z-(0.-o.x)/(2.4-o.z)),yb=(-.35-o.y)/(2.4-o.z);if(d.y/d.z>yb)c+=(vec3(.35,1.,1.)*(.0045/(x+.004))+vec3(1)*S(.012,.0,x)*1.2+vec3(.1,.5,.6)*.04/(x+.08))*Bm*(.85+.15*sin(T*40.));}
 gl_FragColor=vec4(1.-exp(-c*1.45),1);}`;
DD_ROOMS.mare = { t: 'Talokan', h: COARSE ? 'Appoggia due dita sul mare e allarga' : 'Tieni premuto sul mare e trascina di lato',
  async init(S){ await S.gl.terra(); S.x = 0; S.bm = 0; S.g = S.arg.open ? 0.35 : 0; S.wait = S.arg.open ? 0 : -1; const b = ddBtn('Tieni premuto: il mare si apre', () => {}); b.addEventListener('pointerdown', e => { e.preventDefault(); S.key = true; S.g = 1; }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => { S.key = false; S.g = 0; }); b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); S.g = S.g ? 0 : 1; } }); S.ct.append(b); },
  frame(S, t, dt){
    if (S.wait >= 0 && !S.pts.size){ S.wait += dt; const q = [...G6.ptrs.values()]; if (q.length > 1){ const l = Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y) / S.w; if (S.l0 == null) S.l0 = l - 0.2; S.g = clamp((l - S.l0) * 1.5, 0.25, 1); } else if (S.wait > 1.4){ S.g = 0; S.wait = -1; } }
    S.x += (S.g - S.x) * Math.min(1, dt * (S.pts.size ? 5 : 1.5)); S.bm = clamp(S.bm + (S.x > 0.72 ? dt * 0.8 : -dt * 3), 0, 1); S.gl.draw('mare', { T: t, X: S.x < 0.012 ? 0 : S.x * 0.95, Bm: S.bm * S.bm, D: 'D', N: 'N' });
    if (S.bm > 0.9 && !S.done){ S.done = 1; S.hint('Il cannone della Terra-616, sul fondo di Talokan. Lascia, e il mare si richiude'); if (navigator.vibrate) navigator.vibrate(40); } },
  down(S, p){ S.sx = p.x; S.l1 = null; S.wait = -1; }, move(S, p){ const P = [...S.pts.values()]; if (P.length > 1){ const l = Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) / S.w; if (S.l1 == null) S.l1 = Math.max(0, l - S.x * 0.75); S.g = clamp((l - S.l1) * 1.35, 0, 1); } else S.g = clamp(Math.abs(p.x - S.sx) / S.w * 2.2, 0, 1); },
  up(S){ if (S.pts.size === 0) S.g = 0; else { S.l1 = null; S.sx = [...S.pts.values()][0].x; } } };
w6Btn.talokan = [['Apri il mare', () => ddPlay('mare')]];
w6Btn['doom-torre'] = [['Entra nella sala dei trofei', () => ddPlay('vetro')]];
w6Btn.doomstadt = [['Alla torre', () => g6Sel('doom-torre', true)]];
