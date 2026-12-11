// team A helpers (no overrides of lib.js)
const A = {};
A.fixRow = (r, detail = null, check = false) => {
  for (const n of ['Title', 'Subtitle']) { const t = r.findOne(x => x.type === 'TEXT' && x.name === n); if (t) { t.textAutoResize = 'HEIGHT'; t.layoutSizingHorizontal = 'FILL'; } }
  for (const n of ['Contents', 'Title and Trailing Accessories', 'Title and Detail']) { const f = r.findOne(x => x.name === n); if (f) f.layoutSizingVertical = 'HUG'; }
  r.layoutSizingVertical = 'HUG'; r.minHeight = 60;
  const tr = r.findOne(n => n.type === 'INSTANCE' && n.name === 'Contents - Trailing');
  if (tr && (detail || check)) {
    const p = {}; if (detail) { p['Show Detail'] = true; p['Detail Text'] = detail; } if (check) p['Show Checkmark'] = true;
    dd.setProps(tr, p);
    for (const t of tr.findAll(n => n.type === 'TEXT' && n.name === 'Detail')) dd.fillVar(t, 'label2');
  }
  return r;
};
A.row = async (parent, o) => { const r = A.fixRow(await dd.row(parent, Object.assign({}, o, { details: null })), o.details, o.check); if (o.tall === false) r.minHeight = 44; return r; };
A.group = async (parent, specs) => {
  const g = dd.stack(parent, { gap: 0, name: 'Group', fill: 'bg2', radius: 10 }); g.clipsContent = true;
  const out = [];
  for (let i = 0; i < specs.length; i++) { if (i) dd.sep(g); out.push(await A.row(g, Object.assign({ tall: false }, specs[i]))); }
  return { g, rows: out };
};
A.head = (parent, t, pad = [0, 16]) => { const w = dd.stack(parent, { pad, name: 'Section header' }); return dd.text(w, t, 'Title3/Emphasized', 'label', { name: 'Heading' }); };
A.spacer = (c) => { const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'Spacer'; sp.fills = []; sp.resize(1, 1); sp.layoutGrow = 1; sp.layoutSizingHorizontal = 'FILL'; return sp; };
// S3 stacked alert
A.alert = async (S, { title, text, destructive }) => {
  const scr = S.screen;
  const ov = figma.createFrame(); scr.appendChild(ov); ov.layoutPositioning = 'ABSOLUTE';
  ov.resize(375, 667); ov.x = 0; ov.y = 0; ov.name = 'Alert overlay'; ov.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.6 }];
  const a = await dd.inst(ov, dd.C.alert, { Buttons: '2 Stacked' }, { Title: title, Description: text, 'Show description': true, 'Show text field': false, 'Primary Action': destructive, 'Secondary Action': 'Скасувати' });
  a.x = (375 - a.width) / 2; a.y = (667 - a.height) / 2;
  return { a, td: a.findOne(n => n.name === 'Title and Description'), b1: a.findOne(n => n.name.startsWith('Button 1')), b2: a.findOne(n => n.name.startsWith('Button 2')) };
};
A.alertSpec = (al, title, text, destructive, extra) => ({
  focus: [
    { node: al.td, name: 'Alert: заголовок і опис (один елемент)', trait: 'alert', vo: title + ' ' + text },
    { node: al.b1, name: 'Деструктивна дія', trait: 'button', vo: destructive },
    { node: al.b2, name: 'Початковий фокус', trait: 'button', vo: 'Скасувати' },
  ],
});
A.FM = { // mock
  coll: dd.collections[0],
};
