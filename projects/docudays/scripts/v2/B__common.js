// ===== section B common (prepended by scripts/v2/B_run.sh) =====
// Source of truth: app/Docudays.swiftpm/Screens/B/*, Core/Components.swift, Core/AppStore.swift
const B = {};

// ---- Fmt (Core/Models.swift) ----
B.plural = (n, one, few, many) => { const a = n % 10, b = n % 100; if (a === 1 && b !== 11) return one; if (a >= 2 && a <= 4 && !(b >= 12 && b <= 14)) return few; return many; };
B.short = (m) => m >= 60 ? `${Math.floor(m / 60)} год ${m % 60} хв` : `${m} хв`;
B.voice = (m) => { const hh = Math.floor(m / 60), mm = m % 60; const p = []; if (hh > 0) p.push(`${hh} ${B.plural(hh, 'година', 'години', 'годин')}`); if (mm > 0 || hh === 0) p.push(`${mm} ${B.plural(mm, 'хвилина', 'хвилини', 'хвилин')}`); return p.join(' '); };
B.filmsN = (n) => `${n} ${B.plural(n, 'фільм', 'фільми', 'фільмів')}`;
B.pct = (p) => Math.round(p * 100) + '%';

// ---- Mock data (Mock.films sorted uk_UA; Mock.total = films.count) ----
B.ORDER = ['2000 метрів до Андріївки', 'Бій', 'Блаженні', 'Буча. Яблунська', 'В очікуванні', 'В повітрі', 'Голос мами', 'З любов’ю з фронту', "Закарбовано в пам'яті", 'Коли вода кричить', 'Королеви радості', 'Мілітантропос', 'Нескорені: Голоси ветеранів та їхніх партнерок', 'Паром Пливе', 'По батькові', 'Розстріляний: історія чоловіка, який проривався додому', 'Сліди', 'Стрічка часу', 'Тиха Повінь', 'Тиша лиманів'];
B.films = B.ORDER.map(t => { const f = dd.film(t); if (!f) throw new Error('no film ' + t); return f; });
if (B.films.length !== dd.films.length) throw new Error('ORDER mismatch');
B.TOTAL = B.films.length; // 20
B.COLLS = dd.collections.map(c => ({ ...c, voice: c.t === 'Короткий метр, блок 2' ? '1 година 33 хвилини' : '3 години 17 хвилин' }));
B.KM = B.COLLS[0];
B.NEW_FILM = 'Розстріляний: історія чоловіка, який проривався додому'; // Mock.newCollectionFilm

// User mock state for catalog / search blocks (DownloadState per film)
B.ST = {
  '2000 метрів до Андріївки': { k: 'downloaded' }, 'Бій': { k: 'downloaded' }, 'В очікуванні': { k: 'downloaded' },
  'Блаженні': { k: 'downloading', p: 0.4 }, 'Сліди': { k: 'update' }, 'Стрічка часу': { k: 'failed', p: 0.4 },
  'Тиха Повінь': { k: 'downloaded' },
};
B.state = (t, st = B.ST) => st[t] || { k: 'none' };
B.isReady = (s) => ['downloaded', 'update', 'updating'].includes(s.k);
B.isActive = (s) => ['downloading', 'updating'].includes(s.k);
// AppStore.statusVoice (FilmRow.shortStatus is identical for these cases)
B.status = (s) => ({ none: 'не завантажено', downloading: 'завантажується, ' + B.pct(s.p || 0), failed: 'не вдалося завантажити', noSpace: "немає місця", downloaded: 'завантажено', update: 'доступне оновлення', updating: 'оновлюється, ' + B.pct(s.p || 0) })[s.k];
B.collStatus = (c, st = B.ST) => {
  const n = c.films.filter(t => B.isReady(B.state(t, st))).length, tot = c.films.length;
  if (c.films.some(t => B.isActive(B.state(t, st)))) return `завантажується, ${n} з ${tot}`;
  if (n === 0) return 'не завантажено'; if (n === tot) return 'завантажено'; return `завантажено ${n} з ${tot}`;
};
B.collectionsWith = (t) => B.COLLS.filter(c => c.films.includes(t));

