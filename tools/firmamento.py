#!/usr/bin/env python3
"""Il volto di Strange nel firmamento (What If 3x08), dal fotogramma dell'utente: python3 tools/firmamento.py <immagine 720x405>
   Scrive sky/obj/firmamento-nebula-v<n>.webp, firmamento-polvere-v<n>.webp e sky/firmamento-v<n>.json
   (stelle e granelli in byte: x, y a 16 bit, luce, grandezza, tinta). I file in sky/ sono cache-first: cambiandoli alzare V qui e in FIRM."""
import base64, json, sys
import cv2, numpy as np
from scipy import ndimage as N
V = 1; rng = np.random.default_rng(8)
im = cv2.imread(sys.argv[1], cv2.IMREAD_COLOR)[:, 144:562].astype(np.float32) / 255 # BGR, 418 x 405
H, W = im.shape[:2]; L = im.max(2); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# la sagoma: dentro resta tutto, fuori sfuma nel cielo della mappa (niente bordi della foto)
P = np.array([[8, 8], [45, 30], [95, 75], [135, 88], [150, 45], [200, 12], [245, 14], [285, 45], [318, 55], [345, 60], [375, 15], [412, 2], [412, 14], [372, 55], [362, 100], [375, 145], [398, 180], [396, 205], [372, 262], [385, 320], [350, 366], [300, 384], [209, 390], [120, 384], [66, 362], [38, 318], [50, 262], [66, 215], [60, 175], [58, 120], [38, 60]], np.int32)
M = np.zeros((H, W), np.float32); cv2.fillPoly(M, [P], 1); M = cv2.dilate(M, np.ones((9, 9))); M = cv2.GaussianBlur(M, (0, 0), 9)
M *= np.clip((398 - yy) / 95, 0, 1) ** 0.8
E = np.clip(np.minimum(np.minimum(xx, W - 1 - xx) / 14, np.minimum(yy, H - 1 - yy) / 5), 0, 1); M *= E
# nebulosa = ciò che resta togliendo tutto il fine
base = np.dstack([cv2.GaussianBlur(N.grey_opening(cv2.medianBlur((im[..., k] * 255).astype(np.uint8), 7), 9).astype(np.float32) / 255, (0, 0), 5) for k in range(3)])
F = np.clip(im - base, 0, 1).max(2); fine = im / np.maximum(L, 1e-3)[..., None] * F[..., None]
# stelle: massimi locali che spiccano
pk = (F == N.maximum_filter(F, 3)) & (F > 0.30) & (M > 0.12)
S = []
for y, x in zip(*np.nonzero(pk)):
    y0, y1, x0, x1 = max(0, y - 1), min(H, y + 2), max(0, x - 1), min(W, x + 2); w = F[y0:y1, x0:x1]; s = w.sum()
    cy, cx = (w * yy[y0:y1, x0:x1]).sum() / s, (w * xx[y0:y1, x0:x1]).sum() / s
    r = float(F[max(0, y - 3):y + 4, max(0, x - 3):x + 4].sum() / max(F[y, x], .01)); c = im[y0:y1, x0:x1].reshape(-1, 3).mean(0); blue = float(c[0] - c[2])
    S.append((cx, cy, float(F[y, x]) * float(M[y, x]) ** 0.5, np.clip(0.55 + r / 9, 0.6, 3.2), 0 if blue > .16 else 1 if blue > .02 else 2))
S.sort(key=lambda s: -s[2] * s[3])
# granelli: seminati dove c'è polvere, così il disegno resta nitido a ogni zoom
D = np.clip(F - 0.035, 0, 1) * M; up = 4; DU = np.clip(cv2.resize(D, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC), 0, 1); pr = DU ** 1.05; pr[int(330 * up):] *= .45; pr /= pr.sum(); n = 7200
ix = rng.choice(pr.size, n, replace=False, p=pr.ravel()); gy, gx = np.divmod(ix, W * up); G = []
for x, y in zip(gx, gy):
    fx, fy = (x + rng.random()) / up, (y + rng.random()) / up; px, py = min(W - 1, int(fx)), min(H - 1, int(fy)); c = im[py, px]; blue = float(c[0] - c[2])
    G.append((fx, fy, np.clip(0.22 + DU[y, x] * 1.25, 0, 1) * (0.65 + 0.35 * rng.random()), 0.5 + 0.6 * rng.random() ** 2, 0 if blue > .16 else 1 if blue > .02 else 2))
def pack(A):
    b = bytearray()
    for x, y, l, r, t in A:
        for v in (x / W, y / H): q = int(np.clip(v, 0, 1) * 65535); b += bytes((q >> 8, q & 255))
        b += bytes((int(np.clip(l, 0, 1) * 255), int(np.clip(r / 4, 0, 1) * 255), t))
    return base64.b64encode(bytes(b)).decode()
json.dump({'w': W, 'h': H, 's': pack(S), 'g': pack(G)}, open(f'sky/firmamento-v{V}.json', 'w'), separators=(',', ':'))
def save(n, rgb, a, q): # luce su nero -> colore con trasparenza
    al = np.clip(rgb.max(2), 1e-4, 1); out = np.dstack([np.clip(rgb / al[..., None], 0, 1), np.clip(al * a, 0, 1)]); cv2.imwrite(f'sky/obj/firmamento-{n}-v{V}.webp', (out * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
neb = np.clip(cv2.GaussianBlur(base, (0, 0), 2) * 1.15, 0, 1); q = neb[..., 0] # azzurra ovunque: sfumando il bianco diventerebbe grigio
neb[..., 1] = np.minimum(neb[..., 1], q * .6); neb[..., 2] = np.minimum(neb[..., 2], q * .44)
cl = sum(N.gaussian_filter(rng.standard_normal((H, W)), sg) * sg * g for sg, g in ((34, 1), (16, .6), (7, .3))); cl = (cl - cl.min()) / np.ptp(cl) # bordi di nuvola, non una sagoma
R = np.hypot((xx / W - .5) / .5, (yy / H - .73) / np.where(yy / H > .73, .27, .85)); Mn = M * np.clip((1.12 - R - (cl - .5) * .9) / .62, 0, 1) ** 1.4 * (0.6 + 0.6 * cl)
save('nebula', cv2.GaussianBlur(neb, (0, 0), 1), np.clip(Mn, 0, 1), 86)
d = np.dstack([cv2.resize(fine[..., k] * M, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC) for k in range(3)]); d = np.clip((cv2.GaussianBlur(d, (0, 0), 1.0) - 0.03) * 1.08, 0, 1); d = np.round(d * 48) / 48; save('polvere', d, 1, 80)
print(len(S), 'stelle', len(G), 'granelli', W, H)
