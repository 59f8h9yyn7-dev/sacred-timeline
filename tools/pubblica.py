#!/usr/bin/env python3
"""Prepara una nuova versione dell'app: python3 tools/pubblica.py [--push "messaggio"]
   Alza il numero in index.html (APPV) e sw.js (VERSION), rinomina app/*-<n>.js, poi controlla (tools/controlla.py).
   Con --push fa anche commit e push su dati e main, ma solo se il controllo passa."""
import os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
def sh(*a): return subprocess.run(a, check=True, capture_output=True, text=True).stdout.strip()
idx, sw = open('index.html', encoding='utf8').read(), open('sw.js', encoding='utf8').read()
now = int(re.search(r"const APPV = '(\d+)'", idx)[1])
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
r = subprocess.run([sys.executable, 'tools/controlla.py'])
if r.returncode: sys.exit('Non pubblico.')
if '--push' in sys.argv:
    msg = sys.argv[sys.argv.index('--push') + 1]
    sh('git', 'add', '-A'); sh('git', 'commit', '-m', msg)
    sh('git', 'push', 'origin', 'HEAD:dati'); sh('git', 'push', 'origin', 'HEAD:main'); print('pubblicata')
