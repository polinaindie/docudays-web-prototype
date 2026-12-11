// Спільні хелпери сценаріїв 1–4 і 9 (секції «Сценарій N · …»; нова — на y = 7500 + (N-1)*2600, існуюча — на своєму місці).
// Запуск: scripts/v2/S19_run.sh scripts/v2/S<N>_<slug>.js  (додає цей файл, потім run.sh — lib.js + dd.init()).
const F = {};
F.COL = { main: '#C2006B', alt: '#8E8E93', back: '#0A84FF' };
F.STEP = 375 + 240; F.ROW = 667 + 260; F.X0 = 80; F.Y0 = 200;
F.ink = (hex) => [{ type: 'SOLID', color: h.hex(hex) }];

F.txt = (parent, chars, { size = 14, style = 'Regular', color = '#111111', w = null, x = 0, y = 0, align = 'LEFT', name = null } = {}) => {
  const t = figma.createText(); parent.appendChild(t);
  t.fontName = { family: 'SF Pro', style }; t.fontSize = size; t.characters = chars; t.fills = F.ink(color);
  if (w) { t.textAutoResize = 'HEIGHT'; t.resize(w, t.height); } else t.textAutoResize = 'WIDTH_AND_HEIGHT';
  t.textAlignHorizontal = align; t.x = x; t.y = y; if (name) t.name = name;
  return t;
};

// Блоки з секцій A–E за точною назвою
F._secs = null;
F.block = (name) => {
  F._secs = F._secs || dd.page.children.filter(s => s.type === 'SECTION' && /^[A-E] · /.test(s.name));
  for (const s of F._secs) { const b = s.children.find(c => c.name === name); if (b) return b; }
  throw new Error('block not found: ' + name);
};

// Секція сценарію (ідемпотентно: стару з такою назвою видаляємо)
F.begin = (n, title, desc) => {
  const name = `Сценарій ${n} · ${title}`;
  let x = 0, y = 7500 + (n - 1) * 2600;   // позиція за замовчуванням; існуючу секцію перестворюємо на її місці
  for (const old of dd.page.children.filter(c => c.type === 'SECTION' && c.name === name)) { x = old.x; y = old.y; old.remove(); }
  const s = figma.createSection(); s.name = name; dd.page.appendChild(s);
  s.x = x; s.y = y; s.resizeWithoutConstraints(3000, 2400);
  F.txt(s, name, { size: 32, style: 'Bold', x: 80, y: 60, name: 'Title' });
  F.txt(s, desc, { size: 16, w: 1800, x: 80, y: 108, name: 'Description' });
  F.sec = s; F.n = 0;
  return s;
};

// Крок = рамка з копією Screen і підписами. col/row — сітка; dx/dy — зсув у px.
F.step = (blockName, col, row, { caption = null, note = null, dx = 0, dy = 0 } = {}) => {
  const s = F.sec;
  const fr = figma.createFrame(); s.appendChild(fr);
  fr.fills = []; fr.clipsContent = false;
  fr.x = F.X0 + col * F.STEP + dx; fr.y = F.Y0 + row * F.ROW + dy;
  const scr = F.block(blockName).children.find(c => c.name === 'Screen').clone();
  fr.appendChild(scr); scr.x = 0; scr.y = 0;
  // нумеровані позначки порядку фокуса VoiceOver (шар «Focus badges» блоку) — поверх екрана
  const fb = F.block(blockName).children.find(c => c.name === 'Focus badges');
  if (fb) { const k = fb.clone(); fr.appendChild(k); k.x = 0; k.y = 0; }
  let y = Math.max(667, scr.height) + 12;   // високий екран (прокручений профіль): підпис під ним, не поверх
  const t1 = F.txt(fr, caption || blockName, { size: 14, style: 'Semibold', w: 375, y, name: 'Caption' }); y += t1.height + 4;
  if (note) { const t2 = F.txt(fr, note, { size: 12, color: '#8E8E93', w: 375, y, name: 'Note' }); y += t2.height; }
  fr.resize(375, y);
  fr.name = `${++F.n} · ${caption || blockName}`;
  return { fr, scr, x: fr.x, y: fr.y, w: 375, h: y, sh: 667 };
};

// Не екран, а точка входу (пігулка)
F.pill = (text, x, y, w = 260) => {
  const fr = figma.createFrame(); F.sec.appendChild(fr);
  fr.layoutMode = 'HORIZONTAL'; fr.primaryAxisSizingMode = 'FIXED'; fr.counterAxisSizingMode = 'AUTO';
  fr.resize(w, 40); fr.paddingLeft = fr.paddingRight = 16; fr.paddingTop = fr.paddingBottom = 10;
  fr.cornerRadius = 22; fr.fills = F.ink('#F2F2F7'); fr.strokes = F.ink('#8E8E93'); fr.strokeWeight = 1; fr.dashPattern = [6, 4];
  fr.primaryAxisAlignItems = 'CENTER';
  const t = F.txt(fr, text, { size: 14, style: 'Semibold', align: 'CENTER' }); t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT';
  fr.x = x; fr.y = y; fr.name = 'Вхід · ' + text;
  return { fr, scr: fr, x, y, w, h: fr.height, sh: fr.height };
};

