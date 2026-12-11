#!/usr/bin/env python3
"""Fill every rectangle named «Постер · <назва фільму>…» on the Figma page «Docudays» with the film poster.
Posters come from app/Docudays.swiftpm/Resources/Posters.xcassets (downscaled via sips). Run after rebuilding blocks:
    python3 projects/docudays/fill_posters.py
"""
import base64, json, os, re, subprocess, tempfile

DD = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(DD, '..', '..'))
APP = os.path.join(DD, 'app', 'Docudays.swiftpm')
PY = os.path.join(ROOT, '.venv', 'bin', 'python')

site = open(os.path.join(APP, 'Core', 'FilmSite.swift')).read()
films = dict(re.findall(r'"([^"]+)": FilmSite\(\s*pageID: (\d+)', site))
tmp = tempfile.mkdtemp()
for title, pid in films.items():
    src = os.path.join(APP, 'Resources', 'Posters.xcassets', f'poster-{pid}.imageset', f'poster-{pid}.jpg')
    if not os.path.exists(src):
        continue
    jpg = os.path.join(tmp, f'{pid}.jpg')
    subprocess.run(['sips', '-Z', '640', '-s', 'formatOptions', '70', src, '--out', jpg], capture_output=True)
    b64 = base64.b64encode(open(jpg, 'rb').read()).decode()
    t = json.dumps(title, ensure_ascii=False)
    code = f"""const t={t};
const page=figma.root.children.find(p=>p.name==='Docudays'); await page.loadAsync();
const rs=page.findAll(n=>n.type==='RECTANGLE'&&(n.name==='Постер · '+t||n.name.startsWith('Постер · '+t+' ('))&&n.fills[0]?.type!=='IMAGE');
if(!rs.length) return t+': 0';
const img=figma.createImage(figma.base64Decode('{b64}'));
for(const r of rs) r.fills=[{{type:'IMAGE',scaleMode:'FILL',imageHash:img.hash}}];
return t+': '+rs.length;"""
    js = os.path.join(tmp, 'p.js')
    open(js, 'w').write(code)
    r = subprocess.run([PY, 'figmosha.py', 'exec', '--file', js], capture_output=True, text=True, cwd=ROOT)
    out = r.stdout.strip().splitlines()
    print(out[-1] if out else r.stderr[-300:])
