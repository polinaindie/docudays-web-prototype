const E = {};
// Viewing screen skeleton. opts: {name, title, value, tip, banner:{title,text,kind}, slots:[{label,kind}]}
// Focus slots: 1 heading, 2 status (value OR banner message), 3 main action. Actions group is bottom-anchored.
E.view = async (opts) => {
  const S = await dd.screen('E', { name: opts.name });
  const c = S.content;
  c.itemSpacing = 12;
  const h1 = dd.text(c, opts.title, 'Title1/Emphasized', 'label', { name: 'Heading' });
  let val = null, tip = null, banner = null;
  if (opts.banner) banner = await dd.banner(c, opts.banner);
  else {
    val = dd.text(c, opts.value, 'Title3/Regular', 'label', { name: 'Status value' });
    if (opts.tip) tip = dd.text(c, opts.tip, 'Body/Regular', 'label2', { name: 'Tip' });
  }
  const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'spacer'; sp.fills = []; sp.layoutGrow = 1; sp.layoutSizingHorizontal = 'FILL';
  const grp = dd.stack(c, { gap: opts.slots.length > 4 ? 4 : 8, name: 'Actions' });
  const btns = [];
  for (const s of opts.slots) btns.push(await dd.button(grp, s.label, s.kind));
  return { S, c, h1, val, tip, banner, btns, grp };
};
// S3 alert: stacked buttons, destructive action on top (red), "Скасувати" below, initial VO focus on "Скасувати"
E.alert = async (S, { title, text, primary, secondary = 'Скасувати' }) => {
  const scr = S.screen;
  const ov = figma.createFrame(); scr.appendChild(ov); ov.layoutPositioning = 'ABSOLUTE';
  ov.resize(375, 667); ov.x = 0; ov.y = 0; ov.name = 'Alert overlay'; ov.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.6 }];
  const a = await dd.inst(ov, dd.C.alert, { Buttons: '2 Stacked' }, {
    Title: title, Description: text || '', 'Show description': !!text, 'Show text field': false,
    'Primary Action': primary, 'Secondary Action': secondary,
  });
  a.x = (375 - a.width) / 2; a.y = (667 - a.height) / 2;
  const pt = a.findOne(n => n.type === 'TEXT' && n.characters === primary);
  if (pt) dd.fillVar(pt, 'red');
  return a;
};
E.alertNodes = (a, primary) => {
  const tx = (s) => a.findOne(n => n.type === 'TEXT' && n.characters === s);
  return { title: a.findOne(n => n.type === 'TEXT' && n.characters.endsWith('?')), primary: tx(primary).parent, cancel: tx('Скасувати').parent };
};
const col = dd.collections[0];
const S = await dd.screen('E', { name: 'US-13 · Список фільмів добірки · Вибір фільму' });
const c = S.content; c.itemSpacing = 8; c.paddingLeft = c.paddingRight = 0;
const hd = dd.stack(c, { gap: 4, name: 'Heading block' }); hd.paddingLeft = hd.paddingRight = 16;
const h1 = dd.text(hd, 'Фільми добірки', 'Title1/Emphasized', 'label', { name: 'Heading' });
const sub = dd.text(hd, col.t, 'Body/Regular', 'label2', { name: 'Status value' });
const list = dd.list(c, 'Films list');
const rows = [];
for (const [i, t] of col.films.entries()) {
  const f = dd.film(t);
  rows.push(await dd.row(list, { title: t, subtitle: (i === 1 ? 'Зараз звучить · ' : '') + dd.fmtMin(f.min) + ' · завантажено', chevron: false, tall: true }));
  if (i < col.films.length - 1) dd.sep(list);
}
const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'spacer'; sp.fills = []; sp.layoutGrow = 1; sp.layoutSizingHorizontal = 'FILL';
const wrap = dd.stack(c, { gap: 0, name: 'Actions' }); wrap.paddingLeft = wrap.paddingRight = 16;
const close = await dd.button(wrap, 'Закрити список', 'secondary');
await dd.annotate(S, {
  us: 'US-13', title: 'Список фільмів добірки', state: 'Вибір фільму (аркуш поверх екрана «Перегляд», відкривається кнопкою «Відкрити список фільмів добірки»)',
  focus: [
    { node: h1, name: 'Заголовок', trait: 'heading', vo: 'Фільми добірки. Заголовок' },
    { node: sub, name: 'Добірка', vo: 'Короткий метр, блок 2' },
    { node: rows[0], name: 'Рядок 1', trait: 'button', vo: '1. Хор, 12 хвилин, завантажено' },
    { node: rows[1], name: 'Рядок 2 (поточний)', trait: 'button', vo: '2. Сіль і хліб, 15 хвилин, завантажено, зараз звучить' },
    { node: rows[2], name: 'Рядок 3', trait: 'button', vo: '3. Зимові бджоли, 18 хвилин, завантажено' },
    { node: rows[3], name: 'Рядок 4', trait: 'button', vo: '4. Нічна зміна, 14 хвилин, завантажено' },
    { node: rows[4], name: 'Рядок 5', trait: 'button', vo: '5. Перший сніг, 11 хвилин, завантажено' },
    { node: close, name: 'Закрити', trait: 'button', vo: 'Закрити список' },
  ],
  announce: ['При відкритті: «Фільми добірки»', 'Після вибору: аркуш закривається, голос: «[Назва], фільм N з 5. Слухаю» і починається прослуховування вибраного фільму (AC5)'],
  signals: ['Успіх: звук + вібрація (success) — коли вибраний фільм знайдено'],
  actions: ['Власних custom actions немає: рядок = одна дія «слухати цей фільм»'],
  notes: [
    'VO-текст рядків за S1: «[№]. [Назва], [12 хвилин], [статус]»; на екрані скорочено «12 хв»',
    'Поточний фільм позначено текстом «Зараз звучить», а не кольором чи іконкою; шеврона немає — це вибір, а не перехід',
    'TBD: список як аркуш; можливий варіант — повноекранний. Ручний вибір (AC7) — також тут, якщо порядок змінився',
  ],
});
return S.block.id;
