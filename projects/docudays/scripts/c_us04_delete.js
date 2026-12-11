const f = dd.film('Береги світло');
const DESC = 'Родина лишається в прифронтовому місті, щоб берегти світло для сусідів.';
const FACTS_VO = 'Режисер Олена Мирошник. Країна Україна. Рік 2025. Тривалість 1 година 32 хвилини. Мова оригіналу українська. Мовна версія оригінальна. Звукоопис створили: команда «Чути кіно», голос Ірина Лук\'яненко';
const msgBox = (parent, kind, title, text) => {
  const color = { problem: 'orange', info: 'blue', success: 'green' }[kind];
  const glyph = { problem: dd.G.warn, info: dd.G.info, success: dd.G.checkCircle }[kind];
  const b = dd.stack(parent, { gap: 12, pad: 16, name: 'Banner · ' + kind, fill: 'bg2', radius: 12, stroke: color });
  const msg = dd.stack(b, { gap: 6, name: 'Повідомлення (один фокус)' });
  const head = dd.stack(msg, { dir: 'H', gap: 10, name: 'Head' });
  dd.icon(head, glyph, 20, color);
  dd.text(head, title, 'Headline/Regular', 'label');
  if (text) dd.text(msg, text, 'Body/Regular', 'label');
  return { b, msg };
};
// o: {status:{type:'text'|'progress'|'banner', ...}, btn, btnKind, version, tail:'delete'|'cancelUpdate'|null, gap}
const build = async (name, o) => {
  const S = await dd.screen('C', { name, nav: { title: '', style: 'Default', back: 'Фільми' }, tab: 1 });
  const c = S.content; c.itemSpacing = o.gap || 12;
  const r = { S, c };
  r.h1 = dd.title(c, f.t);
  const st = o.status;
  let host = c;
  if (st.type === 'banner') {
    const m = msgBox(c, st.kind, st.title, st.text); r.status = m.msg; host = o.btnOutside ? c : m.b;
  } else if (st.type === 'progress') {
    r.status = dd.stack(c, { gap: 8, name: 'Статус (один фокус)' });
    dd.text(r.status, st.text, 'Headline/Regular', 'label');
    await dd.progress(r.status, st.pct);
    if (st.sub) dd.text(r.status, st.sub, 'Subheadline/Regular', 'label2');
  } else {
    r.status = dd.stack(c, { dir: 'H', gap: 10, name: 'Статус (один фокус)' });
    if (st.icon) dd.icon(r.status, st.icon, 20, 'green');
    dd.text(r.status, st.text, 'Body/Regular', 'label2');
  }
  r.btn = await dd.button(host, o.btn, o.btnKind || 'primary');
  if (o.after) r.after = await dd.button(c, o.after, 'secondary');
  r.desc = dd.body(c, DESC);
  r.facts = dd.stack(c, { gap: 4, name: 'Facts' });
  const lines = [['Режисер', f.dir], ['Країна', f.country], ['Рік', f.year], ['Тривалість', dd.fmtMin(f.min)], ['Мова оригіналу', f.lang], ['Мовна версія', f.ver]];
  if (o.version) lines.push(['Версія для синхронізації', o.version]);
  lines.push(['', f.ad]);
  for (const [k, v] of lines) dd.text(r.facts, k ? k + ': ' + v : v, 'Subheadline/Regular', k ? 'label' : 'label2');
  if (o.tail === 'delete') r.tail = await dd.button(c, 'Видалити звукоопис', 'destructive');
  if (o.tail === 'cancelUpdate') r.tail = await dd.button(c, 'Скасувати оновлення', 'secondary');
  r.overflow = c.children[c.children.length - 1].y + c.children[c.children.length - 1].height - c.height;
  return r;
};
const BTN_NOTE = 'Головна кнопка завжди на 3-му місці фокусу і в тому самому місці екрана; змінюється лише її назва';
const r = await build('US-04 · Профіль фільму · Підтвердження видалення звукопису', {
  status: { type: 'text', text: 'Звукоопис завантажено. Фільм доступний офлайн', icon: dd.G.checkCircle },
  btn: 'Підготуватися до перегляду', tail: 'delete',
});
// dd.alert supports only side-by-side; long label needs the stacked variant
const scr = r.S.screen;
const ov = figma.createFrame(); scr.appendChild(ov); ov.layoutPositioning = 'ABSOLUTE';
ov.resize(375, 667); ov.x = 0; ov.y = 0; ov.name = 'Alert overlay'; ov.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.6 }];
const a = await dd.inst(ov, dd.C.alert, { Buttons: '2 Stacked' }, {
  Title: 'Видалити звукоопис?', Description: 'Звільнить 48 МБ. Завантажити можна знову.', 'Show description': true, 'Show text field': false,
  'Primary Action': 'Видалити звукоопис', 'Secondary Action': 'Скасувати',
});
a.x = (375 - a.width) / 2; a.y = (667 - a.height) / 2;
const td = a.findOne(n => n.name === 'Title and Description');
const b1 = a.findOne(n => n.name.startsWith('Button 1'));
const b2 = a.findOne(n => n.name.startsWith('Button 2'));
await dd.annotate(r.S, {
  us: 'US-04', title: 'Профіль фільму', state: 'Підтвердження видалення звукопису (alert)',
  focus: [
    { node: b2, name: 'Скасувати: початковий фокус VO (ставиться програмно)', trait: 'button', vo: 'Скасувати' },
    { node: td, name: 'Заголовок і текст alert (один елемент)', trait: 'alert', vo: 'Видалити звукоопис? Звільнить 48 МБ. Завантажити можна знову.' },
    { node: b1, name: 'Деструктивна дія', trait: 'button', vo: 'Видалити звукоопис' },
  ],
  announce: ['Після видалення: «Звукоопис видалено. Звільнено 48 МБ». Статус профілю стає «Звукоопис не завантажено, 48 МБ»'],
  signals: ['Немає: після видалення сигналу не граємо (S3)'],
  actions: [],
  notes: ['Системний Alert поверх «Завантажено»; екран під ним для VoiceOver недоступний', 'S3: кнопки стовпчиком, зверху деструктивна з повним лейблом, знизу «Скасувати»; початковий фокус на «Скасувати», щоб не видалити випадково', 'Порядок свайпом — візуальний: заголовок, «Видалити звукоопис», «Скасувати»; номери на екрані показують початковий фокус першим'],
});
return r.S.block.id;
