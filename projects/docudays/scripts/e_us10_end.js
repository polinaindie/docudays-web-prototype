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
  name: 'US-10 · Перегляд · Підтвердження «Завершити перегляд?»',
  title: 'Береги світло',
  value: 'Синхронізовано, 34 хв з 92',
  tip: 'Звукоопис грає. Можна заблокувати телефон',
  slots: [{ label: 'Пауза', kind: 'primary' }, { label: 'Синхронізувати знову', kind: 'secondary' }, { label: 'Завершити перегляд', kind: 'secondary' }],
});
const a = await E.alert(V.S, { title: 'Завершити перегляд?', text: 'Звукоопис зупиниться. Фільм можна почати слухати знову через синхронізацію', primary: 'Завершити перегляд' });
const N = E.alertNodes(a, 'Завершити перегляд');
await dd.annotate(V.S, {
  us: 'US-10', title: 'Перегляд', state: 'Підтвердження «Завершити перегляд?» (Alert поверх екрана, за S3)',
  focus: [
    { node: N.title, name: 'Заголовок Alert', trait: 'heading', vo: 'Завершити перегляд? Звукоопис зупиниться. Фільм можна почати слухати знову через синхронізацію. Сповіщення' },
    { node: N.primary, name: 'Деструктивна дія (зверху)', trait: 'button', vo: 'Завершити перегляд' },
    { node: N.cancel, name: 'Скасувати (початковий фокус VoiceOver)', trait: 'button', vo: 'Скасувати' },
  ],
  announce: ['Системне оголошення Alert: «Завершити перегляд? Звукоопис зупиниться…»', 'Після «Скасувати» фокус повертається на «Завершити перегляд» внизу екрана'],
  signals: ['Завершення: звук + вібрація (finish) — лише після підтвердження, коли перегляд закрито'],
  actions: ['Власних custom actions немає'],
  notes: ['Кнопки стовпчиком: зверху «Завершити перегляд» з повним лейблом, знизу «Скасувати»; початковий фокус VoiceOver програмно на «Скасувати», щоб випадкове подвійне торкання не завершило перегляд', 'Після підтвердження відкривається екран «Перегляд завершено» (US-14)'],
});
return V.S.block.id;
