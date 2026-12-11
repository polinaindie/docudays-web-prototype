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
const r = await build('US-04 · Профіль фільму · Фільм більше недоступний (TBD)', {
  status: { type: 'banner', kind: 'info', title: 'Фільм більше недоступний', text: 'Звукоопис можна видалити, щоб звільнити 48 МБ' },
  btn: 'Видалити звукоопис', btnKind: 'destructive', btnOutside: true,
});
await dd.annotate(r.S, {
  us: 'US-04', title: 'Профіль фільму', state: 'Фільм більше недоступний (TBD, пропозиція лида)',
  focus: [
    { node: r.h1, name: 'Назва', trait: 'heading', vo: f.t + '. Заголовок' },
    { node: r.status, name: 'Статус', vo: 'Фільм більше недоступний. Звукоопис можна видалити, щоб звільнити 48 МБ' },
    { node: r.btn, name: 'Головна кнопка', trait: 'button', vo: 'Видалити звукоопис' },
    { node: r.desc, name: 'Короткий опис', vo: 'Родина лишається в прифронтовому місті, щоб берегти світло для сусідів.' },
    { node: r.facts, name: 'Факти (один елемент)', vo: FACTS_VO },
  ],
  announce: ['При відкритті профілю: «Фільм більше недоступний»'],
  signals: ['Немає'],
  actions: [],
  notes: ['TBD (US-04 п.11; US-05: що робити із завантаженим звукописом після завершення прав — питання до юристів Docudays)', 'Пропозиція: статус «Фільм більше недоступний», головна кнопка в 3-му слоті — «Видалити звукоопис» (за підтвердженням, як S3). Якщо звукоопис не завантажено — кнопки немає, 3-й слот порожній', 'Альтернатива: звукоопис лишається на пристрої, поки користувач не видалить сам (US-05 п.12) — тоді кнопка не потрібна', 'Синхронізація і перегляд для такого фільму недоступні (TBD)'],
});
return [r.S.block.id, r.overflow];
