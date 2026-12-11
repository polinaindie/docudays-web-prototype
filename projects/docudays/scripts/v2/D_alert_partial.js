// ===== D common (prepended into every D_*.js by D_build.py; edit here, then rebuild) =====
const D = {};
D.FILM = dd.film('2000 метрів до Андріївки');                       // фільм у залі / на «Завантажених»
D.FREE = '2 ГБ';                                     // A_Mem.gb(2048)
D.TINT = '#0A2A52';                                  // DD.tintedBlue
D.filmSub = (f) => `${f.type} · ${dd.fmtMin(f.min)} · завантажено`;
D.filmVO = (f, i = 1, n = 1) => `${f.t}, ${f.type.toLowerCase()}, ${D.voiceMin(f.min)}, завантажено, ${i} з ${n}`;
D.plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; if (m10 === 1 && m100 !== 11) return a; if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return b; return c; };
D.voiceMin = (m) => { const h = Math.floor(m / 60), mm = m % 60; const p = []; if (h) p.push(`${h} ${D.plural(h, 'година', 'години', 'годин')}`); if (mm || !h) p.push(`${mm} ${D.plural(mm, 'хвилина', 'хвилини', 'хвилин')}`); return p.join(' '); };

// DDButton(style: .tinted): темно-синя підкладка, білий semibold (у залі й у картці)
D.tinted = (parent, label) => {
  const b = figma.createFrame(); parent.appendChild(b); b.name = 'Button · ' + label + ' (Tinted)';
  b.layoutMode = 'HORIZONTAL'; b.primaryAxisAlignItems = 'CENTER'; b.counterAxisAlignItems = 'CENTER';
  b.paddingLeft = b.paddingRight = 12; b.paddingTop = b.paddingBottom = 14; b.cornerRadius = 12;
  b.fills = [{ type: 'SOLID', color: h.hex(D.TINT) }];
  b.layoutSizingHorizontal = 'FILL'; b.layoutSizingVertical = 'HUG'; b.minHeight = 50;
  dd.text(b, label, 'Body/Emphasized', 'label', { align: 'CENTER' });
  return b;
};
D.spacer = (parent) => { const s = figma.createFrame(); parent.appendChild(s); s.name = 'spacer'; s.fills = []; s.resize(10, 1); s.layoutSizingHorizontal = 'FILL'; s.layoutGrow = 1; return s; };

// DDRow: мініатюра 76 + назва + підзаголовок + шеврон; один фокус
D.row = (parent, { title, sub, poster }) => {
  const r = dd.stack(parent, { dir: 'H', gap: 12, pad: [10, 0], name: 'Row · ' + title });
  r.minHeight = 44;
  dd.poster(r, poster || title, 76);
  const col = dd.stack(r, { gap: 2, name: 'Text' }); col.layoutGrow = 1;
  dd.text(col, title, 'Body/Regular', 'label');
  dd.text(col, sub, 'Subheadline/Regular', 'label2');
  dd.rowChevron(r, dd.icon(r, dd.G.chevron, 14, 'label2'), true);
  return r;
};

// Вкладка «Завантажені» (MyFilmsView): навбар схований, заголовок у контенті. o: {rows:[{title,sub,poster}], mem, empty}
D.downloads = async (name, o = {}) => {
  const S = await dd.screen('D', { name, nav: null, tab: 2 });
  const c = S.content; c.itemSpacing = 16;
  const R = { S, c };
  R.head = dd.title(c, 'Завантажені');
  if (o.empty) {
    R.h2 = dd.text(c, 'Тут будуть завантажені фільми', 'Title2/Emphasized', 'label', { name: 'Heading 2' });
    R.txt = dd.text(c, 'Завантажте звукоопис заздалегідь, де є інтернет, і він з\'явиться тут. Він лишається на телефоні, поки ви його не видалите.', 'Body/Regular', 'label2');
    D.spacer(c);
    R.go = await dd.button(c, 'Перейти до фільмів', 'primary');
    return R;
  }
  // поділ «Фільми / Добірки», як у каталозі (segmented + заголовок розділу); сегмент — за першим рядком
  const segSel = o.seg || ((o.rows && o.rows[0] && /^Добірка/.test(o.rows[0].sub || '')) ? 'Добірки' : 'Фільми');
  const sw = dd.stack(c, { dir: 'H', gap: 0, name: 'Picker · Розділ завантажених (segmented)' }); sw.minHeight = 44;
  const tr = dd.stack(sw, { dir: 'H', gap: 2, pad: [2, 2], radius: 9, name: 'Track' });
  tr.fills = [{ type: 'SOLID', color: h.hex('#767680'), opacity: 0.24 }];
  for (const lbl of ['Фільми', 'Добірки']) {
    const on = lbl === segSel;
    const sg = dd.stack(tr, { dir: 'H', gap: 0, pad: [6, 8], radius: 7, name: 'Segment · ' + lbl + (on ? ' (selected)' : '') });
    sg.primaryAxisAlignItems = 'CENTER'; sg.minHeight = 28;
    if (on) sg.fills = [{ type: 'SOLID', color: h.hex('#636366') }];
    dd.text(sg, lbl, on ? 'Footnote/Emphasized' : 'Footnote/Regular', 'label', { align: 'CENTER' });
  }
  dd.text(c, segSel, 'Title3/Emphasized', 'label', { name: 'Heading · ' + segSel });
  const g = dd.stack(c, { gap: 0, pad: [0, 16], name: 'A_Group', fill: 'bg2', radius: 12 });
  R.rows = (o.rows || []).map((rw, i) => { if (i) dd.sep(g); return D.row(g, rw); });
  R.mem = dd.text(c, o.mem, 'Footnote/Regular', 'label2', { name: 'Memory' });
  return R;
};
D.downloadsFilm = (name) => D.downloads(name, { rows: [{ title: D.FILM.t, sub: D.filmSub(D.FILM) }], mem: `Займає ${D.FILM.mb} МБ з ${D.FREE} вільних` });

