// ===== team B common =====
const B = {};
B.ST = { // user state: downloaded 'Береги світло' + collection films Хор, Сіль і хліб; update available for 'Як звучить степ'
  'Береги світло': 'Завантажено', 'Вода пам\'ятає': 'Не завантажено', 'Зимові бджоли': 'Не завантажено',
  'Кордон о сьомій': 'Не завантажено', 'Листи до моря': 'Не завантажено', 'Ми ще тут': 'Не завантажено',
  'Нічна зміна': 'Не завантажено', 'Острів дітей': 'Не завантажено', 'Перший сніг': 'Не завантажено',
  'Сіль і хліб': 'Завантажено', 'Хор': 'Завантажено', 'Як звучить степ': 'Доступне оновлення',
};
B.sorted = () => dd.films.slice().sort((a, b) => a.t.localeCompare(b.t, 'uk'));
B.sub = (f, st) => f.type + ' · ' + dd.fmtMin(f.min) + ' · ' + (st || B.ST[f.t]);
// full-bleed content: zero side padding, children add their own 16pt inset
B.fullBleed = (S) => { S.content.paddingLeft = 0; S.content.paddingRight = 0; S.content.paddingTop = 0; S.content.itemSpacing = 0; S.content.paddingBottom = 0; };
B.inset = (parent, name = 'Inset', gap = 8, v = 8) => dd.stack(parent, { gap, pad: [v, 16], name });
B.heading = (parent, txt) => { const w = B.inset(parent, 'Section header', 0, 8); w.paddingTop = 16; return dd.text(w, txt, 'Title3/Emphasized', 'label', { name: 'Heading' }); };
B.fixRow = (r) => {
  const d = r.findOne(x => x.name === 'Detail' && x.type === 'FRAME'); if (d) d.visible = false;
  for (const n of ['Title', 'Subtitle']) { const t = r.findOne(x => x.type === 'TEXT' && x.name === n); if (t) { t.textAutoResize = 'HEIGHT'; t.layoutSizingHorizontal = 'FILL'; } }
  for (const n of ['Contents', 'Title and Trailing Accessories', 'Title and Detail']) { const f = r.findOne(x => x.name === n); if (f) f.layoutSizingVertical = 'HUG'; }
  r.layoutSizingVertical = 'HUG'; r.minHeight = 60;
  return r;
};
B.filmRows = async (list, films, st, startIdx = 0) => {
  const rows = [];
  for (let i = 0; i < films.length; i++) {
    const f = films[i];
    rows.push(B.fixRow(await dd.row(list, { title: f.t, subtitle: B.sub(f, st ? st[f.t] : null), name: 'Row · Фільм · ' + f.t })));
  }
  return rows;
};
B.collRow = async (list, c, status) => B.fixRow(await dd.row(list, { title: c.t, subtitle: 'Добірка · ' + c.films.length + ' фільмів · ' + c.dur + ' · ' + status, name: 'Row · Добірка · ' + c.t }));
B.keyboard = async (S) => {
  const k = await dd.inst(S.screen, dd.C.keyboard, { Type: 'Letters - Lowercase' });
  k.layoutPositioning = 'ABSOLUTE'; k.x = -13; k.y = 667 - k.height; k.name = 'System keyboard (dictation mic available)';
  let n = 0; for (let pass = 0; pass < 3; pass++) for (const i of k.findAll(x => x.type === 'INSTANCE' && 'Mode' in x.componentProperties)) { if (i.componentProperties.Mode.value !== 'Dark') { try { i.setProperties({ Mode: 'Dark' }); n++; } catch (e) {} } }
  return k;
};
// ===== end common =====

