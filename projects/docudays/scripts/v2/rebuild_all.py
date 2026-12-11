#!/usr/bin/env python3
"""Відновити всі блоки секцій A–E у відкритому файлі Figma (порядок і назви — з manifest_<X>.json).
usage: scripts/v2/rebuild_all.py [A B C D E]   — без аргументів усі секції.
Блоки з тією самою назвою замінюються на місці (dd.block), тож запуск можна повторювати.
Потім сценарії: scripts/v2/S19_run.sh scripts/v2/S<N>_*.js."""
import json, subprocess, sys, pathlib, time

here = pathlib.Path(__file__).parent
root = here.parent.parent                      # projects/docudays
RUN = {                                        # секція -> запускальник
    'A': [str(root / 'run.sh')],
    'B': [str(here / 'B_run.sh')],
    'C': [str(here / 'C_run.sh')],
    'D': [str(root / 'run.sh')],
    'E': [str(here / 'E_run.sh')],
}
secs = sys.argv[1:] or list('ABCDE')
fails, total = [], 0
t0 = time.time()
for s in secs:
    items = json.loads((here / f'manifest_{s}.json').read_text())
    print(f'== {s}: {len(items)} блоків', flush=True)
    for it in items:
        total += 1
        f = root / it['file']
        r = subprocess.run(RUN[s] + [str(f)], capture_output=True, text=True, cwd=root)
        ok = r.returncode == 0 and '"error"' not in r.stdout and 'Error' not in r.stdout[:300] and 'figmosha:' not in (r.stdout + r.stderr)
        if not ok:
            fails.append((s, it['name'], (r.stdout + r.stderr).strip()[-300:]))
            print(f'  ✗ {it["name"]}', flush=True)
        else:
            print(f'  ✓ {it["name"]}', flush=True)
print(f'\nГотово: {total - len(fails)}/{total} за {time.time() - t0:.0f} с')
for s, n, e in fails:
    print(f'FAIL {s} · {n}\n    {e}')
sys.exit(1 if fails else 0)