// Sheet «Підготовка до сеансу» поверх «Завантажених». o: {mic:'notAsked'|'granted'|'denied', hp:true, playing:false, starts:false}
D.prep = async (name, o = {}) => {
  const B = await D.downloadsFilm(name);
  const scr = B.S.screen;
  const dim = figma.createFrame(); scr.appendChild(dim); dim.layoutPositioning = 'ABSOLUTE';
  dim.resize(375, 667); dim.x = 0; dim.y = 0; dim.name = 'Sheet dim'; dim.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.55 }];
  const sh = figma.createFrame(); scr.appendChild(sh); sh.layoutPositioning = 'ABSOLUTE';
  sh.name = 'Sheet · Підготовка до сеансу'; sh.resize(375, 637); sh.x = 0; sh.y = 30;
  sh.layoutMode = 'VERTICAL'; sh.primaryAxisSizingMode = 'FIXED'; sh.counterAxisSizingMode = 'FIXED'; sh.itemSpacing = 0; sh.clipsContent = true;
  sh.topLeftRadius = sh.topRightRadius = 12; sh.bottomLeftRadius = sh.bottomRightRadius = 0;
  dd.fillVar(sh, 'bg'); sh.strokes = [{ type: 'SOLID', color: h.hex('#3A3A3C') }]; sh.strokeWeight = 1; sh.strokeAlign = 'INSIDE';
  const navb = figma.createFrame(); sh.appendChild(navb); navb.name = 'Nav bar (inline, без назви)'; navb.fills = []; navb.resize(375, 44); navb.layoutSizingHorizontal = 'FILL';
  const sc = dd.stack(sh, { gap: 16, pad: [8, 16], name: 'ScrollView' }); sc.layoutGrow = 1; sc.layoutSizingVertical = 'FILL'; sc.clipsContent = true;
  const R = { B, S: B.S, sheet: sh, sc };
  R.head = dd.title(sc, 'Підготовка до сеансу');
  R.why = dd.body(sc, 'Щоб звукоопис звучав у потрібному місці, потрібна синхронізація: після «Увімкнути звукоопис» телефон кілька секунд слухає фільм через мікрофон. Мікрофон працює лише під час синхронізації.');
  const mic = o.mic || 'notAsked';
  if (mic === 'notAsked') R.mic = D.tinted(sc, 'Дозволити мікрофон');
  else R.mic = dd.text(sc, mic === 'granted' ? 'Мікрофон дозволено' : 'Мікрофон заборонено. Його можна увімкнути в Налаштуваннях телефону', 'Body/Regular', 'label2', { name: 'DDStatus · мікрофон' });
  R.dnd = dd.body(sc, 'Порада: перед фільмом увімкніть режим «Не турбувати», щоб дзвінки не переривали звукоопис.');
  if (o.hp === false) {
    R.check = dd.text(sc, 'Щоб перевірити звук, підключіть навушники. Підійде й один', 'Body/Regular', 'label2', { name: 'DDStatus · навушники' });
  } else {
    const pl = dd.stack(sc, { gap: 10, name: 'A_InstructionPlayer (один фокус)' });
    R.check = pl;
    await dd.button(pl, o.playing ? 'Зупинити перевірку звуку' : 'Перевірити звук у навушниках, 10 секунд', 'secondary');
    if (o.playing) {
      dd.text(pl, '0:04 з 0:10', 'Body/Regular', 'label', { align: 'CENTER' });
      await dd.progress(pl, 40);
    }
  }
  const bar = dd.stack(sh, { gap: 0, pad: [12, 16], name: 'Bottom inset (завжди видно)', fill: 'bg' });
  R.main = await dd.button(bar, o.starts ? 'Почати синхронізацію' : 'Готово', 'primary');
  return R;
};
D.prepFocus = (R, micVO, checkVO, mainVO) => [
  { node: R.head, name: 'Заголовок (фокус через 0,4 с)', trait: 'heading', vo: 'Підготовка до сеансу' },
  { node: R.why, name: 'Навіщо мікрофон', vo: 'Щоб звукоопис звучав у потрібному місці, потрібна синхронізація: після «Увімкнути звукоопис» телефон кілька секунд слухає фільм через мікрофон. Мікрофон працює лише під час синхронізації.' },
  { node: R.mic, name: micVO[1], trait: micVO[2], vo: micVO[0] },
  { node: R.dnd, name: 'Порада «Не турбувати»', vo: 'Порада: перед фільмом увімкніть режим «Не турбувати», щоб дзвінки не переривали звукоопис.' },
  { node: R.check, name: checkVO[1], trait: checkVO[2], vo: checkVO[0] },
  { node: R.main, name: 'Головна кнопка (закріплена внизу)', trait: 'button', vo: mainVO },
];
D.PREP_NOTES = [
  'Sheet (.sheet(item: store.prep)) поверх RootView: під ним вкладка «Завантажені» з таб-баром; sheet на весь екран закриває таб-бар',
  'Показується один раз: через 3 с після першого «Звукоопис завантажено» (offerPrepAfterDownload), не поверх залу, Тест-панелі чи alert-а; або з профілю фільму «Підготуватися до перегляду»',
  'Закрили жестом вниз без «Готово» — картка не вважається пройденою і з\'явиться перед першим «Увімкнути звукоопис»',
  'Заміняє колишній екран «Готовність» (його з коду видалено)',
];