// S4 banner: message (one focus element: title + text [+ summary]) and its button (separate focus element)
B.banner = async (parent, { title, text = null, summary = null, action = null, kind = 'problem' }) => {
  const color = kind === 'problem' ? 'orange' : kind === 'success' ? 'green' : 'blue';
  const glyph = kind === 'problem' ? dd.G.warn : kind === 'success' ? dd.G.checkCircle : dd.G.info;
  const box = dd.stack(parent, { gap: 12, pad: 16, name: 'Banner · ' + kind, fill: 'bg2', radius: 12, stroke: color });
  const msg = dd.stack(box, { gap: 6, name: 'Message (one focus element)' });
  const head = dd.stack(msg, { dir: 'H', gap: 10, name: 'Head' });
  dd.icon(head, glyph, 20, color);
  dd.text(head, title, 'Headline/Regular', 'label', { name: 'Banner title' });
  if (text) dd.text(msg, text, 'Body/Regular', 'label');
  if (summary) dd.text(msg, summary, 'Body/Regular', 'label2');
  const btn = action ? await dd.button(box, action, 'primary') : null;
  return { box, msg, btn };
};
// ---- US-06 collection profile builder ----
B.COLL = dd.collections[0];
B.profile = async (name, o) => {
  // o: {summary, btn, banner:{title,text,action,kind}, statuses:[5]}
  const S = await dd.screen('B', { name, nav: { title: '', style: 'Default', back: 'Фільми' }, tab: 1 });
  B.fullBleed(S);
  const c = S.content;
  const top = B.inset(c, 'Collection header', 12, 8);
  const h1 = dd.title(top, B.COLL.t);
  let sum = null, main = null, msg = null;
  if (o.banner) { const bn = await B.banner(top, Object.assign({ summary: o.summary }, o.banner)); msg = bn.msg; main = bn.btn; }
  else { sum = dd.body(top, o.summary, 'label'); msg = sum; main = await dd.button(top, o.btn, 'primary'); }
  const hw = B.inset(c, 'Section header', 0, 8); hw.paddingTop = 8;
  const h2 = dd.text(hw, 'Фільми в порядку показу', 'Title3/Emphasized', 'label', { name: 'Heading' });
  const l = dd.list(c, 'Films list');
  const rows = [];
  for (let i = 0; i < B.COLL.films.length; i++) {
    const f = dd.film(B.COLL.films[i]);
    rows.push(B.fixRow(await dd.row(l, { title: (i + 1) + '. ' + f.t, subtitle: dd.fmtMin(f.min) + ' · ' + o.statuses[i], name: 'Row · ' + (i + 1) + '. ' + f.t })));
  }
  return { S, h1, msg, main, h2, rows };
};
B.rowVo = ['1. Хор, 12 хвилин', '2. Сіль і хліб, 15 хвилин', '3. Зимові бджоли, 18 хвилин', '4. Нічна зміна, 14 хвилин', '5. Перший сніг, 11 хвилин'];
// msgVo: what VO reads for slot 2 (summary or banner message); mainVo: slot 3
B.profileFocus = (P, msgVo, mainVo, st, mainName = 'Головна кнопка (3-й слот)') => [
  { node: P.h1, name: 'Назва добірки', trait: 'heading', vo: B.COLL.t + '. Заголовок' },
  { node: P.msg, name: P.main && P.msg !== P.main && P.msg.name.startsWith('Message') ? 'Повідомлення банера + підсумок (один елемент)' : 'Підсумок', vo: msgVo },
  { node: P.main, name: mainName, trait: 'button', vo: mainVo },
  { node: P.h2, name: 'Розділ', trait: 'heading', vo: 'Фільми в порядку показу. Заголовок' },
  { node: P.rows[0], name: 'Фільм у списку (один елемент)', trait: 'button', vo: B.rowVo[0] + ', ' + st[0].toLowerCase() + '. 1 з 5' },
  { node: P.rows[1], name: 'Фільм у списку', trait: 'button', vo: B.rowVo[1] + ', ' + st[1].toLowerCase() + '. 2 з 5' },
];
B.rowActions = 'Рядок фільму: «Завантажити звукоопис» (якщо не завантажено), «Видалити звукоопис» (якщо завантажено); дотик відкриває профіль фільму';