// Точка на краю кроку. side: r|l (по висоті екрана) | t|b (b — під підписами); f — частка вздовж краю
F.pt = (n, side, f = 0.5) => {
  if (side === 'r') return [n.x + n.w, n.y + n.sh * f];
  if (side === 'l') return [n.x, n.y + n.sh * f];
  if (side === 't') return [n.x + n.w * f, n.y];
  return [n.x + n.w * f, n.y + n.h];
};

// Ламана стрілка зі стилем dd.arrow. opts: {label, kind:'main'|'alt'|'back', a, b, fa, fb, stub, lane, at:'first'|'mid'|'last'|index, lx, ly, lw}
F.link = (A, B, o = {}) => {
  const a = o.a || 'r', b = o.b || (a === 'r' ? 'l' : a === 'l' ? 'r' : a === 'b' ? 't' : 'b');
  const p1 = F.pt(A, a, o.fa ?? 0.5), p2 = F.pt(B, b, o.fb ?? 0.5);
  const H = s => s === 'r' || s === 'l';
  let pts;
  if (H(a) && H(b)) {
    const mx = o.lane ?? (p1[0] + p2[0]) / 2;
    pts = Math.abs(p1[1] - p2[1]) < 0.5 ? [p1, p2] : [p1, [mx, p1[1]], [mx, p2[1]], p2];
  } else if (!H(a) && !H(b)) {
    const my = o.lane ?? (p1[1] + p2[1]) / 2;
    pts = Math.abs(p1[0] - p2[0]) < 0.5 ? [p1, p2] : [p1, [p1[0], my], [p2[0], my], p2];
  } else if (H(a)) pts = [p1, [p2[0], p1[1]], p2];
  else pts = [p1, [p1[0], p2[1]], p2];
  if (o.stub) pts = [[p2[0], p2[1] - o.stub], p2];   // короткий «хвіст» над кроком B, коли довга стрілка перетнула б інші кадри
  const col = F.COL[o.kind || 'main'];
  const s = F.sec;
  const v = figma.createVector(); s.appendChild(v); v.name = 'Arrow' + (o.label ? ' · ' + o.label : '');
  const minx = Math.min(...pts.map(p => p[0])), miny = Math.min(...pts.map(p => p[1]));
  v.vectorPaths = [{ windingRule: 'NONE', data: pts.map((p, i) => (i ? 'L ' : 'M ') + (p[0] - minx) + ' ' + (p[1] - miny)).join(' ') }];
  v.x = minx; v.y = miny;
  v.strokes = F.ink(col); v.strokeWeight = 3; v.strokeJoin = 'ROUND';
  const vn = JSON.parse(JSON.stringify(v.vectorNetwork));
  vn.vertices[vn.vertices.length - 1].strokeCap = 'ARROW_LINES';
  v.vectorNetwork = vn;
  if (o.label) {
    const segs = pts.slice(1).map((p, i) => [pts[i], p]);
    let k = o.at === 'first' ? 0 : o.at === 'last' ? segs.length - 1 : typeof o.at === 'number' ? o.at
      : segs.reduce((bi, sg, i) => (Math.hypot(sg[1][0] - sg[0][0], sg[1][1] - sg[0][1]) > Math.hypot(segs[bi][1][0] - segs[bi][0][0], segs[bi][1][1] - segs[bi][0][1]) ? i : bi), 0);
    const [q1, q2] = segs[Math.min(k, segs.length - 1)];   // пряма стрілка має лише один відрізок
    const horiz = Math.abs(q1[1] - q2[1]) < 0.5;
    const w = o.lw || (horiz ? Math.max(140, Math.min(210, Math.abs(q2[0] - q1[0]) - 16)) : 170);
    const left = o.ls === 'l';
    const t = F.txt(s, o.label, { size: 14, style: 'Semibold', color: col, w, align: horiz ? 'CENTER' : left ? 'RIGHT' : 'LEFT', name: 'Arrow label' });
    if (horiz) { t.x = (q1[0] + q2[0]) / 2 - w / 2; t.y = o.ls === 'below' ? q1[1] + 8 : q1[1] - t.height - 8; }
    else { t.x = left ? q1[0] - 10 - w : q1[0] + 10; t.y = (q1[1] + q2[1]) / 2 - t.height / 2; }
    if (o.lx) t.x += o.lx; if (o.ly) t.y += o.ly;
  }
  F.arrows = (F.arrows || 0) + 1;
  return v;
};

F.end = () => {
  const s = F.sec; let r = 0, b = 0;
  const d = s.children.find(c => c.name === 'Description');
  for (const c of s.children) if (c !== d && c.name !== 'Title') r = Math.max(r, c.x + c.width);
  d.resize(Math.max(900, r - 80), d.height);
  for (const c of s.children) { r = Math.max(r, c.x + c.width); b = Math.max(b, c.y + c.height); }
  s.resizeWithoutConstraints(r + 120, Math.min(2600, b + 100));
  const steps = s.children.filter(c => c.type === 'FRAME' && c.findOne(n => n.name === 'Screen')).length;
  return { section: s.name, id: s.id, steps, arrows: F.arrows || 0, w: s.width, h: s.height, overflow: b + 100 > 2600 };
};
