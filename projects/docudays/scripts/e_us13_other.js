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
  name: 'US-13 · Перегляд добірки · Звучить інший фільм добірки',
  title: 'Нічна зміна',
  banner: { kind: 'info', title: 'Звучить інший фільм добірки: Нічна зміна', text: 'Перемикаю. Фільм 4 з 5' },
  slots: [{ label: 'Пауза', kind: 'primary' }, { label: 'Синхронізувати знову', kind: 'secondary' }, { label: 'Попередній: Зимові бджоли', kind: 'secondary' }, { label: 'Наступний: Перший сніг', kind: 'secondary' }, { label: 'Відкрити список фільмів добірки', kind: 'secondary' }, { label: 'Завершити перегляд', kind: 'secondary' }],
});
await dd.annotate(V.S, {
  us: 'US-13', title: 'Перегляд добірки', state: 'Звучить інший фільм добірки — перемикаю (порядок змінився)',
  focus: [
    { node: V.h1, name: 'Назва', trait: 'heading', vo: 'Нічна зміна. Заголовок' },
    { node: V.banner, name: 'Повідомлення замість статусу (один елемент)', vo: 'Звучить інший фільм добірки: Нічна зміна. Перемикаю. Фільм 4 з 5' },
    { node: V.btns[0], name: 'Головна дія (3-й слот)', trait: 'button', vo: 'Пауза' },
    { node: V.btns[1], name: 'Синхронізувати знову', trait: 'button', vo: 'Синхронізувати знову' },
    { node: V.btns[2], name: 'Попередній', trait: 'button', vo: 'Попередній: Зимові бджоли' },
    { node: V.btns[3], name: 'Наступний', trait: 'button', vo: 'Наступний: Перший сніг' },
    { node: V.btns[4], name: 'Список фільмів', trait: 'button', vo: 'Відкрити список фільмів добірки' },
    { node: V.btns[5], name: 'Завершити перегляд', trait: 'button', vo: 'Завершити перегляд' },
  ],
  announce: ['«Звучить інший фільм добірки: Нічна зміна. Перемикаю» (AC7); після перемикання «Нічна зміна, фільм 4 з 5»'],
  signals: ['Успіх: звук + вібрація (success) — коли перемкнули на розпізнаний фільм'],
  actions: ['Власних custom actions немає'],
  notes: ['Порядок кнопок однаковий в усіх станах добірки: Пауза, Синхронізувати знову, Попередній, Наступний, Відкрити список фільмів добірки, Завершити перегляд (S6, S10)', 'Кожен фільм добірки доступний і окремо (AC9); добірка в цьому екрані: «Короткий метр, блок 2»', 'TBD (питання до техкоманди, AC10): чи вміє застосунок розпізнати довільний фільм добірки, а не лише наступний', 'TBD (AC7): ручний вибір, якщо порядок змінився або фільм випав і розпізнати не вдалося, — користувач вибирає зі списку «Відкрити список фільмів добірки»', 'Повідомлення інформаційне, не помилка; висить, доки не зміниться стан; кнопки в ньому немає'],
});
return V.S.block.id;