// ---- B_Search (Screens/B/B_Search.swift) ----
B.norm = (s) => { const ap = "'’ʼ‘`´"; let o = ''; for (const ch of s.toLowerCase()) { if (ap.includes(ch)) continue; o += (ch.toLowerCase() !== ch.toUpperCase() || /[0-9]/.test(ch)) ? ch : ' '; } return o; };
B.words = (s) => B.norm(s).split(' ').filter(Boolean);
B.exact = (q, title) => { const qw = B.words(q); if (!qw.length) return true; const tw = B.words(title); return qw.every(x => tw.some(w => w.includes(x))); };
// Простий пошук (Screens/B/B_Search.swift): без регістру й апострофів, слово запиту — частина слова назви; помилок не виправляє
B.matcher = (q, titles) => (t => B.exact(q, t));
B.match = (q, title) => B.exact(q, title); // legacy
B.search = (q) => {
  const m = B.matcher(q, B.films.map(f => f.t).concat(B.COLLS.map(c => c.t)));
  const films = B.films.filter(f => m(f.t));
  const colls = B.COLLS.filter(c => m(c.t) || c.films.some(t => m(t)));
  let text;
  if (films.length + colls.length === 0) text = 'Нічого не знайдено. Перевірте назву';
  else { const p = []; if (films.length) p.push(B.filmsN(films.length)); if (colls.length) p.push(`${colls.length} ${B.plural(colls.length, 'добірка', 'добірки', 'добірок')}`); text = 'Знайдено: ' + p.join(' і '); }
  return { films, colls, text };
};

