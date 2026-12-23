#!/usr/bin/env python3
"""Superfici dei pianeti della mappa (rotazione piatta, app: PIAN in index.html): python3 tools/pianeti.py
   Dalla foto dell'utente si srotola la faccia visibile; il retro è ricostruito dalla stessa foto (pezzi specchiati e sfumati).
   Terra: mappa NASA Blue Marble (app/terra-v1.webp) con le nuvole della foto. Scrive sky/obj/pianeta-<nome>-v1.webp
   (superficie) e pianeta-<nome>-luce-v1.webp (la luce della foto, con gli anelli davanti a Saturno e il bordo acceso dei mondi inventati).
   tools/mappe/: mappe reali di Solar System Scope (solarsystemscope.com/textures, CC BY 4.0, su dati NASA)."""
import os, numpy as np, cv2
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
W, H = 2048, 1024
LON, LAT = np.meshgrid((np.arange(W) + .5) / W * 360 - 180, 90 - (np.arange(H) + .5) / H * 180)
R = np.radians
def foto(f): return cv2.imread('img/' + f).astype(np.float32)
def srotola(im, cx, cy, rx, ry, lat0, d, lat, zmin):
    """colore della foto al punto (d = gradi dal centro, lat) del pianeta, e quanto guarda verso di noi"""
    a, b, p = R(d), R(lat), R(lat0)
    x, y = np.cos(b) * np.sin(a), np.cos(p) * np.sin(b) - np.sin(p) * np.cos(b) * np.cos(a)
    z = np.sin(p) * np.sin(b) + np.cos(p) * np.cos(b) * np.cos(a)
    r = np.hypot(x, y); q = np.where(z < zmin, np.sqrt(1 - zmin ** 2) / np.maximum(r, 1e-6), 1)
    return cv2.remap(im, (cx + x * q * rx).astype(np.float32), (cy - y * q * ry).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), z
def pezzi(im, geo, lat0, zmin, via, piatto):
    """tre facce da 120° (davanti, e due dietro fatte con la stessa foto) unite sfumando"""
    tot, w = 0, 0
    for n, c0 in enumerate((0, 120, 240)):
        d = (LON - c0 + 180) % 360 - 180
        k = np.clip((78 - np.abs(d)) / 36, 0, 1); k = k * k * (3 - 2 * k) + 1e-6
        e, la = (d, LAT) if n == 0 else (-d if n == 1 else d, LAT)
        e = np.clip(e, -80, 80)
        if n: # il retro senza la macchia: lì si usa il tratto accanto, avanti e indietro
            s0, s1, l0, l1 = via; g = np.clip(np.minimum(la - l0, l1 - la) / 5, 0, 1)
            t = np.abs(((e + (17 if n == 2 else 0)) % (2 * (s1 - s0))) - (s1 - s0)) + s0
            A = srotola(im, *geo, lat0, t, la, zmin)[0]; B = srotola(im, *geo, lat0, e, la, zmin)[0]
            if piatto: A, B = A / luce(t, la, lat0, piatto), B / luce(e, la, lat0, piatto)
            p = A * g[..., None] + B * (1 - g[..., None])
        else:
            p = srotola(im, *geo, lat0, e, la, zmin)[0]
            if piatto: p = p / luce(e, la, lat0, piatto)
        tot = tot + p * k[..., None]; w = w + k
    return tot / w[..., None]
def luce(d, lat, lat0, k):
    z = np.sin(R(lat0)) * np.sin(R(lat)) + np.cos(R(lat0)) * np.cos(R(lat)) * np.cos(R(d))
    return (np.clip(z, .12, 1) ** k)[..., None]
