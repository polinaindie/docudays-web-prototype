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
