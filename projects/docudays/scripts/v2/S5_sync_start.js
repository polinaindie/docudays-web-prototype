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
// Сценарій 5 · Синхронізація на початку (y = 7500 + 4*2600)
F.start(5, 'Синхронізація на початку',
  'Людина в залі чи вдома на DOCU/SPACE вставила навушник і натиснула «Увімкнути звукоопис» — телефон сам знаходить, де йде фільм. ' +
  'Перший раз — картка «Підготовка до сеансу»: 4 дотики до «Почати синхронізацію». Далі — 1 дотик, решту робить телефон. У залі — «2000 метрів до Андріївки».');
// головний шлях
await F.put('dl', 'Завантажені · Фільми і добірки', 0, 0, 'Завантажені · Фільми і добірки', 'Дія рядка «Увімкнути звукоопис» (або кнопка в профілі фільму)');
await F.put('prep', 'Підготовка до сеансу · Перед синхронізацією', 1, 0, 'Підготовка до сеансу · Перед синхронізацією', 'Лише перший раз. Фокус на заголовку');
await F.put('mic', 'Підготовка до сеансу · Системний запит мікрофона', 2, 0, 'Підготовка до сеансу · Системний запит мікрофона', 'Справжній запит iOS');
await F.put('micok', 'Підготовка до сеансу · Мікрофон дозволено', 3, 0, 'Підготовка до сеансу · Мікрофон дозволено', 'VO: «Мікрофон дозволено». На макеті кнопка «Готово», у цьому шляху — «Почати синхронізацію»');
await F.put('check', 'Підготовка до сеансу · Перевірка звуку', 4, 0, 'Підготовка до сеансу · Перевірка звуку', 'VO: «голос у лівому, потім у правому навушнику». Кінець — сигнал Завершення');
await F.put('listen', 'Синхронізація · Слухаю фільм', 5, 0, 'Синхронізація · Слухаю фільм', 'Фокус на статусі. Пульс кожні 30 с (тихий звук, без вібрації)');
await F.put('found', 'Синхронізація · Фільм знайдено', 7, 0, 'Синхронізація · Фільм знайдено', 'Сигнал Успіх (звук + вібрація). Через 2,5 с — перегляд');
await F.put('play', 'Перегляд · Грає', 8, 0, 'Перегляд · Грає', 'Звукоопис грає в навушнику. Телефон можна заблокувати');
// гілки
await F.put('hpA', 'Увімкнути звукоопис · Alert: навушники', 0, 1, 'Alert: навушники', '«Підключено» → перевірка ще раз; «Скасувати» → лишаємось у «Завантажених»');
await F.put('micNo', 'Підготовка до сеансу · Мікрофон заборонено', 2, 1, 'Підготовка до сеансу · Мікрофон заборонено', 'VO: «Мікрофон заборонено. Його можна увімкнути в Налаштуваннях телефону»');
await F.put('micA', 'Увімкнути звукоопис · Alert: мікрофон заборонено', 3, 1, 'Alert: мікрофон заборонено', '«Відкрити Налаштування» → Налаштування iOS; «Скасувати» → «Завантажені»');
await F.put('nohp', "Синхронізація · Навушник від'єднано", 4, 1, 'Синхронізація · Навушник від\'єднано', 'Лише вібрація, без звуку в динамік. Слухання на паузі');
await F.put('noisy', 'Синхронізація · Надто шумно', 6, 1, 'Синхронізація · Надто шумно', 'Показується, якщо за стандартний час (≈10 с) збігу не було: ще ≈10 с, далі успіх або помилка. Без сигналу');
await F.put('long', 'Синхронізація · Помилка', 7, 1, 'Синхронізація · Помилка', 'Сигнал Проблема. Кнопки «Синхронізувати знову» і «Завершити сеанс». VO: «'+'Не вдалося синхронізуватися. Можливо, фільм ще не почався: запустіть синхронізацію, коли він почнеться. Також підніміть телефон вище, мікрофоном до екрана'+'»');
await F.put('dl2', 'Завантажені · Фільми і добірки', 9, 1, 'Завантажені', 'Зал закрито. Обрати потрібний фільм і знову «Увімкнути звукоопис»');

// головний шлях
F.h('dl', 'prep', 'Тап «Увімкнути звукоопис» (перший раз)');
F.h('prep', 'mic', 'Тап «Дозволити мікрофон»');
F.h('mic', 'micok', '«Дозволити»');
F.h('micok', 'check', 'Тап «Перевірити звук, 10 с»');
F.h('check', 'listen', 'Тап «Почати синхронізацію»');
F.h('listen', 'found', 'Телефон почув фільм і знайшов місце');
F.h('found', 'play', '≈2,5 с, сам');
F.bridge('dl', 'listen', 'Наступні рази: 1 дотик «Увімкнути звукоопис» — одразу синхронізація', 'main', { top: true, fx: 0.5, tx: 0.5, lane: 172 });
// alert-и перед залом
F.v('dl', 'hpA', 'Навушників немає', 'branch', { fx: 0.35 });
F.v('hpA', 'listen', '«Підключено» → синхронізація', 'back', { fx: 0.85, tx: 0.04, lane: 985 });
F.v('mic', 'micNo', '«Не дозволяти»', 'branch', { fx: 0.5 });
F.h('micNo', 'micA', 'Тап «Почати синхронізацію»', 'branch');
// проблеми під час синхронізації
F.v('listen', 'nohp', 'Навушник випав · лише вібрація', 'branch', { fx: 0.2, tx: 0.95, lane: 1045, at: 'end', w: 140 });
F.v('nohp', 'listen', 'Підключили навушник → тап «Синхронізувати знову» → слухаю фільм', 'back', { fx: 0.6, tx: 0.14, lane: 1010, left: true, w: 220, dy: 30 });
F.v('listen', 'noisy', '≈10 с без збігу · шумно', 'branch', { fx: 0.75, tx: 0.3, lane: 1075 });
F.v('listen', 'long', 'Збігу немає ≈20 с · Проблема', 'branch', { fx: 0.35, tx: 0.3, lane: 1045, dy: -46, w: 160 });
F.v('noisy', 'found', 'Почув фільм', 'back', { fx: 0.9, tx: 0.2, lane: 1160, w: 100 });
F.h('noisy', 'long', 'Ще ≈10 с без збігу · Проблема', 'branch');
F.h('long', 'dl2', 'Тап «Завершити сеанс» → «Сеанс завершено» → «До завантажених»', 'branch');
F.v('long', 'listen', 'Тап «Синхронізувати знову»', 'back', { fx: 0.8, tx: 0.6, lane: 1120, w: 150 });
return F.finish();
