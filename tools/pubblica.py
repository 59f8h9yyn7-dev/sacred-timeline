#!/usr/bin/env python3
"""Prepara una nuova versione dell'app: python3 tools/pubblica.py [--push "messaggio"]
   Alza il numero in index.html (APPV) e sw.js (VERSION), rinomina app/*-<n>.js, poi controlla (tools/controlla.py).
   Con --push fa anche commit e push su dati e main, ma solo se il controllo passa."""
import os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
def sh(*a): return subprocess.run(a, check=True, capture_output=True, text=True).stdout.strip()
idx, sw = open('index.html', encoding='utf8').read(), open('sw.js', encoding='utf8').read()
now = int(re.search(r"const APPV = '(\d+)'", idx)[1])
try: sh('git', 'fetch', '-q', 'origin', '+dati:refs/remotes/origin/dati', '+main:refs/remotes/origin/main') # anche se il clone segue un ramo solo
except Exception: print('attenzione: GitHub non raggiunto, uso quello che so')
try: pub = int(re.search(r"const VERSION = 'v(\d+)'", sh('git', 'show', 'origin/dati:sw.js'))[1])
except Exception: pub = now - 1
new = pub + 1
if new != now:
    open('index.html', 'w', encoding='utf8').write(idx.replace(f"const APPV = '{now}'", f"const APPV = '{new}'"))
    open('sw.js', 'w', encoding='utf8').write(re.sub(r"const VERSION = 'v\d+'", f"const VERSION = 'v{new}'", sw))
    for f in os.listdir('app'):
        g = re.sub(r'-\d+\.js$', f'-{new}.js', f)
        if g != f: os.rename('app/' + f, 'app/' + g)
print('versione', new)
subprocess.run([sys.executable, 'tools/loghi.py']) # i loghi dei titoli, per l'album e per i fascicoli
# l'elenco dei file da tenere per usare l'app senza rete (U06), con il loro peso
import json
F = []
for d in ('img', '_blob', 'th', 'sky', 'icons', 'vendor', 'data/world', 'app', 'retro', 'loghi'):
    for r, _, fs in os.walk(d): F += [[f'{r}/{f}', os.path.getsize(f'{r}/{f}')] for f in fs if not f.startswith('.')]
json.dump({'f': sorted(x for x in F if not re.match(r'app/\w+-\d+\.js$', x[0]))}, open('data/offline.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
r = subprocess.run([sys.executable, 'tools/controlla.py'])
if r.returncode: sys.exit('Non pubblico.')
if '--push' in sys.argv:
    if subprocess.run(['git', 'merge-base', '--is-ancestor', 'origin/dati', 'HEAD']).returncode: sys.exit('Su dati ci sono salvataggi più nuovi: prima git pull --rebase origin dati.')
    msg = sys.argv[sys.argv.index('--push') + 1]
    sh('git', 'add', '-A'); sh('git', 'commit', '-m', msg)
    sh('git', 'push', 'origin', 'HEAD:dati'); sh('git', 'push', 'origin', 'HEAD:main'); print('pubblicata')