// ---- primitives ----
B.RATIO = 460 / 700; // DDPoster aspect
B.collage = (parent, titles, w = 76) => {
  const n = titles.slice(0, 4);
  const f = figma.createFrame(); parent.appendChild(f); f.name = 'Колаж добірки (decorative, hidden from VO)';
  f.layoutMode = 'VERTICAL'; f.itemSpacing = 1; f.resize(w, Math.round(w * B.RATIO));
  f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED'; f.cornerRadius = w > 120 ? 12 : 6; f.clipsContent = true; f.fills = [];
  const rows = [n.slice(0, 2)]; if (n.length > 2) rows.push(n.slice(2));
  for (const r of rows) {
    const rf = figma.createFrame(); f.appendChild(rf); rf.layoutMode = 'HORIZONTAL'; rf.itemSpacing = 1; rf.fills = [];
    rf.layoutSizingHorizontal = 'FILL'; rf.layoutGrow = 1; rf.name = 'Tiles';
    for (const t of r) { const p = dd.poster(rf, t, 30, 1); p.cornerRadius = 0; p.layoutGrow = 1; p.layoutSizingVertical = 'FILL'; }
  }
  return f;
};
// DDRow: [thumb 76] Title / Subtitle  [chevron]; one VO element
B.row = (parent, { title, subtitle = '', poster = null, collage = null, chevron = true, name }) => {
  const r = dd.stack(parent, { dir: 'H', gap: 12, pad: [10, 0], name: name || ('Row · ' + title) });
  r.minHeight = 44;
  if (collage) B.collage(r, collage); else if (poster) { const p = dd.poster(r, poster, 76, B.RATIO); p.name = 'Постер · ' + poster; }
  const col = dd.stack(r, { gap: 2, name: 'Text' });
  dd.text(col, title, 'Body/Regular', 'label', { name: 'Title' });
  if (subtitle) dd.text(col, subtitle, 'Subheadline/Regular', 'label2', { name: 'Subtitle' });
  if (chevron) dd.rowChevron(r, dd.icon(r, dd.G.chevron, 14, 'label2'), !!(collage || poster));
  return r;
};
B.hair = (parent) => { const s = dd.sep(parent); s.resize(s.width, 0.5); s.layoutSizingHorizontal = 'FILL'; s.opacity = 0.5; return s; };
// A_Group: card bg2, radius 12, horizontal padding 16; A_Separator between rows
B.group = (parent, name = 'Group') => dd.stack(parent, { gap: 0, pad: [0, 16], fill: 'bg2', radius: 12, name });
B.filmRow = (parent, f, { index = null, total = null, showCollection = false, st = B.ST } = {}) => {
  const s = B.state(f.t, st); const status = B.status(s);
  const inCol = showCollection ? B.collectionsWith(f.t)[0] : null;
  const row = B.row(parent, { title: f.t, subtitle: `${f.type} · ${B.short(f.min)} · ${status}` + (inCol ? ` · також у добірці «${inCol.t}»` : ''), poster: f.t, name: 'Row · Фільм · ' + f.t });
  // «звукоопис завантажено», а не просто «завантажено» (тест персон): «не завантажено» не читається як «звукопису немає»
  const stVo = (s.k === 'update' || s.k === 'unavailable') ? status : 'звукоопис ' + status;
  let vo = `${f.t}, ${f.type.toLowerCase()}, ${B.voice(f.min)}, ${stVo}`;
  if (index != null && total != null) vo += `, ${index} з ${total}`;
  if (inCol) vo += `, також у добірці ${inCol.t}`;
  const actions = B.isReady(s) ? ['Увімкнути звукоопис', 'Видалити звукоопис'] : (B.isActive(s) ? [] : ['Завантажити звукоопис']);
  return { row, vo, actions };
};
B.collRow = (parent, c, { index = null, total = null, st = B.ST } = {}) => {
  const status = B.collStatus(c, st);
  const row = B.row(parent, { title: c.t, subtitle: `Добірка · ${B.filmsN(c.films.length)} · ${c.dur} · ${status}`, collage: c.films, name: 'Row · Добірка · ' + c.t });
  let vo = `Добірка, ${c.t}, ${B.filmsN(c.films.length)}, ${c.voice}, ${status}`;
  if (index != null && total != null) vo += `, ${index} з ${total}`;
  const n = c.films.filter(t => B.isReady(B.state(t, st))).length;
  const actions = []; if (n > 0) actions.push('Увімкнути звукоопис'); if (n < c.films.length) actions.push('Завантажити всі фільми добірки'); if (n > 0) actions.push('Видалити звукоописи добірки');
  return { row, vo, actions };
};
B.filmGroup = (parent, films, opts = {}) => {
  const g = B.group(parent, opts.name || 'Films (card)'); const out = [];
  films.forEach((f, i) => { if (i > 0) B.hair(g); out.push(B.filmRow(g, f, { index: opts.catalogIndex ? B.ORDER.indexOf(f.t) + 1 : i + 1, total: opts.catalogIndex ? B.TOTAL : films.length, showCollection: !opts.catalogIndex, st: opts.st })); });
  return { g, rows: out };
};
B.collGroup = (parent, colls, opts = {}) => {
  const g = B.group(parent, 'Collections (card)'); const out = [];
  colls.forEach((c, i) => { if (i > 0) B.hair(g); out.push(B.collRow(g, c, { index: i + 1, total: colls.length, st: opts.st })); });
  return { g, rows: out };
};
B.header = (parent, txt) => dd.text(parent, txt, 'Title3/Emphasized', 'label', { name: 'Heading · ' + txt });
B.statusText = (parent, txt) => dd.text(parent, txt, 'Body/Regular', 'label2', { name: 'Status' });
// DDSearchField (prompt «Пошук фільму або добірки»; clear button 44×44 when text present)
B.searchField = (parent, text = '', focused = false) => {
  const f = dd.stack(parent, { dir: 'H', gap: 8, pad: [0, 0], fill: 'bg2', radius: 12, name: 'Search field' });
  f.paddingLeft = 12; f.minHeight = 44; f.counterAxisAlignItems = 'CENTER';
  dd.icon(f, dd.G.search, 17, 'label2');
  const tf = dd.stack(f, { dir: 'H', gap: 0, name: 'TextField' });
  const t = dd.text(tf, text || 'Пошук фільму або добірки', 'Body/Regular', text ? 'label' : 'label2', { name: text ? 'Value' : 'Placeholder' });
  if (focused) { const caret = figma.createRectangle(); tf.appendChild(caret); caret.resize(2, 22); dd.fillVar(caret, 'blue'); caret.name = 'caret'; t.layoutSizingHorizontal = 'HUG'; }
  let clear = null;
  if (text) {
    clear = dd.stack(f, { dir: 'H', gap: 0, name: 'Button · Очистити пошук' });
    clear.layoutSizingHorizontal = 'FIXED'; clear.resize(44, 44); clear.layoutSizingVertical = 'FIXED';
    clear.primaryAxisAlignItems = 'CENTER'; clear.counterAxisAlignItems = 'CENTER';
    dd.icon(clear, dd.G.xCircle, 17, 'label2');
  }
  return { field: f, tf, clear };
};
// Picker(.segmented) in frame(minHeight: 44)
B.segmented = (parent, sel) => {
  const wrap = dd.stack(parent, { dir: 'H', gap: 0, name: 'Picker · Розділ каталогу (segmented)' });
  wrap.minHeight = 44;
  const track = dd.stack(wrap, { dir: 'H', gap: 2, pad: [2, 2], radius: 9, name: 'Track' });
  track.fills = [{ type: 'SOLID', color: h.hex('#767680'), opacity: 0.24 }];
  const segs = [];
  for (const lbl of ['Усі фільми', 'Добірки']) {
    const on = lbl === sel;
    const s = dd.stack(track, { dir: 'H', gap: 0, pad: [6, 8], radius: 7, name: 'Segment · ' + lbl + (on ? ' (selected)' : '') });
    s.primaryAxisAlignItems = 'CENTER'; s.minHeight = 28;
    if (on) s.fills = [{ type: 'SOLID', color: h.hex('#636366') }];
    dd.text(s, lbl, on ? 'Footnote/Emphasized' : 'Footnote/Regular', 'label', { align: 'CENTER' });
    segs.push(s);
  }
  return { wrap, segs };
};
// DDBanner / B_Banner (S4): message = one VO element, button = next element (secondary + blue outline)
B.banner = async (parent, { kind = 'problem', title, message, summary = null, button }) => {
  const tint = kind === 'problem' ? 'orange' : 'blue';
  const box = dd.stack(parent, { gap: 12, pad: 16, name: 'Banner · ' + title, fill: 'black', radius: 14, stroke: tint });
  box.strokeWeight = 2;
  const msg = dd.stack(box, { dir: 'H', gap: 10, name: 'Message (one VO element)' }); msg.counterAxisAlignItems = 'MIN';
  dd.icon(msg, kind === 'problem' ? dd.G.warn : dd.G.info, 20, tint);
  const col = dd.stack(msg, { gap: 4, name: 'Text' });
  dd.text(col, title, 'Headline/Regular', 'label', { name: 'Title' });
  dd.text(col, message, 'Body/Regular', 'label', { name: 'Message' });
  if (summary) dd.text(col, summary, 'Body/Regular', 'label2', { name: 'Summary' });
  const btn = await dd.button(box, button, 'secondary');
  dd.strokeVar(btn, 'blue', 1); btn.cornerRadius = 12;
  return { box, msg, btn };
};
B.keyboard = async (S) => {
  const k = await dd.inst(S.screen, dd.C.keyboard, { Type: 'Letters - Lowercase' });
  k.layoutPositioning = 'ABSOLUTE'; k.x = (375 - k.width) / 2; k.y = 667 - k.height; k.name = 'System keyboard';
  for (let pass = 0; pass < 3; pass++) for (const i of k.findAll(x => x.type === 'INSTANCE' && x.componentProperties && 'Mode' in x.componentProperties)) { if (i.componentProperties.Mode.value !== 'Dark') { try { i.setProperties({ Mode: 'Dark' }); } catch (e) {} } }
  return k;
};
// Native Alert (SwiftUI Alert primary/secondary). Long labels → iOS stacks buttons vertically.
// buttons: [{label, role:'destructive'|'cancel'|'default'}] in visual top→bottom order
B.alert = async (S, { title, text, buttons }) => {
  const ov = figma.createFrame(); S.screen.appendChild(ov); ov.layoutPositioning = 'ABSOLUTE';
  ov.resize(375, 667); ov.x = 0; ov.y = 0; ov.name = 'Alert overlay'; ov.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.6 }];
  const a = await dd.inst(ov, dd.C.alert, { Buttons: '2 Stacked' }, { Title: title, Description: text, 'Show description': true, 'Show text field': false, 'Primary Action': buttons[0].label, 'Secondary Action': buttons[1].label });
  // put labels in visual order regardless of kit naming
  const bt = a.findAll(n => n.type === 'TEXT' && n.parent && /^Button/.test(n.parent.name)).sort((x, y) => x.absoluteTransform[1][2] - y.absoluteTransform[1][2]);
  bt.forEach((t, i) => { const b = buttons[i]; if (!b) return; t.characters = b.label; t.fontName = { family: 'SF Pro', style: b.role === 'cancel' ? 'Semibold' : 'Regular' }; if (b.role === 'destructive') t.fills = [{ type: 'SOLID', color: h.hex('#FF6961') }]; });
  a.x = (375 - a.width) / 2; a.y = (667 - a.height) / 2; a.name = 'Alert · ' + title;
  const titleNode = a.findOne(n => n.type === 'TEXT' && n.characters === title);
  const textNode = a.findOne(n => n.type === 'TEXT' && n.characters === text);
  return { alert: a, title: titleNode, text: textNode, buttons: bt };
};

