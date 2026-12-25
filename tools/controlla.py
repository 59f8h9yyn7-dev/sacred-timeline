#!/usr/bin/env python3
"""Controllo prima di pubblicare (U04). Se qualcosa non torna esce con 1 e dice dove.
   python3 tools/controlla.py            controlla
   python3 tools/controlla.py --accetta  segna come volute le righe doppie e senza fascicolo che ci sono adesso (tools/controllo-ok.json)"""
import collections, json, os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ERR = []
def no(dove, cosa): ERR.append(f'{dove}: {cosa}')
def leggi(f):
    try: return json.load(open(f, encoding='utf8'))
    except Exception as e: no(f, f'non si legge ({e})'); return None
M, C, H, K = (leggi('data/' + f) for f in ('map.json', 'cards.json', 'chrono.json', 'catalogo616.json'))
OKF = 'tools/controllo-ok.json'
ok = set(json.load(open(OKF, encoding='utf8'))) if os.path.exists(OKF) else set()
visti = []
def forse(chiave, dove, cosa):
    visti.append(chiave)
    if chiave not in ok: no(dove, cosa)
if M and C and H:
    I = {}
    for i in M['items']:
        if i['id'] in I: no('map.json', f"id doppio {i['id']}")
        I[i['id']] = i
    titolo_di = {}
    for pi, p in enumerate(C['prods']):
        if p[0] not in I: no(p[1], f'il logo {p[0]} non è sulla mappa')
        elif p[0] not in H['pos']: no(p[1], 'manca in Cronologia')
        if not re.match(r'^\d{4}-\d\d-\d\d$', p[2]): no(p[1], f'data non valida «{p[2]}»')
    for cd in C['cards']:
        for a in cd.get('ap', []): titolo_di.setdefault(a[1], C['prods'][a[0]][1])
    tolte = set((M.get('cardData') or {}).get('ren', {}))
    for t, riga in C['idx'].items():
        it, nome = I.get(t), titolo_di.get(t, t)
        if not it: no(nome, f'l\'elenco {t} non è più sulla mappa'); continue
        righe = [x.strip() for x in it['txt'].split('\n')]
        for i, x in enumerate(righe):
            e = riga[i] if i < len(riga) else None
            if x and (not e or e[0] != x) and t not in tolte: forse(f'{t}|senza|{x}', nome, f'«{x}» (riga {i + 1}) non ha il suo fascicolo')
            if e and not 0 <= e[1] < len(C['cards']): no(nome, f'«{x}» punta a un fascicolo che non esiste')
        for x, n in collections.Counter(x for x in righe if x).items():
            if n > 1: forse(f'{t}|doppia|{x}', nome, f'«{x}» compare {n} volte')
    ids = collections.Counter(c['id'] for c in C['cards'])
    for k, n in ids.items():
        if n > 1: no('cards.json', f'fascicolo doppio {k}')
    if len(C['pm']) != len(C['prods']): no('cards.json', 'schede dei titoli e titoli non sono in pari')
    for c in C['cards']:
        for r in c.get('rl', []):
            if not 0 <= r[1] < len(C['cards']): no(c['n'], 'una relazione punta a un fascicolo che non esiste')
    foto = [f for f in (M.get('cardPhotos') or {}).values() if f] + [i['f'] for i in M['items'] if i['t'] == 'img' and i.get('f')]
    for f in set(foto):
        p = '_blob/' + f[1:].split('.')[0] if f[0] == '@' else 'img/' + f
        if not os.path.exists(p): no('foto', f'manca il file {p}')
if C and K:
    tit = {p[1] for p in C['prods']}
    for t in K['titoli']:
        for v in t[2]:
            if v[0] not in K['luoghi']: no('Catalogo · ' + t[0], f'il luogo «{v[0]}» non esiste')
T = leggi('data/testimoni.json')
R = leggi('data/retri.json')
if R: # i retro delle carte
    for k in list(R['f']) + ['grana']:
        if not os.path.exists(f"retro/{k}-v{R['v']}.webp"): no('retro', f'manca {k}')
if C and T: # i rapporti con un testimone (Q04)
    for k, v in T['t'].items():
        for x in (k, v[0]):
            if x not in ids: no('testimoni.json', f'il fascicolo «{x}» non esiste')
# il codice: numeri di versione in pari, file presenti, niente errori di scrittura
idx, sw = open('index.html', encoding='utf8').read(), open('sw.js', encoding='utf8').read()
v1, v2 = re.search(r"const APPV = '(\d+)'", idx), re.search(r"const VERSION = 'v(\d+)'", sw)
if not v1 or not v2 or v1[1] != v2[1]: no('versione', 'index.html e sw.js hanno numeri diversi')
else:
    for f in os.listdir('app'):
        if f.endswith('.js') and not f.endswith(f'-{v1[1]}.js'): no('app/' + f, f'non è della versione {v1[1]}')
    for n in set(re.findall(r"needApp\('(\w+)'\)", idx)):
        if not os.path.exists(f'app/{n}-{v1[1]}.js'): no('app', f'manca {n}-{v1[1]}.js')
for m in re.findall(r"'((?:app|data|icons|vendor|sky|retro)/[^'$]+)'", sw):
    if not os.path.exists(m): no('sw.js', f'mette da parte un file che non c\'è: {m}')
blocchi = [('index.html', b) for b in re.findall(r'<script>(.*?)</script>', idx, re.S)] + [('app/' + f, open('app/' + f, encoding='utf8').read()) for f in sorted(os.listdir('app')) if f.endswith('.js')] + [('sw.js', sw)]
for n, b in blocchi:
    r = subprocess.run(['node', '--check', '-'], input=b, capture_output=True, text=True)
    if r.returncode: no(n, 'errore nel codice: ' + ' '.join(r.stderr.split('\n')[:5]))
if '--accetta' in sys.argv:
    json.dump(sorted(visti), open(OKF, 'w', encoding='utf8'), ensure_ascii=False, indent=0); print(f'{len(visti)} righe segnate come volute'); sys.exit()
if ERR:
    print(f'NON PUBBLICARE: {len(ERR)} cose non tornano'); print('\n'.join(' - ' + e for e in ERR[:60])); sys.exit(1)
print(f"Tutto a posto: {len(M['items'])} elementi, {len(C['prods'])} titoli, {len(C['cards'])} fascicoli, versione {v1[1]}")
