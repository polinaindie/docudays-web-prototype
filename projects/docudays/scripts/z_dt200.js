const X = 2; // 200%
const T = (p, txt, size, style = 'Regular', color = 'label', name) => {
  const t = figma.createText(); p.appendChild(t); t.fontName = { family: 'SF Pro', style }; t.characters = txt; t.fontSize = size;
  dd.fillVar(t, color); t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT'; t.lineHeight = { unit: 'PERCENT', value: 118 }; if (name) t.name = name; return t;
};
const screen = async (short, opts) => {
  const block = dd.block('F', 'US-18 · Dynamic Type 200% · ' + short);
  const scr = figma.createFrame(); block.appendChild(scr); scr.name = 'Screen'; scr.layoutMode = 'VERTICAL'; scr.resize(375, 667);
  scr.primaryAxisSizingMode = 'AUTO'; scr.counterAxisSizingMode = 'FIXED'; scr.minHeight = 667; scr.clipsContent = true;
  scr.setExplicitVariableModeForCollection(dd.col, dd.MODE_IC_DARK); dd.fillVar(scr, 'bg');
  const st = await dd.inst(scr, dd.C.status, { Background: 'False' }); st.layoutSizingHorizontal = 'FILL';
  const c = figma.createFrame(); scr.appendChild(c); c.name = 'Content'; c.layoutMode = 'VERTICAL'; c.fills = [];
  c.layoutSizingHorizontal = 'FILL'; c.layoutSizingVertical = 'HUG'; c.itemSpacing = 20; c.paddingLeft = c.paddingRight = 16; c.paddingTop = 8; c.paddingBottom = 24;
  if (opts.back) { const r = dd.stack(c, { dir: 'H', gap: 4, name: 'Back' }); dd.icon(r, dd.G.back, 17 * X, 'blue'); const bt = T(r, opts.back, 17 * X, 'Regular', 'blue'); bt.layoutSizingHorizontal = 'FILL'; }
  return { block, screen: scr, content: c, opts };
};
const finish = async (S, short, base, extra = []) => {
  if (S.opts.tab) { const tab = await dd.inst(S.screen, dd.C.tab, { Selected: String(S.opts.tab) }, { 'Tab 1 Name': 'Фільми', 'Tab 2 Name': 'Мої фільми', 'Tab 3 Name': 'Налаштування', 'Tab 1 Symbol': dd.G.masks, 'Tab 2 Symbol': dd.G.download, 'Tab 3 Symbol': dd.G.gear, 'Show Tab 4': false, 'Show Tab 5': false }); tab.layoutSizingHorizontal = 'FILL'; }
  else { const hi = await dd.inst(S.screen, dd.C.home, { Device: 'iPhone', Orientation: 'Portrait' }); hi.layoutSizingHorizontal = 'FILL'; }
  const line = figma.createLine(); S.block.appendChild(line); line.resize(375, 0); line.x = 0; line.y = 667;
  line.strokes = [{ type: 'SOLID', color: h.hex('#C2006B') }]; line.strokeWeight = 2; line.dashPattern = [8, 6]; line.name = 'fold';
  const lbl = figma.createText(); S.block.appendChild(lbl); lbl.fontName = { family: 'SF Pro', style: 'Semibold' }; lbl.fontSize = 12; lbl.characters = 'межа екрана iPhone SE · далі прокрутка'; lbl.fills = [{ type: 'SOLID', color: h.hex('#FFFFFF') }]; lbl.x = 8; lbl.y = 651;
  const card = await dd.annotate(S, { us: 'US-18', title: 'Dynamic Type 200% · ' + short, state: 'Найбільший розмір тексту (AX), показано всю довжину прокрутки', focus: [], notes: [
    'Текст не обрізається: клітинки списку стають багаторядковими, підзаголовок переходить під заголовок, шеврон лишається праворуч.',
    'Кнопки на всю ширину, лейбл переноситься на кілька рядків; висота росте (≥ 50 pt).',
    'Порядок фокусу, лейбли й оголошення — як у базовому блоці «' + base + '».',
    'Таб-бар і статус-бар не масштабуються (норма iOS); довге натискання на таб → Large Content Viewer.',
    ...extra,
    'Перевірка: Налаштування → Доступність → Дисплей і розмір тексту → Більший текст, AX5.'] });
  S.block.resize(dd.BLOCK_W, Math.max(S.screen.height, card.height));
};
const row = (p, title, sub) => {
  const r = dd.stack(p, { dir: 'H', gap: 8, pad: [12, 0], name: 'Row · ' + title }); r.counterAxisAlignItems = 'CENTER';
  const col = dd.stack(r, { gap: 4, name: 'Text' }); col.layoutGrow = 1; col.layoutSizingHorizontal = 'FILL';
  T(col, title, 17 * X, 'Regular', 'label'); T(col, sub, 15 * X, 'Regular', 'label2');
  dd.icon(r, dd.G.chevron, 17 * X, 'label2'); dd.sep(p); return r;
};
const btn = (p, label, kind = 'primary') => {
  const b = dd.stack(p, { dir: 'H', pad: [14, 16], name: 'Button · ' + label, fill: kind === 'primary' ? 'blue' : null, radius: 14 });
  b.primaryAxisAlignItems = 'CENTER'; b.minHeight = 50;
  const t = T(b, label, 17 * X, kind === 'primary' ? 'Semibold' : 'Regular', kind === 'primary' ? 'black' : kind === 'destructive' ? 'red' : 'blue'); t.textAlignHorizontal = 'CENTER'; return b;
};
const out = [];
// 1. Catalog
{ const S = await screen('Каталог', { tab: 1 }); const c = S.content;
  T(c, 'Фільми', 34 * 1.6, 'Bold');
  const sf = dd.stack(c, { dir: 'H', gap: 8, pad: [12, 12], name: 'Search', fill: 'fill', radius: 12 }); dd.icon(sf, dd.G.search, 17 * X, 'label2'); const st = T(sf, 'Пошук фільму за назвою', 17 * X, 'Regular', 'label2'); st.layoutSizingHorizontal = 'FILL'; dd.icon(sf, dd.G.mic, 17 * X, 'label2');
  T(c, 'Добірки', 20 * X, 'Semibold');
  const l1 = dd.stack(c, { gap: 0, name: 'List' }); row(l1, 'Короткий метр, блок 2', 'Добірка · 5 фільмів · 1 год 10 хв · завантажено 2 з 5');
  T(c, 'Усі фільми', 20 * X, 'Semibold');
  const l2 = dd.stack(c, { gap: 0, name: 'List' }); row(l2, 'Береги світло', 'Повний метр · 1 год 32 хв · завантажено'); row(l2, 'Вода пам\'ятає', 'Повний метр · 1 год 18 хв · не завантажено');
  await finish(S, 'Каталог', 'US-02 · Каталог · За замовчуванням', ['Заголовки розділів лишаються heading для ротора — при великому тексті це головний спосіб швидко перейти до «Усі фільми».']); out.push(S.block.name + ' ' + Math.round(S.screen.height)); }
