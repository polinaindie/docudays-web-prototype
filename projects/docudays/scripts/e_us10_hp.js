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
const V = await E.view({
  name: 'US-10 · Перегляд · Навушники від\'єднано',
  title: 'Береги світло',
  banner: { kind: 'problem', title: 'Навушники від\'єднано', text: 'Звукоопис на паузі, 34 хв з 92. Підключіть навушники. Синхронізація продовжиться сама' },
  slots: [{ label: 'Продовжити', kind: 'primary' }, { label: 'Синхронізувати знову', kind: 'secondary' }, { label: 'Завершити перегляд', kind: 'secondary' }],
});
await dd.annotate(V.S, {
  us: 'US-10', title: 'Перегляд', state: 'Навушники від\'єднано (повідомлення висить, доки не зміниться стан)',
  focus: [
    { node: V.h1, name: 'Назва', trait: 'heading', vo: 'Береги світло. Заголовок' },
    { node: V.banner, name: 'Повідомлення замість статусу (один елемент)', vo: 'Навушники від\'єднано. Звукоопис на паузі, 34 хв з 92. Підключіть навушники. Синхронізація продовжиться сама' },
    { node: V.btns[0], name: 'Головна дія (3-й слот)', trait: 'button', vo: 'Продовжити' },
    { node: V.btns[1], name: 'Синхронізувати знову', trait: 'button', vo: 'Синхронізувати знову' },
    { node: V.btns[2], name: 'Завершити перегляд', trait: 'button', vo: 'Завершити перегляд' },
  ],
  announce: ['Одразу при від\'єднанні: «Навушники від\'єднано. Звукоопис на паузі» (AC8)', 'Після повторного підключення: автоматична синхронізація (AC9), оголошення «Синхронізую»'],
  signals: ['Проблема: вібрація (problem). Звукового сигналу з динаміка немає — динамік заборонений (AC8)'],
  actions: ['Власних custom actions немає'],
  notes: [
    'Паузу виконує система негайно, до будь-якої дії користувача',
    'Повідомлення без таймера й тоста; зникає лише після повторного підключення і синхронізації',
    'Повідомлення стоїть на місці статусу, тому головна кнопка лишається 3-м слотом фокусу (S6); власної кнопки в повідомленні немає — синхронізація продовжується сама, «Продовжити» — запасний шлях',
    'TBD: чи читає VoiceOver це оголошення через динамік, коли навушників немає (питання до тесту)',
  ],
});
return V.S.block.id;
