const S = await dd.screen('E', { name: 'US-14 · Перегляд завершено · Після видалення' });
const c = S.content; c.itemSpacing = 12;
const h1 = dd.text(c, 'Перегляд завершено', 'Title1/Emphasized', 'label', { name: 'Heading' });
const val = dd.text(c, 'Звукоопис видалено. Звільнено 48 МБ', 'Title3/Regular', 'label', { name: 'Status value' });
const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'spacer'; sp.fills = []; sp.layoutGrow = 1; sp.layoutSizingHorizontal = 'FILL';
const grp = dd.stack(c, { gap: 8, name: 'Actions' });
const b1 = await dd.button(grp, 'До фільмів', 'primary');
const b3 = await dd.button(grp, 'Поділитися враженнями, відкриється форма в браузері', 'secondary');
await dd.annotate(S, {
  us: 'US-14', title: 'Перегляд завершено', state: 'Після видалення: кнопка видалення зникла',
  focus: [
    { node: h1, name: 'Заголовок', trait: 'heading', vo: 'Перегляд завершено. Заголовок' },
    { node: val, name: 'Статус (фокус переходить сюди після видалення)', vo: 'Звукоопис видалено. Звільнено 48 МБ' },
    { node: b1, name: 'Головна дія (3-й слот)', trait: 'button', vo: 'До фільмів' },
    { node: b3, name: 'Відгук', trait: 'button', vo: 'Поділитися враженнями, відкриється форма в браузері' },
  ],
  announce: ['«Звукоопис видалено. Звільнено 48 МБ»'],
  signals: ['Сигналу немає (S3)'],
  actions: ['Власних custom actions немає'],
  notes: ['Повідомлення про результат лишається на екрані текстом у статусі, без тоста й таймера', 'Кнопки «Видалити звукоопис» більше немає; «До фільмів» лишається 3-м слотом фокусу'],
});
return S.block.id;