def toppe(im, geo, centri, pot, piatto=0):
    """la faccia della foto messa più volte sul pianeta, ogni volta girata: (lat, lon, giro). Mai specchiata, così non si nota"""
    a, b = R(LON), R(LAT); P = np.stack([np.cos(b) * np.sin(a), np.sin(b), np.cos(b) * np.cos(a)], -1)
    cx, cy, rx, ry = geo; tot, w = 0, 0
    for la, lo, g in centri:
        la, lo, g = R(la), R(lo), R(g)
        n = np.array([np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)]); e = np.array([np.cos(lo), 0, -np.sin(lo)]); u = np.cross(n, e)
        x0, y0, z = P @ e, P @ u, P @ n; x, y = x0 * np.cos(g) - y0 * np.sin(g), x0 * np.sin(g) + y0 * np.cos(g)
        q = np.where(z < .3, .954 / np.maximum(np.hypot(x, y), 1e-6), 1)
        c = cv2.remap(im, (cx + x * q * rx).astype(np.float32), (cy - y * q * ry).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        if piatto: c = c / (np.clip(z, .12, 1) ** piatto)[..., None]
        k = np.maximum(z, .02) ** pot; tot = tot + c * k[..., None]; w = w + k
    return tot / w[..., None]
def mappa(n): return cv2.imread(f'tools/mappe/{n}.jpg').astype(np.float32)
def scrivi(n, im, w, ver=1):
    im = cv2.resize(np.clip(im, 0, 255), (w, w // 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'sky/obj/pianeta-{n}-v{ver}.webp', im.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
# Sole
scrivi('sole', toppe(foto('IMG_6265-290.jpeg'), (360, 359.5, 279, 279), [(0, 0, 0), (4, 118, 180), (-6, 238, 14), (86, 60, 100), (-86, 200, 250)], 9), 2048)
# Giove
g = pezzi(foto('IMG_6169-265.jpeg'), (596, 665.5, 280, 267), 0, .26, via=(-62, -14, -36, -9), piatto=.38)
def largo(a, s): # sfocatura solo in orizzontale, che si chiude dietro
    k = W // 2; return cv2.GaussianBlur(np.concatenate([a[:, -k:], a, a[:, :k]], 1), (0, 0), sigmaX=s, sigmaY=6)[:, k:-k]
g = g * np.clip(g.mean(1, keepdims=True) / largo(g, 70), .6, 1.7) # via le ombre del bordo: ogni banda ha la stessa luce tutto attorno
# il retro: i dettagli della mappa vera, con le bande e i colori della foto (la macchia della mappa finisce sotto quella della foto)
v = cv2.resize(mappa('jupiter'), (W, H)); v = np.roll(v, int(63 / 360 * W), 1)
det = v - largo(v, 60); front = np.clip((np.minimum(LON + 74, 74 - LON)) / 26, 0, 1)[..., None]; front = front * front * (3 - 2 * front)
riga = (g * front).sum(1, keepdims=True) / front.sum(1, keepdims=True)
scrivi('giove', g * front + (riga + det * 1.15) * (1 - front), 2048, 2)
# Terra
t = cv2.resize(cv2.imread('app/terra-v1.webp').astype(np.float32), (W, H))
ph = toppe(foto('IMG_6163-261.jpeg'), (581.5, 429.5, 135, 135), [(24, -100, 0), (-38, -140, 205), (-30, -40, 150), (30, -22, 78), (-8, 30, 200), (38, 62, 245), (-42, 95, 20), (12, 108, 135), (40, 150, 300), (-12, 172, 60)], 7, piatto=.25)
mn, mx = ph.min(2), ph.max(2)
nuv = np.clip((mn - 62) / 140, 0, 1) * np.clip(1.45 - (mx - mn) / 95, 0, 1)
nuv = .92 * cv2.GaussianBlur(nuv, (0, 0), .8)[..., None] ** 1.25
mare = np.clip((t[..., 0:1] - t[..., 2:3]) / 25, 0, 1)
base = 255 * (t / 255) ** .66; base = base * (1 - mare) + (base * .72 + np.array([52, 22, 6], np.float32)) * mare
polo = np.clip((LAT - 74) / 9, 0, 1)[..., None] * .85
base = base * (1 - polo) + np.array([246, 240, 234], np.float32) * polo
scrivi('terra', base * (1 - nuv) + np.array([252, 247, 243], np.float32) * nuv, 1024)

# ---- gli altri: superficie con i colori della foto, e la luce della foto in un'immagine a parte ----
N = 512
def disco(geo):
    cx, cy, rx, ry = geo; x, y = np.meshgrid((np.arange(N) + .5) * 2 / N - 1, 1 - (np.arange(N) + .5) * 2 / N)
    r = np.hypot(x, y); q = np.where(r > .999, .999 / np.maximum(r, 1e-6), 1); x, y = x * q, y * q
    return x, y, np.sqrt(1 - x * x - y * y), r, (cx + x * rx).astype(np.float32), (cy - y * ry).astype(np.float32)
def luci(im, geo, giri=6):
    """luce della foto: piano a*x + b*y + c*z + d, limato dove diventa ombra"""
    x, y, z, r, u, v = disco(geo); f = cv2.remap(im, u, v, 1); g = cv2.GaussianBlur(f.max(2), (0, 0), 12); ok = (r < .95)
    A = np.stack([x, y, z, np.ones_like(x)], -1); k = np.array([0, 0, 1, 0.])
    for _ in range(giri):
        m = ok & ((A @ k > .06) | (g > 60)) if _ else ok
        k = np.linalg.lstsq(A[m], g[m] / 255, rcond=None)[0]
    L = np.log1p(np.exp((A @ k) * 9)) / 9 # l'ombra arriva piano, senza un taglio netto
    return L / np.percentile(L[ok], 96), f, ok, z
def tinta(t, im, geo, forza=1):
    """mappa vera -> colori della foto (senza la sua ombra)"""
    L, f, ok, z = luci(im, geo); m = ok & (L > .5); c = f[m] / np.clip(L[m], .5, 1)[:, None]
    e = t[np.abs(LAT[:, 0]) < 60].reshape(-1, 3); return (t - e.mean(0)) / e.std(0) * c.std(0) * forza + c.mean(0)
def scriviluce(n, L, ok_davanti=None, col=None):
    a = 1 - np.clip(L, 0, 1); rgb = np.zeros((N, N, 3), np.float32)
    if ok_davanti is not None: # pezzi della foto che stanno davanti alla superficie
        o = ok_davanti; A = o + (1 - o) * a; rgb = col * (o / np.maximum(A, 1e-4))[..., None]; a = A
    cv2.imwrite(f'sky/obj/pianeta-{n}-luce-v1.webp', np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 1) * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
def liscia(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
G = dict(marte=('IMG_7934-398.jpeg', (633.5, 688, 213, 213)), saturno=('IMG_7937-399.jpeg', (611.8, 507.5, 224, 209)), venere=('IMG_6166-263.jpeg', (744.5, 305.5, 76.5, 82)),
         mercurio=('IMG_7931-397.jpeg', (614, 649.5, 145.6, 145.6)), nettuno=('IMG_6173-266.jpeg', (587.5, 456, 112.5, 112.5)), mondo=('IMG_6183-271.jpeg', (616.5, 591, 146, 146)), ego=('IMG_6203-272.jpeg', (549, 628.5, 209, 206)))
def dai(n, mp, forza, chiaro=1, nubi=0):
    f, geo = G[n]; im = foto(f); t = cv2.resize(mappa(mp), (W, H)); t = t + nubi * (t - largo(t, 110)); scrivi(n, tinta(t, im, geo, forza) * chiaro, 1024); scriviluce(n, luci(im, geo)[0])
dai('marte', 'mars', 1.25, .94); dai('nettuno', 'neptune', 1, 1, 2.2); dai('venere', 'venus_atmosphere', .75, .9)
# Mercurio: la foto a colori falsi, rimessa girata su tutto il pianeta
f, geo = G['mercurio']; im = foto(f)
scrivi('mercurio', toppe(im, geo, [(0, 0, 0), (12, 78, 130), (-14, 150, 250), (10, 222, 40), (-8, 290, 190), (72, 30, 90), (-72, 160, 300), (70, 210, 210), (-70, 320, 20)], 7), 1024)
x, y, z, r, u, v = disco(geo); scriviluce('mercurio', .82 + .18 * z ** .5)
# Saturno: le bande della foto, i dettagli della mappa; gli anelli davanti e la loro ombra restano fermi
f, geo = G['saturno']; im = foto(f); L, fo, ok, z = luci(im, geo); x, y, z, r, u, v = disco(geo)
lat = np.degrees(np.arcsin(np.clip(y, -1, 1))); yy = v - (6 * (x ** 2)); anelli = liscia(444, 449, yy) * (1 - liscia(486, 492, yy)); col = fo / np.clip(L, .4, 1.2)[..., None]
m = (np.abs(x) < .45) & (r < .97) & (anelli < .01); la = np.arange(-88, 89); prof = np.array([[col[..., c][m & (np.abs(lat - l) < 1.2)].mean() if (m & (np.abs(lat - l) < 1.2)).sum() > 20 else np.nan for l in la] for c in range(3)])
for c in range(3): q = np.isnan(prof[c]); prof[c][q] = np.interp(la[q], la[~q], prof[c][~q])
t = cv2.resize(mappa('saturn'), (W, H)); det = t - cv2.GaussianBlur(np.concatenate([t] * 3, 1), (0, 0), sigmaX=90, sigmaY=.6)[:, W:2 * W]
scrivi('saturno', np.stack([np.interp(LAT, la, prof[c]) for c in range(3)], -1) + det * 3.2, 1024); scriviluce('saturno', L, anelli, fo)
# i due inventati: davanti la foto com'è, dietro solo i pezzi senza segni riconoscibili (la faccia di Ego compare una volta sola)
def inventato(n, pezzi_dietro, piano):
    f, geo = G[n]; im = foto(f); cx, cy, rx, ry = geo; x, y, z, r, u, v = disco(geo); fo = cv2.remap(im, u, v, 1)
    g = np.where(r < .97, fo.max(2), 0); w = (r < .97).astype(np.float32); L = cv2.GaussianBlur(g, (0, 0), 75) / np.maximum(cv2.GaussianBlur(w, (0, 0), 75), .05); L = np.clip(L / np.percentile(L, 88), .3, 1.15) ** piano
    a, b = R(LON), R(LAT); P = np.stack([np.cos(b) * np.sin(a), np.sin(b), np.cos(b) * np.cos(a)], -1); tot, w = 0, 0
    for la, lo, gi, fx, fy, s in [(0, 0, 0, 0, 0, .8)] + pezzi_dietro:
        # il punto (fx, fy) della foto va a finire su (la, lo), girato di gi
        F = np.array([fx, fy, np.sqrt(max(0, 1 - fx * fx - fy * fy))]); la, lo, gi = R(la), R(lo), R(gi)
        def terna(n_): e = np.cross([0, 1, 0], n_); e /= np.linalg.norm(e); return np.stack([e, np.cross(n_, e), n_])
        A, B = terna(np.array([np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)])), terna(F)
        q = P @ A.T; q = np.stack([q[..., 0] * np.cos(gi) - q[..., 1] * np.sin(gi), q[..., 0] * np.sin(gi) + q[..., 1] * np.cos(gi), q[..., 2]], -1) @ B
        X, Y, Z = q[..., 0], q[..., 1], q[..., 2]; h = np.where(Z < .28, .96 / np.maximum(np.hypot(X, Y), 1e-6), 1); X, Y = X * h, Y * h
        c = cv2.remap(im, (cx + X * rx).astype(np.float32), (cy - Y * ry).astype(np.float32), 1); l = cv2.remap(L.astype(np.float32), ((X + 1) * N / 2 - .5).astype(np.float32), ((1 - Y) * N / 2 - .5).astype(np.float32), 1)
        k = np.exp(-((P * [np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)]).sum(-1).clip(-1, 1) * -1 + 1) / (s * s / 5)) * liscia(.12, .45, Z) + 1e-9
        tot = tot + c / l[..., None] * k[..., None]; w = w + k
    scrivi(n, tot / w[..., None], 1024); scriviluce(n, L, liscia(.93, .985, r), fo)
E3 = lambda fx, fy, s, *c: [(la, lo, gi, fx, fy, s) for la, lo, gi in c]
inventato('ego', E3(.62, .05, .5, (8, 88, 0), (-35, 150, 120), (30, 160, 250), (50, 60, 80), (-55, 60, 200), (5, 205, 60), (-40, 270, 330), (38, 270, 170)) + E3(.2, -.68, .45, (-12, 118, 30), (15, 240, 150), (-62, 330, 0), (68, 200, 90)), .75)
inventato('mondo', E3(-.25, .25, .7, (10, 125, 160), (-20, 235, 70), (60, 200, 20), (-60, 100, 260)) + E3(.4, .1, .6, (15, 180, 200), (-10, 80, 90), (30, 285, 300), (-65, 280, 40), (70, 60, 120)), .6)
