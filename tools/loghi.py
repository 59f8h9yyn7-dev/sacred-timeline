#!/usr/bin/env python3
"""Dove sta il disegno dentro ogni logo (i loghi hanno un bordo nero): data/loghi.json = {file: [x, y, w, h, rapporto]}, frazioni dell'immagine.
   Serve all'album delle varianti per stamparli grandi su copertine e carte.
   Per i fascicoli, la ricerca e gli elenchi scrive anche i loghi già ritagliati e nitidi, loghi/<impronta>.webp (sesto valore della riga; il nome cambia col disegno, perché sono cache-first). Lo chiama tools/pubblica.py; senza Pillow lascia il file com'è."""
import hashlib, io, json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
try: from PIL import Image
except ImportError: raise SystemExit('loghi: manca Pillow, tengo quelli di prima')
M, C = json.load(open('data/map.json', encoding='utf8')), json.load(open('data/cards.json', encoding='utf8'))
# foto con qualcosa oltre al logo: dove guardare (x0, y0, x1, y1, frazioni)
ZONA = {'IMG_5716-109.jpeg': (0, 0, .97, 1), 'IMG_5816-215.jpeg': (0, 0, 1, .56)}
P = {p[0] for p in C['prods']}; O = {}; T = set(); os.makedirs('loghi', exist_ok=True)
for i in M['items']:
    f = i.get('f')
    if i['id'] not in P or not f or f in O: continue
    q = '_blob/' + f[1:].split('.')[0] if f[0] == '@' else 'img/' + f
    try: im = Image.open(q).convert('RGBA')
    except Exception: continue
    b = Image.new('RGBA', im.size, (0, 0, 0, 255)); b.alpha_composite(im); g = b.convert('RGB'); W, H = g.size; big = g
    k = min(1, 500 / max(W, H)); g = g.resize((max(1, round(W * k)), max(1, round(H * k)))); w, h = g.size
    r, gg, bb = g.split(); from PIL import ImageChops
    m = ImageChops.lighter(ImageChops.lighter(r, gg), bb).point(lambda v: 255 if v > 60 else 0)
    if f in ZONA: a = ZONA[f]; z = (round(a[0] * w), round(a[1] * h), round(a[2] * w), round(a[3] * h)); t = Image.new('L', m.size); t.paste(m.crop(z), z[:2]); m = t
    B = m.getbbox()
    if not B: continue
    x0, y0, x1, y1 = max(0, B[0] - 3), max(0, B[1] - 3), min(w, B[2] + 3), min(h, B[3] + 3)
    O[f] = [round(x0 / w, 4), round(y0 / h, 4), round((x1 - x0) / w, 4), round((y1 - y0) / h, 4), round((x1 - x0) / (y1 - y0), 3)]
    L = big.crop((round(x0 / w * W), round(y0 / h * H), round(x1 / w * W), round(y1 / h * H))); L.thumbnail((780, 288), Image.LANCZOS)
    z = io.BytesIO(); L.save(z, 'WEBP', quality=84, method=6); n = hashlib.sha1(L.tobytes()).hexdigest()[:10]; O[f].append(n); T.add(n + '.webp')
    if not os.path.exists(f'loghi/{n}.webp'): open(f'loghi/{n}.webp', 'wb').write(z.getvalue())
for x in os.listdir('loghi'):
    if x not in T: os.remove('loghi/' + x)
json.dump(O, open('data/loghi.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('loghi', len(O))
