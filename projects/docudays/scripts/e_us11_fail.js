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
  name: 'US-11 · Перегляд · Не вдалося відновити автоматично',
  title: 'Береги світло',
  banner: { kind: 'problem', title: 'Звукоопис на паузі: не чую фільму', text: 'Тримайте телефон відкрито і натисніть «Синхронізувати знову»' },
  slots: [{ label: 'Продовжити', kind: 'primary' }, { label: 'Синхронізувати знову', kind: 'secondary' }, { label: 'Завершити перегляд', kind: 'secondary' }],
});
await dd.annotate(V.S, {
  us: 'US-11', title: 'Втрата синхронізації (стан екрана «Перегляд»)', state: 'Автоматично відновити не вдалося (повідомлення висить до зміни стану)',
  focus: [
    { node: V.h1, name: 'Назва', trait: 'heading', vo: 'Береги світло. Заголовок' },
    { node: V.banner, name: 'Повідомлення замість статусу (один елемент)', vo: 'Звукоопис на паузі: не чую фільму. Тримайте телефон відкрито і натисніть «Синхронізувати знову»' },
    { node: V.btns[0], name: 'Головна дія (3-й слот)', trait: 'button', vo: 'Продовжити' },
    { node: V.btns[1], name: 'ФОКУС ПЕРЕХОДИТЬ СЮДИ після оголошення', trait: 'button', vo: 'Синхронізувати знову' },
    { node: V.btns[2], name: 'Завершити перегляд', trait: 'button', vo: 'Завершити перегляд' },
  ],
  announce: ['«Звукоопис на паузі: не чую фільму» (через N секунд без автовідновлення), після чого фокус переходить на «Синхронізувати знову» (AC4–5)'],
  signals: ['Проблема: звук + вібрація (problem) — разом з оголошенням'],
  actions: ['Власних custom actions немає'],
  notes: [
    'Порядок фокусу той самий, що в US-10; лише початковий фокус після оголошення ставиться програмно на «Синхронізувати знову»',
    'Без таймера й тостів: повідомлення висить, доки стан не зміниться (AC6)',
    'Повідомлення: що сталося + що робити; дію виконує кнопка «Синхронізувати знову» (US-18 п.11)',
    'TBD: тон і вібрація сигналу «Проблема» — тест у шумній залі з різними навушниками; N секунд — з тестів у залі',
  ],
});
return V.S.block.id;
