
const col = dd.collections[0];
const S = await dd.screen('A', { name: 'US-12 · Вибір фільму з добірки · Недодивлений позначено', nav: { title: '', style: 'Default', back: 'Мої фільми' }, tab: 2 });
const c = S.content; c.paddingLeft = c.paddingRight = 0; c.paddingTop = 4; c.itemSpacing = 8; c.paddingBottom = 8;
const hw = dd.stack(c, { pad: [0, 16], name: 'Heading wrap', gap: 2 });
const h1 = dd.title(hw, 'З якого фільму продовжити?');
dd.text(hw, col.t, 'Subheadline/Regular', 'label2');
const l = dd.list(c, 'Фільми добірки');
const names = col.films;
const st = ['переглянуто', 'недодивлено', 'не завантажено', 'не завантажено', 'не завантажено'];
const rows = [];
for (let i = 0; i < 5; i++) {
  const f = dd.film(names[i]);
  if (i) dd.sep(l);
  rows.push(await A.row(l, { title: (i + 1) + '. ' + f.t, subtitle: dd.fmtMin(f.min) + ' · ' + st[i], chevron: false, details: i === 1 ? 'Вибрано' : null, tall: true, name: 'Row · ' + f.t }));
}
A.spacer(c);
const bw = dd.stack(c, { pad: [0, 16], name: 'Button wrap' });
const go = await dd.button(bw, 'Продовжити перегляд: Сіль і хліб', 'primary');
const vos = ['1. Хор, 12 хвилин, переглянуто', '2. Сіль і хліб, 15 хвилин, недодивлено, вибрано', '3. Зимові бджоли, 18 хвилин, не завантажено', '4. Нічна зміна, 14 хвилин, не завантажено', '5. Перший сніг, 11 хвилин, не завантажено'];
await dd.annotate(S, {
  us: 'US-12', title: 'Вибір фільму з добірки', state: 'Недодивлений фільм вибрано за замовчуванням',
  focus: [
    { node: h1, name: 'Заголовок', trait: 'heading', vo: 'З якого фільму продовжити? Заголовок' },
    ...rows.map((r, i) => ({ node: r, name: 'Фільм ' + (i + 1), trait: i === 1 ? 'button, вибрано' : 'button', vo: vos[i] + '. ' + (i + 1) + ' з 5' })),
    { node: go, name: 'Головна кнопка', trait: 'button', vo: 'Продовжити перегляд: Сіль і хліб' },
  ],
  announce: ['При виборі іншого рядка: «Вибрано: Хор». Назва головної кнопки змінюється на «Продовжити перегляд: Хор»'],
  notes: [
    'Недодивлений фільм позначений текстом («недодивлено», «Вибрано»), не кольором; вибір стоїть на ньому за замовчуванням',
    'Тап по рядку лише змінює вибір; синхронізацію запускає головна кнопка внизу (одна головна дія на тому самому місці)',
    'Фільми, яких ще немає на телефоні («не завантажено»), не можна вибрати: пропозиція лида; TBD, як їх завантажити в залі',
    'Показ відновлюється з місця зупинки або на 5 хв раніше — TBD уточнити з Docudays',
    'Пропозиція лида: екран у стеку «Мої фільми» з кнопкою «Назад», не шит',
  ],
});
return { id: S.block.id, sp: c.findOne(n => n.name === 'Spacer').height };
