// ===== section A local helpers (mirror Screens/A + Core/Components.swift) =====
const AL = {};
AL.TOTAL_ROWS = null;
// screen: no nav (ddHideNavBar) unless opts.nav; content = DDScreen (pad 16, gap 16)
AL.screen = async (name, opts = {}) => {
  const S = await dd.screen('A', Object.assign({ name }, opts));
  const c = S.content; c.paddingTop = 16; c.paddingBottom = 16; c.paddingLeft = c.paddingRight = 16; c.itemSpacing = 16;
  return S;
};
AL.heading = (p, t, size = 'Title1/Emphasized') => dd.text(p, t, size, 'label', { name: 'Heading · ' + t });
AL.text = (p, t, secondary = false) => dd.text(p, t, 'Body/Regular', secondary ? 'label2' : 'label');
AL.spacer = (c, min = 24) => { const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'Spacer'; sp.fills = []; sp.resize(10, min); sp.layoutSizingHorizontal = 'FILL'; sp.layoutGrow = 1; sp.minHeight = min; return sp; };
AL.vstack = (p, gap = 12, name = 'Bottom') => dd.stack(p, { gap, name });
// A_Group: bg2, radius 12, horizontal padding 16
AL.group = (p, name = 'Group') => { const g = dd.stack(p, { gap: 0, name, fill: 'bg2', radius: 12 }); g.paddingLeft = g.paddingRight = 16; g.clipsContent = true; return g; };
AL.sep = (g) => { const r = figma.createRectangle(); g.appendChild(r); r.resize(10, 0.5); r.layoutSizingHorizontal = 'FILL'; r.fills = dd.paint('sep'); r.opacity = 0.5; r.name = 'separator (hidden from VO)'; return r; };
// thumbnail: poster 76 wide, ratio 460/700 (DDPoster)
AL.R = 460 / 700;
AL.thumb = (p, title) => { const r = dd.poster(p, title, 76, AL.R); r.cornerRadius = 6; return r; };
AL.collage = (p, titles) => {
  const f = figma.createFrame(); p.appendChild(f); f.name = 'Колаж добірки (hidden from VO)'; f.resize(76, Math.round(76 * AL.R)); f.cornerRadius = 6; f.clipsContent = true; f.fills = [];
  f.layoutMode = 'VERTICAL'; f.itemSpacing = 1; f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED';
  const n = titles.slice(0, 4);
  const rows = n.length > 2 ? [n.slice(0, 2), n.slice(2)] : [n];
  for (const row of rows) {
    const rf = figma.createFrame(); f.appendChild(rf); rf.name = 'tiles'; rf.fills = []; rf.layoutMode = 'HORIZONTAL'; rf.itemSpacing = 1;
    rf.layoutSizingHorizontal = 'FILL'; rf.layoutGrow = 1;
    for (const t of row) { const r = figma.createRectangle(); rf.appendChild(r); r.name = 'Постер · ' + t; r.fills = [{ type: 'SOLID', color: h.hex('#3A3A3C') }]; r.layoutGrow = 1; r.layoutSizingVertical = 'FILL'; }
  }
  return f;
};
// DDRow: one focus element. thumb: {poster:title} | {collage:[titles]} | null
AL.row = (g, { title, subtitle = '', poster = null, collage = null, chevron = true, name = null }) => {
  const r = dd.stack(g, { dir: 'H', gap: 12, pad: [10, 0], name: name || ('Row · ' + title) });
  r.minHeight = 44;
  if (collage) AL.collage(r, collage); else if (poster) AL.thumb(r, poster);
  const col = dd.stack(r, { gap: 2, name: 'Text' }); col.layoutGrow = 1; col.layoutSizingHorizontal = 'FILL';
  dd.text(col, title, 'Body/Regular', 'label', { name: 'Title' });
  if (subtitle) dd.text(col, subtitle, 'Subheadline/Regular', 'label2', { name: 'Subtitle' });
  if (chevron) dd.rowChevron(r, dd.icon(r, dd.G.chevron, 14, 'label2'), !!(collage || poster));
  return r;
};
AL.footnote = (p, t) => { const w = dd.stack(p, { pad: [0, 0], name: 'Memory' }); w.paddingTop = 4; return dd.text(w, t, 'Footnote/Regular', 'label2', { name: 'Memory text' }); };
// DDSearchField
AL.search = (p, { prompt, text = '' }) => {
  const f = dd.stack(p, { dir: 'H', gap: 8, name: 'Search field', fill: 'bg2', radius: 12 }); f.paddingLeft = 12; f.minHeight = 44;
  dd.icon(f, dd.G.search, 17, 'label2');
  const t = dd.text(f, text || prompt, 'Body/Regular', text ? 'label' : 'label2', { name: 'Field' }); t.layoutGrow = 1;
  let clear = null;
  if (text) {
    clear = figma.createFrame(); f.appendChild(clear); clear.name = 'Очистити пошук'; clear.fills = []; clear.resize(44, 44);
    clear.layoutMode = 'HORIZONTAL'; clear.primaryAxisAlignItems = 'CENTER'; clear.counterAxisAlignItems = 'CENTER';
    clear.primaryAxisSizingMode = 'FIXED'; clear.counterAxisSizingMode = 'FIXED';
    dd.icon(clear, dd.G.xCircle, 17, 'label2');
  }
  return { f, clear };
};
AL.status = (p, t) => dd.text(p, t, 'Body/Regular', 'label2', { name: 'Status' });
// buttons (DDButtonStyle)
AL.btn = async (p, label, kind = 'primary', opts = {}) => {
  if (kind === 'disabled') {
    const b = await dd.button(p, label, 'secondary');
    b.strokes = dd.paint('label2'); b.strokeWeight = 1; b.cornerRadius = 12;
    const t = b.findOne(n => n.type === 'TEXT'); if (t) dd.fillVar(t, 'label2');
    return b;
  }
  const b = await dd.button(p, label, kind);
  if (opts.border) { b.strokes = dd.paint('blue'); b.strokeWeight = 1; b.cornerRadius = 12; }
  return b;
};
// A_InstructionPlayer playing: button + "0:12 з 0:30" + progress
AL.player = async (p, { label, clock, pct, kind = 'secondary' }) => {
  const w = dd.stack(p, { gap: 10, name: 'Instruction player (один фокус)' }); w.counterAxisAlignItems = 'CENTER';
  const b = await AL.btn(w, label, kind);
  const t = dd.text(w, clock, 'Body/Regular', 'label', { name: 'Clock', align: 'CENTER' });
  t.fontName = { family: 'SF Pro', style: 'Regular' }; t.setRangeOpenTypeFeatures?.(0, clock.length, { TNUM: true });
  AL.bar(w, pct);
  return w;
};
AL.bar = (p, pct) => {
  const track = figma.createFrame(); p.appendChild(track); track.name = 'Progress (decorative)'; track.resize(343, 4); track.cornerRadius = 2;
  track.fills = dd.paint('fill'); track.layoutSizingHorizontal = 'FILL';
  const fill = figma.createRectangle(); track.appendChild(fill); fill.resize(Math.max(1, 343 * pct / 100), 4); fill.cornerRadius = 2; fill.fills = dd.paint('blue'); fill.name = 'value';
  return track;
};
// Banner (DDBanner / problem): black bg, orange 2px stroke, radius 14
AL.banner = async (p, { title, text, button = null, kind = 'problem' }) => {
  const col = kind === 'problem' ? 'orange' : 'blue';
  const box = dd.stack(p, { gap: 12, pad: 16, name: 'Banner · ' + title, fill: 'black', radius: 14 }); box.strokes = dd.paint(col); box.strokeWeight = 2;
  const head = dd.stack(box, { dir: 'H', gap: 10, name: 'Message (один фокус)' }); head.counterAxisAlignItems = 'MIN';
  dd.icon(head, kind === 'problem' ? dd.G.warn : dd.G.info, 20, col);
  const tc = dd.stack(head, { gap: 4, name: 'Text' }); tc.layoutGrow = 1;
  dd.text(tc, title, 'Headline/Regular', 'label'); dd.text(tc, text, 'Body/Regular', 'label');
  let b = null; if (button) b = await AL.btn(box, button, 'secondary', { border: true });
  return { box, head, b };
};
// native .alert / .ddConfirm: stacked (long labels). buttons[0] = top. kinds: destructive | cancel | default
AL.alert = async (S, { title, text, buttons }) => {
  const scr = S.screen;
  const ov = figma.createFrame(); scr.appendChild(ov); ov.layoutPositioning = 'ABSOLUTE';
  ov.resize(375, 667); ov.x = 0; ov.y = 0; ov.name = 'Alert overlay'; ov.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.6 }];
  const variant = buttons.length === 1 ? '1' : '2 Stacked';
  const a = await dd.inst(ov, dd.C.alert, { Buttons: variant }, { Title: title, Description: text, 'Show description': true, 'Show text field': false, 'Primary Action': buttons[0].label, 'Secondary Action': buttons[1] ? buttons[1].label : '' });
  a.name = 'Alert · ' + title;
  for (const t of a.findAll(n => n.type === 'TEXT')) { try { t.textTruncation = 'DISABLED'; } catch (e) {} }
  a.x = (375 - a.width) / 2; a.y = (667 - a.height) / 2;
  const bf = a.findAll(n => n.type === 'FRAME' && /^Button \d/.test(n.name)).sort((x, y) => x.name.localeCompare(y.name));
  const out = [];
  buttons.forEach((b, i) => {
    const f = bf[i]; if (!f) return; const t = f.findOne(n => n.type === 'TEXT');
    if (t) {
      t.fontName = { family: 'SF Pro', style: b.kind === 'cancel' ? 'Semibold' : 'Regular' };
      if (b.kind === 'destructive') t.fills = [{ type: 'SOLID', color: h.hex('#FF6961') }];
    }
    out.push(f);
  });
  const td = a.findOne(n => n.name === 'Title and Description');
  const tt = td && td.children.filter(n => n.type === 'TEXT');
  return { a, td, title: tt && tt[0], desc: tt && tt[1], btns: out };
};
// check overflow: content children sum vs content height
AL.fit = (S) => { const c = S.content; let used = c.paddingTop + c.paddingBottom; c.children.forEach((n, i) => { used += n.height + (i ? c.itemSpacing : 0); }); return { contentH: Math.round(c.height), used: Math.round(used) }; };
// mock data from AppStore init: downloaded 2000/Бій/В очікуванні/Паром Пливе + Стрічка часу (update 12 МБ)
AL.fsub = (t, status, inCol = null) => { const f = dd.film(t); return `${f.type} · ${dd.fmtMin(f.min)} · ${status}` + (inCol ? ` · також у добірці «${inCol}»` : ''); };
AL.plural = (n, a, b, c) => { const n10 = n % 10, n100 = n % 100; if (n10 === 1 && n100 !== 11) return a; if (n10 >= 2 && n10 <= 4 && !(n100 >= 12 && n100 <= 14)) return b; return c; };
AL.vmin = (m) => { const hh = Math.floor(m / 60), mm = m % 60; const p = []; if (hh > 0) p.push(`${hh} ${AL.plural(hh, 'година', 'години', 'годин')}`); if (mm > 0 || hh === 0) p.push(`${mm} ${AL.plural(mm, 'хвилина', 'хвилини', 'хвилин')}`); return p.join(' '); };
AL.fvo = (t, status, i, n, inCol = null) => { const f = dd.film(t); return `${f.t}, ${f.type.toLowerCase()}, ${AL.vmin(f.min)}, ${status}` + (i ? `, ${i} з ${n}` : '') + (inCol ? `, також у добірці ${inCol}` : ''); };
AL.COL = dd.collections[0]; // Короткий метр, блок 2
AL.csub = (c, status) => `Добірка · ${c.films.length} фільмів · ${c.dur} · ${status}`;
AL.cvo = (c, status, i, n) => `Добірка, ${c.t}, ${c.films.length} фільмів, ${c.t === 'Короткий метр, блок 2' ? '1 година 33 хвилини' : '3 години 17 хвилин'}, ${status}` + (i ? `, ${i} з ${n}` : '');
AL.FILM_ACTIONS = 'Рядок фільму (завантажено / є оновлення): «Увімкнути звукоопис», «Видалити звукоопис»';
AL.COL_ACTIONS = 'Рядок добірки (завантажено частково): «Увімкнути звукоопис», «Завантажити всі фільми добірки», «Видалити звукоописи добірки»';
// статус у підзаголовку — кольоровим словом: завантажено — зелений, оновлення — помаранчевий, у процесі — синій
AL.colorStatus = async (row) => {
  const t = row.findOne(n => n.type === 'TEXT' && n.name === 'Subtitle'); if (!t) return;
  const m = t.characters.match(/(завантажено|доступне оновлення|завантажується, [^·]+|оновлюється, [^·]+)((?: · також у добірці.*)?)$/); if (!m) return;
  const st = m.index, en = m.index + m[1].length;
  const kind = m[1] === 'завантажено' ? 'green' : m[1] === 'доступне оновлення' ? 'orange' : 'blue';
  const fn = t.getRangeFontName(st, en); const semi = { family: fn.family, style: 'Semibold' };
  await figma.loadFontAsync(semi);
  t.setRangeFills(st, en, dd.paint(kind)); t.setRangeFontName(st, en, semi);
};
// Picker(.segmented) «Фільми / Добірки» — той самий патерн, що в каталозі (B.segmented)
AL.segmented = (parent, sel) => {
  const wrap = dd.stack(parent, { dir: 'H', gap: 0, name: 'Picker · Розділ завантажених (segmented)' });
  wrap.minHeight = 44;
  const track = dd.stack(wrap, { dir: 'H', gap: 2, pad: [2, 2], radius: 9, name: 'Track' });
  track.fills = [{ type: 'SOLID', color: h.hex('#767680'), opacity: 0.24 }];
  const segs = [];
  for (const lbl of ['Фільми', 'Добірки']) {
    const on = lbl === sel;
    const s = dd.stack(track, { dir: 'H', gap: 0, pad: [6, 8], radius: 7, name: 'Segment · ' + lbl + (on ? ' (selected)' : '') });
    s.primaryAxisAlignItems = 'CENTER'; s.minHeight = 28;
    if (on) s.fills = [{ type: 'SOLID', color: h.hex('#636366') }];
    dd.text(s, lbl, on ? 'Footnote/Emphasized' : 'Footnote/Regular', 'label', { align: 'CENTER' });
    segs.push(s);
  }
  return { wrap, segs };
};
// «Завантажені» (MyFilmsView, не порожньо). Без пошуку: seg ('Фільми' | 'Добірки') + rows. Пошук: groups [{head:'Добірки'|'Фільми', rows}]
AL.myFilms = async (name, { rows = [], groups = null, seg = null, search = null, status = null, mem }) => {
  const S = await AL.screen(name, { tab: 2 });
  const c = S.content; const r = { S };
  r.h1 = AL.heading(c, 'Завантажені');
  if (search) { const sf = AL.search(c, { prompt: 'Пошук серед завантажених', text: search.text || '' }); r.sf = sf.f; r.clear = sf.clear; }
  if (status) r.st = AL.status(c, status);
  if (seg) { r.seg = AL.segmented(c, seg); r.h2 = AL.heading(c, seg, 'Title3/Emphasized'); }
  const blocks = groups || (rows.length ? [{ head: null, rows }] : []);
  r.rows = []; const items = [];   // items: послідовність для фокуса
  for (const g of blocks) {
    const hn = g.head ? AL.heading(c, g.head, 'Title3/Emphasized') : null;
    if (hn) items.push({ node: hn, name: 'B_SectionHeader', trait: 'heading', vo: g.head + '. Заголовок' });
    const grp = AL.group(c, 'Список');
    g.rows.forEach((o, i) => { if (i) AL.sep(grp); const n = AL.row(grp, o); r.rows.push(n); items.push({ node: n, name: (o.collage ? 'Рядок добірки' : 'Рядок фільму') + ' (один елемент; постер прихований)', trait: 'button', vo: o.vo }); });
  }
  for (const row of r.rows) await AL.colorStatus(row);
  r.mem = AL.footnote(c, mem);
  r.focus = [{ node: r.h1, name: 'DDHeading', trait: 'heading', vo: 'Завантажені. Заголовок' }];
  if (r.sf) r.focus.push({ node: r.sf, name: 'Поле пошуку (з’являється при ≥5 звукоописах)', trait: 'search field', vo: 'Пошук серед завантажених. Поле пошуку' + (search.text ? ', ' + search.text : '') });
  if (r.clear) r.focus.push({ node: r.clear, name: 'Кнопка в полі', trait: 'button', vo: 'Очистити пошук. Кнопка' });
  if (r.st) r.focus.push({ node: r.st, name: 'DDStatus (лише під час пошуку)', vo: status });
  if (r.seg) {
    r.focus.push({ node: r.seg.segs[0], name: 'Сегмент 1', trait: seg === 'Фільми' ? 'button, selected' : 'button', vo: 'Фільми' + (seg === 'Фільми' ? ', вибрано' : '') + '. Кнопка. 1 з 2' });
    r.focus.push({ node: r.seg.segs[1], name: 'Сегмент 2', trait: seg === 'Добірки' ? 'button, selected' : 'button', vo: 'Добірки' + (seg === 'Добірки' ? ', вибрано' : '') + '. Кнопка. 2 з 2' });
    r.focus.push({ node: r.h2, name: 'B_SectionHeader', trait: 'heading', vo: seg + '. Заголовок' });
  }
  r.focus.push(...items);
  r.focus.push({ node: r.mem, name: 'Пам’ять (footnote)', vo: mem });
  // що нижче видимої області (довгий список прокручується) — без рамки фокуса, але в списку лишається
  const top = S.screen.absoluteTransform[1][2];
  for (const f of r.focus) if (f.node && f.node.absoluteTransform[1][2] - top + Math.min(f.node.height, 30) > 667 - 90) f.node = null;
  return r;
};
AL.USED = 53 + 5 + 5 + 9 + 62; // мок init: 134 МБ
AL.MEM = (mb) => `Займає ${mb} МБ з 2 ГБ вільних`;
// стандартні рядки моку
AL.R_2000 = (i, n, st = 'завантажено') => ({ title: '2000 метрів до Андріївки', poster: '2000 метрів до Андріївки', subtitle: AL.fsub('2000 метрів до Андріївки', st), vo: AL.fvo('2000 метрів до Андріївки', st, i, n) });
// фільм із завантаженої добірки (у списку «Фільми» — з приміткою «також у добірці»)
AL.R_FC = (t, i, n, st = 'завантажено') => ({ title: t, poster: t, subtitle: AL.fsub(t, st, AL.COL.t), vo: AL.fvo(t, st, i, n, AL.COL.t) });
// усі завантажені фільми моку за абеткою: 2000, Бій, В очікуванні, Паром Пливе, Стрічка часу
AL.FILMS5 = (o = {}) => [o.first || AL.R_2000(1, 5), AL.R_FC('Бій', 2, 5), AL.R_FC('В очікуванні', 3, 5), AL.R_FC('Паром Пливе', 4, 5), AL.R_STR(5, 5, o.str)];
AL.R_COL = (i, n, st = 'завантажено 3 з 5') => ({ title: AL.COL.t, collage: AL.COL.films, subtitle: AL.csub(AL.COL, st), vo: AL.cvo(AL.COL, st, i, n), name: 'Row · Добірка · ' + AL.COL.t });
AL.R_STR = (i, n, st = 'доступне оновлення') => ({ title: 'Стрічка часу', poster: 'Стрічка часу', subtitle: AL.fsub('Стрічка часу', st), vo: AL.fvo('Стрічка часу', st, i, n) });
// A_SectionHeader: title3 bold, padding top 8
AL.secHead = (p, t) => { const w = dd.stack(p, { name: 'Section header' }); w.paddingTop = 8; return AL.heading(w, t, 'Title3/Emphasized'); };
// Налаштування (SettingsView)
AL.settings = async (name, used) => {
  const S = await AL.screen(name, { tab: 3 });
  const c = S.content; const r = { S };
  r.h1 = AL.heading(c, 'Налаштування');
  const g1 = AL.group(c, 'Група · Загальні');
  r.lang = AL.row(g1, { title: 'Мова інтерфейсу', subtitle: 'Українська' });
  r.hMem = AL.secHead(c, "Пам'ять");
  const g2 = AL.group(c, "Група · Пам'ять");
  const mw = dd.stack(g2, { name: 'Memory', pad: [0, 0] }); mw.minHeight = 44; mw.primaryAxisAlignItems = 'CENTER';
  r.mem = dd.text(mw, AL.MEM(used), 'Body/Regular', 'label');
  r.del = await AL.btn(c, 'Видалити всі завантаження', used ? 'destructive' : 'disabled');
  r.hAbout = AL.secHead(c, 'Про Docudays');
  const g3 = AL.group(c, 'Група · Про Docudays');
  r.how = AL.row(g3, { title: 'Як це працює' }); AL.sep(g3);
  r.fb = AL.row(g3, { title: 'Відгук про застосунок' }); AL.sep(g3);
  r.about = AL.row(g3, { title: 'Про застосунок' }); AL.sep(g3);
  r.a11y = AL.row(g3, { title: 'Заява про доступність' });
  r.focus = [
    { node: r.h1, name: 'DDHeading', trait: 'heading', vo: 'Налаштування. Заголовок' },
    { node: r.lang, name: 'Рядок', trait: 'button', vo: 'Мова інтерфейсу, Українська. 1 з 7' },
    { node: r.hMem, name: 'A_SectionHeader', trait: 'heading', vo: "Пам'ять. Заголовок" },
    { node: r.mem, name: 'Текст', vo: AL.MEM(used) + '. 2 з 7' },
    used ? { node: r.del, name: 'Деструктивна кнопка', trait: 'button', vo: 'Видалити всі завантаження. 3 з 7' }
         : { node: r.del, name: 'Неактивна кнопка (лишається у фокусі)', vo: 'Видалити всі завантаження. Немає завантажень. 3 з 7' },
    { node: r.hAbout, name: 'A_SectionHeader', trait: 'heading', vo: 'Про Docudays. Заголовок' },
    { node: r.how, name: 'Рядок', trait: 'button', vo: 'Як це працює. 4 з 7' },
    { node: r.fb, name: 'Рядок', trait: 'link', vo: 'Відгук про застосунок (анонімно). Посилання. 5 з 7' },
    { node: r.about, name: 'Рядок', trait: 'button', vo: 'Про застосунок. 6 з 7' },
    { node: r.a11y, name: 'Рядок', trait: 'link', vo: 'Заява про доступність. Посилання. 7 з 7' },
  ];
  return r;
};
AL.howItWorks = async (name, { back, playing = null, done = false, tab = null }) => {
  const S = await AL.screen(name, { nav: { title: '', style: 'Default', back }, tab });
  const c = S.content; const r = { S };
  r.h1 = AL.heading(c, 'Як це працює');
  r.player = playing ? await AL.player(c, playing) : await AL.btn(c, 'Вислухати, як це працює, 1 хв', 'secondary');
  r.steps = [
    '1. Заздалегідь, де є інтернет, завантажте звукоопис фільму.',
    '2. Коли почнеться фільм — у кінотеатрі чи вдома на онлайн-платформі фестивалю, — вставте навушник і натисніть «Увімкнути звукоопис». Першого разу телефон попросить дозвіл на мікрофон.',
    '3. Далі телефон кілька секунд слухає фільм і вмикає звукоопис у потрібному місці. Звук іде лише в навушник.',
    '4. Мікрофон працює лише під час синхронізації. Іноді короткий уривок звуку надсилається в інтернет, щоб знайти місце у фільмі.',
  ].map(t => AL.text(c, t));
  if (done) r.done = await AL.btn(c, 'Перейти до фільмів', 'primary');
  r.focus = [
    { node: S.nav, name: 'Кнопка «назад» навбару', trait: 'button', vo: back + '. Кнопка «назад»' },
    { node: r.h1, name: 'DDHeading, фокус через 0,4 с', trait: 'heading', vo: 'Як це працює. Заголовок' },
    { node: r.player, name: 'A_InstructionPlayer (один елемент)', trait: 'button', vo: playing ? 'Зупинити інструкцію, ' + playing.clock + '. Кнопка' : 'Вислухати, як це працює, 1 хв. Кнопка' },
    ...r.steps.map((n, i) => ({ node: n, name: 'Крок ' + (i + 1) + ' — окремий фокус', vo: n.characters.length > 90 ? n.characters.slice(0, 88) + '…' : n.characters })),
  ];
  if (r.done) r.focus.push({ node: r.done, name: 'Головна кнопка (лише з Привітання)', trait: 'button', vo: 'Перейти до фільмів. Кнопка' });
  return r;
};
// ===== end A helpers =====
const r = await AL.myFilms('Завантажені · Фільми і добірки', {
  search: { text: '' }, seg: 'Фільми',
  rows: AL.FILMS5(),
  mem: AL.MEM(AL.USED),
});
await dd.annotate(r.S, {
  us: 'Завантажені', title: 'Завантажені', state: '5 звукоописів (≥5 → є пошук). Перемикач «Фільми / Добірки» (як у каталозі), відкрито «Фільми» за абеткою',
  focus: r.focus,
  announce: ['Відкриття вкладки — стандартне screenChanged, фокус на заголовку'],
  actions: [AL.FILM_ACTIONS, AL.COL_ACTIONS, 'Ті самі дії — у контекстному меню (довге натискання)'],
  notes: [
    'Стартова вкладка: хто вже пройшов «Привітання» і має завантаження, відкриває застосунок одразу тут (не на «Фільмах»)',
    'Швидкий старт у залі: відкрити застосунок → «Завантажені» → ротор «Дії» на першому рядку «Увімкнути звукоопис» → Синхронізація (2 дії)',
    'Мок (AppStore.init): завантажено «2000 метрів до Андріївки», «Бій», «В очікуванні», «Паром Пливе»; «Стрічка часу» — доступне оновлення (12 МБ)',
    'Бій, В очікуванні, Паром Пливе входять у «Короткий метр, блок 2»: у «Фільмах» вони є з приміткою «також у добірці…», у «Добірках» — сама добірка «завантажено 3 з 5»',
    'Порядок: спершу нещодавно увімкнені (найсвіжіше першим), далі за абеткою (uk_UA). Тут нічого ще не вмикали',
    'Тап по рядку → профіль фільму / добірки. Постер і колаж добірки VoiceOver пропускає',
    'Пам’ять: «Займає N МБ з X вільних» (A_Mem). Працює без інтернету; звукопис лишається, поки його не видалять',
    'Картку «Підготовка до сеансу» (sheet після першого завантаження) малює секція D',
    'Статус виділено кольором, але лишається й текстом: «завантажено» — зелений, «доступне оновлення» — помаранчевий, у процесі — синій. Частково завантажена добірка — без кольору',
    'Поділ «Фільми» / «Добірки» — як у каталозі «Фільми» (один патерн, зауваження Тараса). Стартовий сегмент — «Фільми»',
    'Довгий список прокручується: рядки нижче видимої області лишаються в порядку фокуса, але без рамки на макеті',
  ],
});
return [r.S.block.id, AL.fit(r.S)];