// Синхронізація (SyncView у DDHallScreen): без навбару й таб-бару, чорний фон, без анімацій
D.sync = async (name, status, o = {}) => {
  const S = await dd.screen('D', { name, nav: null, tab: null });
  const c = S.content; c.itemSpacing = 20; c.paddingTop = 40; c.paddingBottom = 16;
  dd.fillVar(S.screen, 'black');
  const mid = dd.stack(c, { gap: 20, name: 'Status + film' });
  mid.layoutGrow = 1; mid.layoutSizingVertical = 'FILL'; mid.primaryAxisAlignItems = 'CENTER';
  const R = { S, c };
  if (o.loading) {
    // «Фільм знайдено» триває 1–2 с: без написів, лише індикатор завантаження (ProgressView)
    const sp = figma.createFrame(); sp.name = 'Loading indicator (ProgressView)'; sp.fills = []; sp.clipsContent = false;
    mid.appendChild(sp); sp.resize(343, 56); sp.layoutSizingHorizontal = 'FILL'; sp.layoutSizingVertical = 'FIXED';
    const ring = (name, op, arc) => { const e = figma.createEllipse(); e.name = name; sp.appendChild(e); e.resize(44, 44); e.x = (343 - 44) / 2; e.y = 6; e.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity: op }]; e.arcData = arc; return e; };
    ring('Track', 0.25, { startingAngle: 0, endingAngle: Math.PI * 2, innerRadius: 0.86 });
    ring('Arc', 1, { startingAngle: -Math.PI / 2, endingAngle: Math.PI * 0.35, innerRadius: 0.86 });
    R.status = sp;
  } else {
    R.status = dd.text(mid, status, 'Large Title/Emphasized', 'label', { align: 'CENTER', name: 'Status (heading)' });
    R.film = dd.text(mid, D.FILM.t, 'Title3/Regular', 'label2', { align: 'CENTER', name: 'Film title' });
  }
  R.stop = D.tinted(c, 'Зупинити синхронізацію');
  return R;
};
D.syncFocus = (R, statusVO, extra = [], statusName = 'Статус (перший фокус при появі)') => [
  { node: R.status, name: statusName, trait: 'heading', vo: statusVO },
  ...(R.film ? [{ node: R.film, name: 'Назва фільму', vo: D.FILM.t }] : []),
  ...extra,
  { node: R.stop, name: 'Зупинити синхронізацію (завжди внизу)', trait: 'button', vo: 'Зупинити синхронізацію' },
];
D.STOP_ACT = '«Зупинити синхронізацію» → зал закривається, оголошення «Синхронізацію зупинено»';
D.PULSE = 'Пульс очікування кожні 30 с (тихий звук, без вібрації), поки не «Фільм знайдено» (Signal.pulse)';
D.SYNC_NOTES = [
  'Повноекранний (fullScreenCover), без навбару й таб-бару; статус — Large Title по центру, назва фільму — Title 3, обидві кнопки Tinted (темно-синя підкладка)',
  'Оголошення лише при зміні стану (onChange syncStatus); VoiceOver-лейбл статусу — без лапок «»',
];

