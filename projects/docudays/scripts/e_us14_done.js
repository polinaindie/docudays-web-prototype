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
const S = await dd.screen('E', { name: 'US-14 · Перегляд завершено · Опції після перегляду' });
const c = S.content; c.itemSpacing = 12;
const h1 = dd.text(c, 'Перегляд завершено', 'Title1/Emphasized', 'label', { name: 'Heading' });
const val = dd.text(c, 'Береги світло. Звукоопис залишився на телефоні', 'Title3/Regular', 'label', { name: 'Status value' });
const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'spacer'; sp.fills = []; sp.layoutGrow = 1; sp.layoutSizingHorizontal = 'FILL';
const grp = dd.stack(c, { gap: 8, name: 'Actions' });
const b1 = await dd.button(grp, 'До фільмів', 'primary');
const b2 = await dd.button(grp, 'Видалити звукоопис, звільнить 48 МБ', 'destructive');
const b3 = await dd.button(grp, 'Поділитися враженнями, відкриється форма в браузері', 'secondary');
await dd.annotate(S, {
  us: 'US-14', title: 'Перегляд завершено', state: 'Перегляд завершено (без таб-бару)',
  focus: [
    { node: h1, name: 'Заголовок', trait: 'heading', vo: 'Перегляд завершено. Заголовок' },
    { node: val, name: 'Статус', vo: 'Береги світло. Звукоопис залишився на телефоні' },
    { node: b1, name: 'Головна дія (3-й слот)', trait: 'button', vo: 'До фільмів' },
    { node: b2, name: 'Видалити', trait: 'button', vo: 'Видалити звукоопис, звільнить 48 МБ' },
    { node: b3, name: 'Відгук', trait: 'button', vo: 'Поділитися враженнями, відкриється форма в браузері' },
  ],
  announce: ['Коли доріжка закінчилася: «Фільм завершено» (AC9)', 'При відкритті екрана (перша фраза): «Перегляд завершено» (AC1)'],
  signals: ['Завершення: звук + вібрація (finish) — коли доріжка закінчилася (AC9)'],
  actions: ['Власних custom actions немає'],
  notes: [
    '«До фільмів» відкриває вкладку «Фільми» (AC6); файл за замовчуванням лишається на телефоні, автовидалення немає (AC3, AC8)',
    '«Видалити звукоопис» відкриває підтвердження (S3, див. блок «Підтвердження видалення»); червоний шрифт на чорному, стан не передано лише кольором',
    '«Поділитися враженнями» відкриває зовнішню форму в браузері; оцінок і опитувань у застосунку немає (AC7)',
    'Таб-бару і навбару на екрані немає',
    'TBD: чи доступна зовнішня форма зі скрінрідером (питання до Docudays)',
  ],
});
return S.block.id;
