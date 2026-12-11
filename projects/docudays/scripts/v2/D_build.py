#!/usr/bin/env python3
"""Rebuild D_*.js: replace everything before the body marker with the current D__common.inc.js.
usage: D_build.py [body_dir]  — with body_dir, (re)creates D_<name>.js from <body_dir>/<name>.js"""
import sys, pathlib
here = pathlib.Path(__file__).parent
common = (here / 'D__common.inc.js').read_text()
M = '// ==== body ====\n'
if len(sys.argv) > 1:
    for b in sorted(pathlib.Path(sys.argv[1]).glob('*.js')):
        (here / ('D_' + b.name)).write_text(common + M + b.read_text())
for f in sorted(here.glob('D_*.js')):
    if f.name == 'D__common.inc.js': continue
    t = f.read_text()
    if M in t: f.write_text(common + M + t.split(M, 1)[1])
print('ok')
