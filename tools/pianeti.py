#!/usr/bin/env python3
"""Superfici dei pianeti della mappa (rotazione piatta, app: PIAN in index.html): python3 tools/pianeti.py
   Dalla foto dell'utente si srotola la faccia visibile; il retro è ricostruito dalla stessa foto (pezzi specchiati e sfumati).
   Terra: mappa NASA Blue Marble (app/terra-v1.webp) con le nuvole della foto. Scrive sky/obj/pianeta-<nome>-v1.webp."""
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
def scrivi(n, im, w):
    im = cv2.resize(np.clip(im, 0, 255), (w, w // 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'sky/obj/pianeta-{n}-v1.webp', im.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
# Sole
scrivi('sole', toppe(foto('IMG_6265-290.jpeg'), (360, 359.5, 279, 279), [(0, 0, 0), (4, 118, 180), (-6, 238, 14), (86, 60, 100), (-86, 200, 250)], 9), 2048)
# Giove
g = pezzi(foto('IMG_6169-265.jpeg'), (596, 665.5, 280, 267), 0, .26, via=(-62, -14, -36, -9), piatto=.38)
def largo(a, s): # sfocatura solo in orizzontale, che si chiude dietro
    k = W // 2; return cv2.GaussianBlur(np.concatenate([a[:, -k:], a, a[:, :k]], 1), (0, 0), sigmaX=s, sigmaY=6)[:, k:-k]
g = g * np.clip(g.mean(1, keepdims=True) / largo(g, 70), .6, 1.7) # via le ombre del bordo: ogni banda ha la stessa luce tutto attorno
scrivi('giove', g, 2048)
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
