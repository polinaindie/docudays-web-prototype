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
  name: 'US-13 · Перегляд добірки · Фільм завершено, чекаю наступний',
  title: 'Сіль і хліб',
  value: 'Фільм 2 з 5 завершено. Чекаю наступний: Зимові бджоли',
  slots: [{ label: 'Пауза', kind: 'primary' }, { label: 'Синхронізувати знову', kind: 'secondary' }, { label: 'Попередній: Хор', kind: 'secondary' }, { label: 'Наступний: Зимові бджоли', kind: 'secondary' }, { label: 'Відкрити список фільмів добірки', kind: 'secondary' }, { label: 'Завершити перегляд', kind: 'secondary' }],
});
await dd.annotate(V.S, {
  us: 'US-13', title: 'Перегляд добірки', state: 'Фільм завершено, чекаю наступний (без підтвердження від користувача)',
  focus: [
    { node: V.h1, name: 'Назва', trait: 'heading', vo: 'Сіль і хліб. Заголовок' },
    { node: V.val, name: 'Статус', vo: 'Фільм 2 з 5 завершено. Чекаю наступний: Зимові бджоли' },
    { node: V.btns[0], name: 'Головна дія (3-й слот)', trait: 'button', vo: 'Пауза' },
    { node: V.btns[1], name: 'Синхронізувати знову', trait: 'button', vo: 'Синхронізувати знову' },
    { node: V.btns[2], name: 'Попередній', trait: 'button', vo: 'Попередній: Хор' },
    { node: V.btns[3], name: 'Наступний', trait: 'button', vo: 'Наступний: Зимові бджоли' },
    { node: V.btns[4], name: 'Список фільмів', trait: 'button', vo: 'Відкрити список фільмів добірки' },
    { node: V.btns[5], name: 'Завершити перегляд', trait: 'button', vo: 'Завершити перегляд' },
  ],
  announce: ['«Фільм 2 з 5 завершено. Чекаю наступний: Зимові бджоли» (AC1)', 'Коли наступний фільм знайдено: «Зимові бджоли, фільм 3 з 5» (AC3)'],
  signals: ['Завершення: звук + вібрація (finish) — на початку цього стану', 'Успіх: звук + вібрація (success) — коли наступний фільм знайдено', 'Пульс очікування тут не грає (тільки на екрані «Синхронізація»)'],
  actions: ['Власних custom actions немає'],
  notes: ['Порядок кнопок однаковий в усіх станах добірки: Пауза, Синхронізувати знову, Попередній, Наступний, Відкрити список фільмів добірки, Завершити перегляд (S6, S10)', 'Кожен фільм добірки доступний і окремо (AC9); добірка в цьому екрані: «Короткий метр, блок 2»', 'Автоперехід без підтвердження (рішення Docudays); ручний вибір — «Наступний/Попередній» і список', 'Це не фінал перегляду: екран «Перегляд завершено» (US-14) — лише після останнього фільму або «Завершити перегляд»', 'TBD: під час очікування звукоопис не грає, тож «Пауза» тут зупиняє очікування; назва кнопки може стати «Продовжити» (пропозиція лида)'],
});
return V.S.block.id;