// dd.alert з вибором розкладки кнопок: iOS ставить кнопки стовпчиком, коли довгі підписи не влазять поруч
D.alert = async (S, { title, text, primary, secondary = null, tertiary = null, stacked = false }) => {
  const a = await dd.alert(S, { title, text, primary, secondary });
  if (stacked) {
    const comp = await dd.variant(dd.C.alert, { Buttons: tertiary ? '3 Stacked' : '2 Stacked' });
    a.swapComponent(comp);
    dd.setProps(a, { Title: title, Description: text || '', 'Show description': !!text, 'Show text field': false, 'Primary Action': primary, 'Secondary Action': secondary || '', 'Tertiary Action': tertiary || '' });
    // у варіанті «3 Stacked» кіту верхня кнопка не зв'язана з властивістю Primary Action (лишається «Action») — виставляємо текст напряму
    for (const t of a.findAll(n => n.type === 'TEXT' && n.characters === 'Action')) { await figma.loadFontAsync(t.fontName); t.characters = primary; }
    a.x = (375 - a.width) / 2; a.y = (667 - a.height) / 2;
  }
  return a;
};
// ===== end D common =====
// ==== body ====
const C = dd.collections[0];               // «Короткий метр, блок 2», 5 фільмів
const ready = ['Бій', 'В очікуванні', 'Паром Пливе'];
const rest = C.films.filter(t => !ready.includes(t));
const usedMB = ready.reduce((a, t) => a + dd.film(t).mb, 0), restMB = rest.reduce((a, t) => a + dd.film(t).mb, 0);
const R = await D.downloads('Увімкнути звукоопис · Alert: неповна добірка', {
  rows: [{ title: C.t, sub: `Добірка · ${C.films.length} фільмів · ${C.dur} · завантажено ${ready.length} з ${C.films.length}`, poster: ready[0] }],
  mem: `Займає ${usedMB} МБ з ${D.FREE} вільних`,
});
const title = `Завантажено ${ready.length} з ${C.films.length} фільмів добірки`;
const msg = `Звукоопис вмикається, коли завантажено всю добірку. Завантажити решту: ${restMB} МБ`;
// SwiftUI .alert: «Завантажити решту», «Скасувати» (role: .cancel). «Увімкнути без них» немає: добірку вмикають, лише коли завантажено всі фільми
const A = await D.alert(R.S, { title, text: msg, primary: 'Завантажити решту', secondary: 'Скасувати', stacked: true });
A.name = 'Alert · partialPrompt';
const tx = (s) => A.findOne(n => n.type === 'TEXT' && n.characters === s) || A;
await dd.annotate(R.S, {
  us: 'Увімкнути звукоопис', title: 'Alert перед залом', state: `Добірку «${C.t}» завантажено не всю (store.partialPrompt)`,
  focus: [
    { node: tx(title), name: 'Alert: заголовок + повідомлення', trait: 'alert', vo: `${title}. ${msg}` },
    { node: tx('Завантажити решту'), name: 'Верхня кнопка (primary)', trait: 'button', vo: 'Завантажити решту' },
    { node: tx('Скасувати'), name: 'Нижня кнопка (cancel)', trait: 'button', vo: 'Скасувати' },
  ],
  actions: ['«Завантажити решту» → завантаження фільмів, яких бракує (' + rest.join(', ') + ')', '«Скасувати» → alert закривається, добірку не вмикаємо (її вмикають лише коли завантажено всі фільми)'],
  notes: [
    'Дві кнопки: «Завантажити решту» і «Скасувати»; «Увімкнути без них» немає',
    'Показується до залу: добірку вмикають, лише коли завантажено всі фільми. Профіль добірки кнопки «Увімкнути звукоопис» не має, поки не завантажено все; цей alert — з рядка добірки в «Завантажених»',
    `Мок: завантажено ${ready.join(', ')} (${usedMB} МБ); бракує ${rest.join(', ')} (${restMB} МБ)`,
  ],
});
return R.S.block.id;
