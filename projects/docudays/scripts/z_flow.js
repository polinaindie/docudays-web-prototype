const s = dd.section('0');
const old = s.findChild(n => n.name === 'Карта флоу'); if (old) old.remove();
const ink = h.hex('#111111'), mute = h.hex('#555555'), mag = h.hex('#C2006B');
const f = figma.createFrame(); s.appendChild(f); f.name = 'Карта флоу'; f.x = 120; f.y = 2900;
f.layoutMode = 'VERTICAL'; f.resize(1640, 100); f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'FIXED';
f.itemSpacing = 28; f.paddingTop = f.paddingBottom = f.paddingLeft = f.paddingRight = 32; f.cornerRadius = 20; f.fills = [{ type: 'SOLID', color: h.hex('#FFFFFF') }];
const T = (p, txt, size, style = 'Regular', color = ink) => { const t = figma.createText(); p.appendChild(t); t.fontName = { family: 'SF Pro', style }; t.characters = txt; t.fontSize = size; t.fills = [{ type: 'SOLID', color }]; return t; };
T(f, 'Карта флоу', 28, 'Bold');
const chain = (label, steps, note) => {
  const w = figma.createFrame(); f.appendChild(w); w.layoutMode = 'VERTICAL'; w.itemSpacing = 10; w.fills = []; w.layoutSizingHorizontal = 'FILL'; w.layoutSizingVertical = 'HUG';
  T(w, label, 14, 'Semibold', mag);
  const r = figma.createFrame(); w.appendChild(r); r.layoutMode = 'HORIZONTAL'; r.itemSpacing = 10; r.counterAxisAlignItems = 'CENTER'; r.fills = []; r.layoutSizingHorizontal = 'FILL'; r.layoutSizingVertical = 'HUG'; r.layoutWrap = 'WRAP'; r.counterAxisSpacing = 10;
  steps.forEach((st, i) => {
    if (i) T(r, '→', 22, 'Regular', mute);
    const b = figma.createFrame(); r.appendChild(b); b.layoutMode = 'VERTICAL'; b.paddingTop = b.paddingBottom = 10; b.paddingLeft = b.paddingRight = 14; b.cornerRadius = 10;
    b.fills = [{ type: 'SOLID', color: h.hex(st[2] ? '#1C1C1E' : '#F2F2F7') }]; b.layoutSizingHorizontal = 'HUG'; b.layoutSizingVertical = 'HUG'; b.itemSpacing = 2;
    T(b, st[0], 15, 'Semibold', st[2] ? h.hex('#FFFFFF') : ink); T(b, st[1], 12, 'Regular', st[2] ? h.hex('#C7C7CC') : mute);
  });
  if (note) T(w, note, 13, 'Regular', mute);
};
chain('Головний шлях: удома → у залі', [['Привітання', 'US-01 · лише 1-й запуск'], ['Каталог', 'US-02 · таб «Фільми»'], ['Профіль фільму', 'US-04/05 · завантажити'], ['Готовність', 'US-07 · мікрофон, навушники'], ['Синхронізація', 'US-09 · у залі', 1], ['Перегляд', 'US-10 · можна блокувати', 1], ['Перегляд завершено', 'US-14']], '≤ 4 дії від першого запуску до старту завантаження (US-01 AC10).');
chain('Швидкий старт у залі (≤ 3 дії)', [['Мої фільми', 'US-08 · стартовий таб'], ['Custom action «Почати синхронізацію»', 'або профіль → Готовність'], ['Синхронізація', 'US-09', 1], ['Перегляд', 'US-10', 1]]);
chain('Добірка', [['Каталог → Профіль добірки', 'US-06 · завантажити всі'], ['Готовність', 'з 1-го готового фільму'], ['Перегляд добірки', 'US-13 · фільм N з M', 1], ['Фільм завершено → чекаю наступний', 'авто-перехід', 1], ['Перегляд завершено', 'US-14']]);
chain('Перерви і збої (стани екрана Перегляд)', [['Втрата синхронізації', 'US-11 · авто → тихий звук', 1], ['Не вдалося', 'фокус на «Синхронізувати знову»', 1], ['Тривога / вихід', 'US-12 · сеанс на паузі'], ['Мої фільми: «Продовжити перегляд»', 'перший елемент'], ['Синхронізація', 'з будь-якого місця', 1]]);
chain('Інші входи', [['Пошук', 'US-03 · з каталогу'], ['Профіль / Готовність', 'автозавантаження'], ['Налаштування', 'US-15 · мова, інструкція, пам\'ять']], 'Темні плитки — екрани в залі (без навбару і таб-бару, мінімальна яскравість).');
dd.fitSection(s); return 'ok';