// ---- screens ----
// CatalogView: nav bar hidden (ddHideNavBar); DDHeading «Фільми» у контенті, tab 1
B.catalog = async (name) => {
  const S = await dd.screen('B', { name, tab: 1 });
  S.content.paddingTop = 16; S.content.paddingBottom = 16;
  const h1 = dd.title(S.content, 'Фільми');
  return { S, h1 };
};
// Loaded catalog list. q = search query ('' → segmented tabs)
B.catalogList = async (S, { q = '', sel = 'Усі фільми', focused = false, filmSlice = null } = {}) => {
  const c = S.content; const out = {};
  out.search = B.searchField(c, q, focused);
  if (q) {
    const r = B.search(q); out.r = r;
    out.status = B.statusText(c, r.text);
    if (!r.colls.length && !r.films.length) out.showAll = await dd.button(c, 'Показати всі фільми', 'secondary');
    if (r.colls.length) { out.hColl = B.header(c, 'Добірки'); out.colls = B.collGroup(c, r.colls); }
    if (r.films.length) { out.hFilms = B.header(c, 'Фільми'); out.films = B.filmGroup(c, r.films, { catalogIndex: false }); }
  } else {
    out.seg = B.segmented(c, sel);
    out.h2 = B.header(c, sel);
    if (sel === 'Усі фільми') out.films = B.filmGroup(c, filmSlice || B.films.slice(0, 6), { catalogIndex: true });
    else out.colls = B.collGroup(c, B.COLLS);
  }
  return out;
};
// CollectionProfileView. o: {st, header: async(top)=>{...}, films?}
B.profile = async (name, o) => {
  const S = await dd.screen('B', { name, nav: { title: '', style: 'Default', back: 'Фільми' }, tab: 1 });
  S.content.paddingTop = 16;
  const c = S.content;
  const films = o.films || B.KM.films;
  const h1 = dd.title(c, B.KM.t);
  const head = await o.header(c);
  const h2 = B.header(c, 'Фільми в порядку показу');
  const list = dd.stack(c, { gap: 0, name: 'Films (plain list, Divider)' });
  const rows = [];
  films.forEach((t, i) => {
    if (i > 0) { const d = dd.sep(list); d.resize(d.width, 0.5); d.layoutSizingHorizontal = 'FILL'; }
    const f = dd.film(t); const s = B.state(t, o.st); const status = B.status(s);
    const row = B.row(list, { title: `${i + 1}. ${f.t}`, subtitle: `${B.short(f.min)} · ${status}`, poster: f.t, name: `Row · ${i + 1}. ${f.t}` });
    rows.push({ row, vo: `${i + 1}. ${f.t}, ${B.voice(f.min)}, ${status}. ${i + 1} з ${films.length}`, actions: B.isReady(s) ? ['Видалити звукоопис'] : (B.isActive(s) ? [] : ['Завантажити всю добірку']) });
  });
  return { S, h1, head, h2, rows };
};
B.base = (n = 5) => `${B.filmsN(n)}, ${B.KM.dur}`;
B.baseVoice = (n = 5) => `${B.filmsN(n)}, ${B.KM.voice}`;
// profile focus list: heading, summary/banner message, main button, section heading, first rows
B.pfocus = (P, msgVo, btnVo, nRows = 2) => [
  { node: P.h1, name: 'Назва добірки (DDHeading)', trait: 'heading', vo: `${B.KM.t}. Заголовок` },
  { node: P.head.msg, name: P.head.isBanner ? 'Банер: повідомлення + підсумок (один елемент)' : 'Підсумок (DDStatus)', vo: msgVo },
  { node: P.head.btn, name: 'Головна дія', trait: 'button', vo: btnVo },
  ...(P.head.extras || []).map(e => ({ node: e.node, name: 'Додаткова дія', trait: 'button', vo: e.label })),
  { node: P.h2, name: 'Розділ', trait: 'heading', vo: 'Фільми в порядку показу. Заголовок' },
  ...P.rows.slice(0, nRows).map((r, i) => ({ node: r.row, name: 'Фільм добірки (один елемент)', trait: 'button', vo: r.vo })),
];
B.prowActions = (P) => { const seen = new Set(); const o = []; P.rows.forEach(r => { const k = r.actions.join(', ') || '— (немає)'; if (!seen.has(k)) { seen.add(k); o.push(`Рядок «${r.vo.split(',')[0]}»: ${r.actions.length ? r.actions.map(a => '«' + a + '»').join(', ') : 'дій немає (завантажується)'}`); } }); o.push('Дотик по рядку → профіль фільму'); return o; };
B.summary = async (c, text, btnLabel, kind = 'primary', extras = []) => {
  const msg = B.statusText(c, text);
  // btnLabel === null: головної кнопки немає, першою стає перша з extras (напр. «Завантажити решту»)
  const btn = btnLabel === null ? null : await dd.button(c, btnLabel, kind);
  const more = [];
  for (const [label, k] of extras) more.push({ node: await dd.button(c, label, k), label });
  const main = btn || (more.length ? more.shift().node : null);
  return { msg, btn: main, isBanner: false, extras: more };
};
// ===== end B common =====