// 2. Profile
{ const f = dd.film('Береги світло'); const S = await screen('Профіль фільму', { tab: 1, back: 'Фільми' }); const c = S.content;
  T(c, f.t, 28 * 1.8, 'Bold'); T(c, 'Звукоопис не завантажено · 48 МБ', 17 * X, 'Regular', 'label2'); btn(c, 'Завантажити звукоопис, 48 МБ');
  T(c, 'Фільм про родину, що лишається в прифронтовому місті, щоб берегти світло для сусідів.', 17 * X);
  for (const s of ['Режисер: ' + f.dir, 'Країна: ' + f.country, 'Рік: ' + f.year, 'Тривалість: 1 год 32 хв']) T(c, s, 15 * X);
  await finish(S, 'Профіль фільму', 'US-04 · Профіль фільму · Не завантажено', ['Головна кнопка лишається 3-м фокусом і видима без прокрутки.']); out.push(S.block.name + ' ' + Math.round(S.screen.height)); }
// 3. Readiness
{ const S = await screen('Готовність', { back: 'Береги світло' }); const c = S.content;
  T(c, 'Все готово до перегляду', 28 * 1.8, 'Bold');
  const items = [[dd.G.download, 'Звукоопис', 'завантажено, 48 МБ', 'green'], [dd.G.mic, 'Мікрофон', 'дозволено', 'green'], [dd.G.headphones, 'Навушники', 'підключено AirPods Pro', 'green'], [dd.G.wifi, 'Інтернет у залі', 'не потрібен', 'green'], [dd.G.moon, 'Не турбувати', 'Порада: увімкніть, щоб дзвінки не переривали звукоопис', 'label2']];
  for (const [g, t, v, col] of items) { const r = dd.stack(c, { gap: 4, name: 'Check · ' + t }); const hr = dd.stack(r, { dir: 'H', gap: 10, name: 'Head' }); dd.icon(hr, g, 17 * X, col); const tt = T(hr, t, 17 * X, 'Semibold'); tt.layoutSizingHorizontal = 'FILL'; T(r, v, 17 * X, 'Regular', 'label2'); }
  btn(c, 'Я в залі: почати синхронізацію');
  await finish(S, 'Готовність', 'US-07 · Готовність · Все готово', ['Пункт чекліста: іконка і назва в один рядок, значення — під ними на всю ширину (вертикальна розкладка AX).', 'Головна кнопка після прокрутки — порядок з AC3 (після чекліста).']); out.push(S.block.name + ' ' + Math.round(S.screen.height)); }
// 4. Viewing
{ const S = await screen('Перегляд', {}); const c = S.content;
  T(c, 'Береги світло', 28 * 1.8, 'Bold'); T(c, 'Синхронізовано, 34 хв з 92', 17 * X, 'Regular', 'label2'); T(c, 'Звукоопис грає. Можна заблокувати телефон', 17 * X, 'Regular', 'label2');
  btn(c, 'Пауза'); btn(c, 'Синхронізувати знову', 'secondary'); btn(c, 'Завершити перегляд', 'secondary');
  await finish(S, 'Перегляд', 'US-10 · Перегляд · Грає', ['Кнопки йдуть одна під одною в потоці (не прибиті до низу), щоб не перекривати статус.']); out.push(S.block.name + ' ' + Math.round(S.screen.height)); }
dd.fitSection(dd.section('F'));
return out;
