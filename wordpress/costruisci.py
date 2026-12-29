#!/usr/bin/env python3
"""Costruisce il tema WordPress: prende animazione, stile e immagini dalla demo e crea duecci.zip.
Uso: python3 wordpress/costruisci.py [cartella dove mettere lo zip]"""
import os, re, shutil, sys, zipfile
QUI = os.path.dirname(os.path.abspath(__file__)); DEMO = os.path.dirname(QUI); T = QUI + '/duecci'; A = T + '/assets'
leggi = lambda p: open(p, encoding='utf-8').read()
def scrivi(p, s): os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(s)
def cambia(s, *coppie):
    for a, b in coppie:
        assert a in s, 'non trovo più: ' + a[:70]
        s = s.replace(a, b)
    return s
shutil.rmtree(A, ignore_errors=True); shutil.copytree(DEMO + '/assets', A, ignore=shutil.ignore_patterns('singer.json', 'shears.json', 'prodotti.json', 'anteprima.jpg', 'stile.css', 'sito.js', 'logo.webp'))
shutil.copy(DEMO + '/assets/logo.webp', T + '/css/logo.webp')
# i moduli si chiamano fra loro con percorsi relativi, così non serve una import map (WordPress ne ha già una sua)
for d, _, ff in os.walk(A):
    for f in ff:
        if f.endswith('.js') and f != 'three.module.min.js':
            s = leggi(d + '/' + f); su = os.path.relpath(A + '/vendor/three.module.min.js', d); su = su if su[0] == '.' else './' + su
            scrivi(d + '/' + f, re.sub(r"from\s*(['\"])three\1", "from '%s'" % su, s))
# apertura e scena: la seconda metà di sito.js, senza il negozio di prova
s = leggi(DEMO + '/assets/sito.js'); s = s[s.index('/* ---------- scena 3D guidata dallo scorrimento'):]
s = cambia(s, ('srcset="assets/', 'srcset="${duecciBase}'), ('src="assets/', 'src="${duecciBase}'), ("base: 'assets/'", 'base: duecciBase'))
s = re.sub(r"'(<picture id=\"posa\">.*?</picture>)'", r'`\1`', s)
scrivi(A + '/apertura.js', "// Creato da wordpress/costruisci.py a partire da assets/sito.js: non modificare qui.\nimport { creaScena } from './scena.js';\nconst $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], ridotto = matchMedia('(prefers-reduced-motion:reduce)').matches;\n" + s)
# stile: quello della demo, con i moduli limitati alla nostra classe per non toccare quelli di WooCommerce
s = leggi(DEMO + '/assets/stile.css')
s = cambia(s, ('}form{display:grid', '}.modulo form{display:grid'), ('}label{', '}.modulo label{'), ('\ninput,textarea,select{display:block', '\ninput:not([type=checkbox],[type=radio],[type=submit],[type=hidden],[type=number]),textarea,select{display:block'), ('form .t{', '.modulo form .t{'), ('}form{grid-template-columns:minmax(0,1fr)}', '}.modulo form{grid-template-columns:minmax(0,1fr)}'),
    ('\nol{', '\n.linea ol{'), ('}ol li b{', '}.linea li b{'), (',ol li b{', ',.linea li b{'), ('#testa button{', '#testa button,#apriCarrello{'), ('.dono>*{margin:0}', '.dono>*{margin:0}'))
scrivi(T + '/css/stile.css', '/* Creato da wordpress/costruisci.py a partire da assets/stile.css: per le modifiche al tema usare pagine.css. */\n' + s)
# logo animato
s = leggi(DEMO + '/index.html'); i = s.index('<div id="apri"'); j = s.index('<a class="salta"', i); scrivi(T + '/parti/logo-apertura.php', s[i:j].strip() + '\n')
dove = sys.argv[1] if len(sys.argv) > 1 else QUI; z = dove + '/duecci.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as o:
    for d, _, ff in sorted(os.walk(T)):
        for f in sorted(ff): p = d + '/' + f; o.write(p, os.path.relpath(p, QUI))
print(z, round(os.path.getsize(z) / 1e6, 1), 'MB')
