// ===== flow helper (сценарії 5–8): секція + копії Screen + стрілки =====
const F = { X0: 80, STEP: 615, W: 375, H: 667, ROWS: [200, 1187], n: {}, arrows: 0, screens: 0 };
F.PB = F.ROWS.map(y => y + F.H + 100);          // y під підписами рядка — звідси виходять / сюди входять вертикальні стрілки
F.COL = { main: '#C2006B', branch: '#8E8E93', back: '#0A84FF' };
F.text = (chars, size, style, hex, x, y, w, align = 'LEFT') => {
  const t = figma.createText(); F.s.appendChild(t);
  t.fontName = { family: 'SF Pro', style }; t.fontSize = size; t.characters = chars;
  t.fills = h.solid(hex); t.resize(w, 20); t.textAutoResize = 'HEIGHT'; t.textAlignHorizontal = align;
  t.x = x; t.y = y; return t;
};
F.start = (N, title, desc) => {
  const name = `Сценарій ${N} · ${title}`;
  let x = 0, y = 7500 + (N - 1) * 2600;           // позиція за замовчуванням; існуючу секцію перестворюємо на її місці
  for (const old of dd.page.children.filter(n => n.type === 'SECTION' && n.name === name)) { x = old.x; y = old.y; old.remove(); }
  const s = figma.createSection(); s.name = name; dd.page.appendChild(s);
  s.x = x; s.y = y; s.resizeWithoutConstraints(2000, 2200);
  F.s = s;
  const t = F.text(name, 32, 'Bold', '#111111', 80, 60, 1600); t.name = 'Заголовок';
  const d = F.text(desc, 16, 'Regular', '#111111', 80, t.y + t.height + 8, 1150); d.name = 'Опис';
  return s;
};
// копія Screen блоку + підписи
// блоки з секцій A–E — за точною назвою (id змінюються при перебудові секцій)
F._secs = null;
F.block = (name) => {
  F._secs = F._secs || dd.page.children.filter(s => s.type === 'SECTION' && /^[A-E] · /.test(s.name));
  for (const s of F._secs) { const b = s.children.find(c => c.name === name); if (b) return b; }
  throw new Error('block not found: ' + name);
};
F.put = async (key, blockName, col, row, cap, sub) => {
  const b = F.block(blockName);
  const scr = b.children.find(c => c.name === 'Screen');
  const c = scr.clone(); F.s.appendChild(c);
  c.x = F.X0 + col * F.STEP; c.y = F.ROWS[row]; c.name = cap;
  // нумеровані позначки порядку фокуса VoiceOver — поверх екрана
  const fb = b.children.find(x => x.name === 'Focus badges');
  if (fb) { const k = fb.clone(); F.s.appendChild(k); k.x = c.x; k.y = c.y; k.name = 'Focus badges · ' + cap; }
  const t1 = F.text(cap, 14, 'Semibold', '#111111', c.x, c.y + F.H + 12, F.W); t1.name = 'Підпис';
  if (sub) { const t2 = F.text(sub, 12, 'Regular', '#8E8E93', c.x, t1.y + t1.height + 4, F.W); t2.name = 'VoiceOver / сигнал'; }
  F.n[key] = { node: c, col, row, x: c.x, y: c.y };
  F.screens++;
  return c;
};
// сусіди в рядку — стандартна dd.arrow
F.h = (a, b, label, kind = 'main') => {
  F.arrows++;
  const v = dd.arrow(F.n[a].node, F.n[b].node, { label, side: 'h', color: F.COL[kind], parent: F.s });
  // dd.arrow фіксує висоту підпису 20 px — багаторядковий підпис наповзає на лінію; підрощуємо вгору
  const t = F.s.children[F.s.children.length - 1];
  if (label && t.type === 'TEXT') { t.textAutoResize = 'HEIGHT'; t.y = v.y - t.height - 8; }
  return v;
};
// довільна ламана тим самим стилем, що dd.arrow (для обходів і кількох стрілок з одного екрана)
F.path = (pts, label, kind, L = {}) => {
  pts = pts.filter((p, i) => !i || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
  const col = h.hex(F.COL[kind]);
  const v = figma.createVector(); F.s.appendChild(v); v.name = 'Arrow' + (label ? ' · ' + label : '');
  const minx = Math.min(...pts.map(p => p[0])), miny = Math.min(...pts.map(p => p[1]));
  v.vectorPaths = [{ windingRule: 'NONE', data: pts.map((p, i) => (i ? 'L ' : 'M ') + (p[0] - minx) + ' ' + (p[1] - miny)).join(' ') }];
  v.x = minx; v.y = miny;
  v.strokes = [{ type: 'SOLID', color: col }]; v.strokeWeight = 3; v.strokeJoin = 'ROUND';
  const vn = JSON.parse(JSON.stringify(v.vectorNetwork));
  vn.vertices[vn.vertices.length - 1].strokeCap = 'ARROW_LINES';
  v.vectorNetwork = vn;
  if (label) {
    const t = F.text(label, 14, 'Semibold', F.COL[kind], 0, 0, L.w || 170, L.align || 'LEFT'); t.name = 'Arrow label';
    t.x = L.x; t.y = L.cy != null ? L.cy - t.height / 2 : L.y;
  }
  F.arrows++;
  return v;
};
// між рядками: a → b, вихід у точці fx ширини a, вхід у точці tx ширини b, горизонталь на висоті lane
// label: 'out' — біля вертикалі з боку рядка 1 (за замовчуванням), 'start' / 'end' — біля першої / останньої вертикалі
F.v = (a, b, label, kind, o = {}) => {
  const A = F.n[a], B = F.n[b];
  const down = B.row > A.row;
  const fx = o.fx ?? 0.5, tx = o.tx ?? fx;
  const sx = A.x + fx * F.W, ex = B.x + tx * F.W;
  const sy = down ? F.PB[A.row] : A.y, ey = down ? B.y : F.PB[B.row];
  const lane = o.lane ?? (sy + ey) / 2;
  const pts = sx === ex ? [[sx, sy], [ex, ey]] : [[sx, sy], [sx, lane], [ex, lane], [ex, ey]];
  let at = o.at || (sx === ex ? 'start' : (down ? 'end' : 'start'));
  const lx = at === 'start' ? sx : ex;
  const y0 = at === 'start' ? (sx === ex ? sy : sy) : (sx === ex ? sy : lane);
  const y1 = at === 'start' ? (sx === ex ? ey : lane) : ey;
  const L = { x: (o.left ? lx - 8 - (o.w || 170) : lx + 10), cy: (y0 + y1) / 2 + (o.dy || 0), w: o.w, align: o.left ? 'RIGHT' : 'LEFT' };
  return F.path(pts, label, kind, L);
};
// обхід під рядком (або над ним: o.top) — коли між екранами інші екрани
F.bridge = (a, b, label, kind, o = {}) => {
  const A = F.n[a], B = F.n[b];
  const sx = A.x + (o.fx ?? 0.5) * F.W, ex = B.x + (o.tx ?? 0.5) * F.W;
  if (o.top) {
    const y = A.y, lane = o.lane ?? A.y - 28;
    return F.path([[sx, y], [sx, lane], [ex, lane], [ex, y]], label, kind, { x: (sx + ex) / 2 - 200, y: lane - 46, w: 400, align: 'CENTER' });
  }
  const y = F.PB[A.row], lane = o.lane;
  return F.path([[sx, y], [sx, lane], [ex, lane], [ex, y]], label, kind, { x: Math.min(sx, ex) + 16, y: lane + 6, w: Math.abs(ex - sx) - 32, align: 'CENTER' });
};
F.finish = () => {
  let r = 0, b = 0;
  for (const c of F.s.children) { r = Math.max(r, c.x + c.width); b = Math.max(b, c.y + c.height); }
  F.s.resizeWithoutConstraints(Math.ceil(r + 120), Math.ceil(b + 100));
  return { section: F.s.id, name: F.s.name, screens: F.screens, arrows: F.arrows, w: F.s.width, h: F.s.height };
};
// ==== body ====
// Сценарій 7 · Після фільму (y = 7500 + 6*2600)
F.start(7, 'Після фільму',
  'Фільм скінчився — сигнал Завершення і «Перегляд завершено». Окремий фільм: звільнити місце — 2 дотики, до «Завантажених» — 1 («До завантажених фільмів», фокус на першому рядку). ' +
  'Добірка (нижній рядок): наступний фільм вмикається сам через 10 с (кнопка з таймером) або раніше — тапом «Наступний фільм»; якщо його не завантажено — «Завантажити всю добірку» одним дотиком.');
// окремий фільм
await F.put('play', 'Перегляд · Грає', 0, 0, 'Перегляд · Грає', 'Окремий фільм');
await F.put('done', 'Перегляд завершено · Окремий фільм', 1, 0, 'Перегляд завершено · Окремий фільм', 'VO: «Перегляд завершено». Сигнал Завершення (акорд + довга вібрація). Мікрофон вимкнено');
await F.put('del', 'Перегляд завершено · Видалити звукоопис?', 2, 0, 'Перегляд завершено · Видалити звукоопис?', 'Alert-підтвердження');
await F.put('deleted', 'Перегляд завершено · Видалено', 3, 0, 'Перегляд завершено · Видалено', 'Кнопка видалення зникла, фокус на статусі');
await F.put('dl', 'Завантажені · Фільми і добірки', 4, 0, 'Завантажені', '«До завантажених фільмів» веде на вкладку «Завантажені», фокус на першому рядку. Після видалення цього фільму тут уже немає');
// добірка
await F.put('cplay', 'Перегляд добірки · Грає', 0, 1, 'Перегляд добірки · Грає', 'Фільм N з M у добірці');
await F.put('cend', 'Перегляд добірки · Фільм завершено', 1, 1, 'Перегляд добірки · Фільм завершено', 'Сигнал Завершення. Через 10 с наступний фільм почнеться сам; фокус на «Наступний фільм»');
await F.put('csync', 'Синхронізація · Слухаю фільм', 2, 1, 'Синхронізація · Слухаю фільм', 'Після «Наступний фільм» телефон слухає зал: Успіх лише коли фільм почуто');
await F.put('cnext', 'Перегляд добірки · Грає', 3, 1, 'Перегляд добірки · Грає наступний', 'Успіх. Назва: «Фільм N з M в добірці»');
await F.put('cdone', 'Перегляд завершено · Добірка', 4, 1, 'Перегляд завершено · Добірка', 'Сигнал Завершення. Наступного разу добірка почнеться з першого фільму');
await F.put('cmiss', 'Перегляд добірки · Звукоопису немає', 5, 1, 'Перегляд добірки · Звукоопису немає', 'Сигнал Проблема. Одразу кнопка «Завантажити всю добірку»');
await F.put('cdl', 'Перегляд добірки · Завантажується звукоопис', 6, 1, 'Перегляд добірки · Завантажується звукоопис', 'Відсотки голосом не оголошуються; готово — екран «Слухаю фільм»');

F.h('play', 'done', 'Фільм дійшов до кінця · Завершення');
F.h('done', 'del', 'Тап «Видалити звукоопис, звільнить N МБ»');
F.h('del', 'deleted', 'Тап «Видалити звукоопис»');
F.h('deleted', 'dl', 'Тап «До завантажених фільмів»');
F.bridge('done', 'dl', 'Головна кнопка: «До завантажених фільмів» (звукоопис лишається)', 'branch', { fx: 0.7, tx: 0.5, lane: 1050 });
F.bridge('del', 'done', '«Скасувати»', 'back', { fx: 0.3, tx: 0.4, lane: 1005 });

F.h('cplay', 'cend', 'Фільм добірки скінчився · Завершення');
F.h('cend', 'csync', 'Тап або ≈10 с без дії: сам');
F.h('csync', 'cnext', 'Фільм почуто · Успіх');
F.h('cnext', 'cdone', 'Останній фільм скінчився · Завершення');
F.bridge('csync', 'cmiss', 'Наступний не завантажено · Проблема', 'branch', { fx: 0.7, tx: 0.3, lane: 2010 });
F.h('cmiss', 'cdl', 'Тап «Завантажити всю добірку, N МБ»', 'branch');
F.bridge('cdl', 'cnext', 'Звукоопис завантажено · «Слухаю фільм» · Успіх', 'branch', { fx: 0.5, tx: 0.7, lane: 2070 });
return F.finish();
