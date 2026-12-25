#!/usr/bin/env python3
"""Asgard, Knowhere e Nidavellir vivi (app: VIVI in index.html): python3 tools/sfondi.py
   Asgard: dalla foto dell'utente (tools/foto/asgard.webp) la foto per la mappa coi bordi che svaniscono nel nero
   (img/asgard-viva-1.jpeg) e la sola acqua che cade (sky/obj/asgard-acqua-v1.webp, con trasparenza).
   Knowhere: la testa scontornata. Nidavellir: la stella spenta e le due facce degli anelli (fuori metallo, dentro luce).
   I file in sky/ sono cache-first: cambiandoli alzare il numero."""
import os, numpy as np, cv2
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
rng = np.random.default_rng(616)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def rgba(p, bgr, a, q): cv2.imwrite(p, np.dstack([np.clip(bgr, 0, 255), np.clip(a, 0, 1) * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(p, os.path.getsize(p) // 1024, 'KB')
# ---- Asgard: ritaglio x 130-1800, y 150-830 della foto
X0, Y0, CW, CH = 130, 150, 1670, 680
A = cv2.imread('tools/foto/asgard.webp').astype(np.float32)[Y0:Y0 + CH, X0:X0 + CW]
yy, xx = np.mgrid[0:CH, 0:CW].astype(np.float32)
RIM = 365 - Y0; L, R = 305 - X0, 1616 - X0
lum = A.max(2)
# quanto c'e' di Asgard in ogni punto: isola, montagne, acqua; il resto del cielo della foto sfuma via
base = cv2.GaussianBlur(A, (0, 0), 60)                                       # il velo del cielo della foto
B = np.clip(A - np.minimum(base * .55, 26), 0, 255) * 1.12
isl = sm(L - 26, L + 6, xx) * sm(R + 40, R - 10, xx) * sm(RIM - 74, RIM - 34, yy) * sm(CH - 90, RIM + 160, yy + 60 * np.abs(xx - 830) / 830)
glo = np.exp(-((xx - 830) / 250) ** 2 - ((yy - 130) / 90) ** 2) * .8 + np.exp(-((xx - 830) / 430) ** 2 - ((yy - 380) / 190) ** 2)
isl *= np.where(yy < RIM - 3, sm(L + 60, L + 330, xx) * sm(R - 20, R - 260, xx), 1)          # sopra il bordo solo le montagne, non il cielo della foto
M = np.clip(np.maximum(isl, glo), 0, 1)
ell = np.hypot((xx - CW / 2) / (CW / 2), (yy - CH / 2) / (CH / 2)); edge = sm(0, 60, xx) * sm(0, 60, CW - xx) * sm(0, 70, yy) * sm(0, 90, CH - yy)
cv2.imwrite('img/asgard-viva-1.jpeg', np.clip(B * (M * edge)[..., None] - 1.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90]); print('img', os.path.getsize('img/asgard-viva-1.jpeg') // 1024, 'KB')
# l'acqua: dal bordo in giu', dove la foto e' piu' chiara del suo cielo
WY, WH = RIM, 330
w = A[WY:WY + WH]; y = yy[:WH]; x = xx[:WH]
sky = np.array([34, 24, 22], np.float32)
wl = np.clip((cv2.GaussianBlur(w, (0, 0), 1).max(2) - 34) / 105, 0, 1)
a = wl ** .8 * sm(L - 2, L + 5, x) * sm(R + 6, R - 4, x) * sm(0, 4, y) * sm(WH, WH - 110, y)
col = w / np.maximum(w.max(2, keepdims=True), 30) * 235
rgba('sky/obj/asgard-acqua-v1.webp', cv2.resize(cv2.GaussianBlur(col, (0, 0), 1.2), (CW * 2 // 3, WH * 2 // 3), interpolation=cv2.INTER_AREA), cv2.resize(a, (CW * 2 // 3, WH * 2 // 3), interpolation=cv2.INTER_AREA), 82)
# ---- Knowhere
K = cv2.imread('img/IMG_6218-278.jpeg')[500:940, 385:785]
g = (cv2.GaussianBlur(K, (0, 0), 1).max(2) > 9).astype(np.uint8)
g = cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(g)
keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 120]).astype(np.uint8)
ff = np.pad(keep, 1); cv2.floodFill(ff, None, (0, 0), 2); keep = (ff[1:-1, 1:-1] != 2).astype(np.float32)
ks = np.where(keep > 0); print('Knowhere', ks[1].min() + 385, ks[1].max() + 385, ks[0].min() + 500, ks[0].max() + 500)
rgba('sky/obj/knowhere-v1.webp', K.astype(np.float32) * 1.12, cv2.GaussianBlur(cv2.erode(keep, np.ones((3, 3))), (0, 0), .8), 90)
# ---- Nidavellir: la stella (guscio di roccia, luce azzurra sul bordo in alto a sinistra)
N = 384; v, u = np.mgrid[0:N, 0:N]; u = (u + .5) * 2 / N - 1; v = 1 - (v + .5) * 2 / N; q = u * u + v * v; z = np.sqrt(np.clip(1 - q, 0, 1))
m = cv2.cvtColor(cv2.imread('tools/mappe/mars.jpg'), cv2.COLOR_BGR2GRAY).astype(np.float32); mh, mw = m.shape
la, lo = np.arcsin(np.clip(v, -1, 1)) * .72, np.arctan2(u, z)
t = cv2.remap(m, ((lo / np.pi / 2 + .62) * mw).astype(np.float32) % mw, ((.5 - la / np.pi) * mh).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
t = np.clip((t - cv2.GaussianBlur(t, (0, 0), 22)) / 46 * .5 + .62, .15, 1.3)
lit = .20 + .62 * np.clip(.25 + .62 * v - .30 * u, 0, 1); rim = np.clip(1 - z, 0, 1) ** 3.2 * np.clip(.5 + .7 * v - .3 * u, 0.08, 1.2)
s = t[..., None] * lit[..., None] * np.array([172, 150, 138]) + rim[..., None] * np.array([255, 205, 160]) * 1.5
rgba('sky/obj/nidavellir-stella-v1.webp', s, np.clip((1 - np.sqrt(q)) * N / 2 / 1.4, 0, 1), 90)
# le due facce di un anello: pannelli, saldature, graffi, qualche luce; in orizzontale il giro si chiude
W, H = 2048, 64
def rumore(sx, sy, n=1):
    k = rng.standard_normal((H, W)); k = cv2.GaussianBlur(np.hstack([k[:, -256:], k, k[:, :256]]), (0, 0), sigmaX=sx, sigmaY=sy)[:, 256:-256]; return k / k.std() * n
v = (np.arange(H) + .5)[:, None] / H
def bordi(k): return np.exp(-(v / .035) ** 2) * k + np.exp(-((1 - v) / .05) ** 2) * k * .55
fu = 1 + rumore(40, 1.1, .16) + rumore(2, 1, .10) + rumore(90, 30, .16)
de = 1 + rumore(60, 1.4, .14) + rumore(3, 1.2, .07) + rumore(120, 40, .22)
xp = 0; pan = np.ones(W); gi = np.zeros(W)
while xp < W:
    l = int(rng.integers(34, 120)); pan[xp:xp + l] = rng.uniform(.8, 1.18); gi[xp:xp + 2] = 1; xp += l
fu *= pan; fu *= 1 - gi * .5
fu[int(H * .28):int(H * .28) + 2] *= .55; fu[int(H * .74):int(H * .74) + 2] *= .6
luci = np.zeros((H, W)); 
for _ in range(150): luci[int(rng.choice([.36, .5, .62]) * H), rng.integers(0, W)] = rng.uniform(.3, 1)
luci = cv2.GaussianBlur(luci, (0, 0), .7) * 3
F = fu[..., None] * np.array([66, 42, 34]) + bordi(1)[..., None] * np.array([205, 158, 128]) + luci[..., None] * np.array([190, 180, 170])
D = (de * (1 - .22 * gi))[..., None] * np.array([98, 64, 50]) + bordi(1)[..., None] * np.array([235, 180, 140])
cv2.imwrite('sky/obj/nidavellir-anelli-v1.webp', np.clip(np.vstack([F, D]), 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86]); print('anelli', os.path.getsize('sky/obj/nidavellir-anelli-v1.webp') // 1024, 'KB')