// ---- search-in-catalog block (B_CatalogList with non-empty query) ----
B.searchBlock = async (name, q, { keyboard = false, state, extraFocus = 3, announce = [], actions = [], notes = [] }) => {
  const { S, h1 } = await B.catalog(name);
  const L = await B.catalogList(S, { q, focused: keyboard });
  if (keyboard) await B.keyboard(S);
  const r = L.r;
  const focus = [
    { node: h1, name: 'DDHeading', trait: 'heading', vo: 'Фільми. Заголовок' },
    { node: L.search.field, name: 'Поле пошуку', trait: 'search field', vo: `Пошук фільму або добірки. Поле пошуку. ${q}` + (keyboard ? '. Редагування' : '') },
    { node: L.search.clear, name: 'Кнопка в полі', trait: 'button', vo: 'Очистити пошук' },
    { node: L.status, name: 'Результат (DDStatus)', vo: r.text },
    ...(L.showAll ? [{ node: L.showAll, name: 'Вихід із порожнього пошуку', trait: 'button', vo: 'Показати всі фільми' }] : []),
  ];
  if (L.hColl) { focus.push({ node: L.hColl, name: 'B_SectionHeader', trait: 'heading', vo: 'Добірки. Заголовок' }); L.colls.rows.forEach(x => focus.push({ node: x.row, name: 'Картка добірки', trait: 'button', vo: x.vo })); }
  if (L.hFilms) { focus.push({ node: L.hFilms, name: 'B_SectionHeader', trait: 'heading', vo: 'Фільми. Заголовок' }); L.films.rows.slice(0, extraFocus).forEach(x => focus.push({ node: x.row, name: 'Картка фільму', trait: 'button', vo: x.vo })); }
  await dd.annotate(S, {
    us: 'Пошук у каталозі', title: 'Таб «Фільми»', state, focus,
    announce: [`Після паузи ≈1 с без нових літер: «${r.text}»`, 'На кожну літеру — тиша (попередній таймер скасовується)', ...announce],
    actions: [...actions, 'Картки — ті самі дії, що в каталозі (FilmRow / CollectionRow)'],
    notes: ['Пошук — поле в каталозі: поки є запит, сегменти «Усі фільми / Добірки» сховані', 'Пошук без регістру й апострофів: кожне слово запиту — частина слова назви; помилок у запиті не виправляє; добірка знаходиться і за назвою фільму в ній', 'Фільм у результатах — номер «N з M» серед знайдених; якщо він у добірці — «також у добірці «…»»', ...notes],
  });
  return S.block.id;
};
