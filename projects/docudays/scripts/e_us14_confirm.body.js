const S = await dd.screen('E', { name: 'US-14 · Перегляд завершено · Підтвердження видалення' });
const c = S.content; c.itemSpacing = 12;
dd.text(c, 'Перегляд завершено', 'Title1/Emphasized', 'label', { name: 'Heading' });
dd.text(c, 'Береги світло. Звукоопис залишився на телефоні', 'Title3/Regular', 'label', { name: 'Status value' });
const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'spacer'; sp.fills = []; sp.layoutGrow = 1; sp.layoutSizingHorizontal = 'FILL';
const grp = dd.stack(c, { gap: 8, name: 'Actions' });
await dd.button(grp, 'До фільмів', 'primary');
await dd.button(grp, 'Видалити звукоопис, звільнить 48 МБ', 'destructive');
await dd.button(grp, 'Поділитися враженнями, відкриється форма в браузері', 'secondary');
const a = await E.alert(S, { title: 'Видалити звукоопис?', text: 'Звільнить 48 МБ. Завантажити можна знову', primary: 'Видалити звукоопис' });
const N = E.alertNodes(a, 'Видалити звукоопис');
await dd.annotate(S, {
  us: 'US-14', title: 'Перегляд завершено', state: 'Підтвердження видалення (Alert поверх екрана, за S3)',
  focus: [
    { node: N.title, name: 'Заголовок Alert', trait: 'heading', vo: 'Видалити звукоопис? Звільнить 48 МБ. Завантажити можна знову. Сповіщення' },
    { node: N.primary, name: 'Деструктивна дія (зверху)', trait: 'button', vo: 'Видалити звукоопис' },
    { node: N.cancel, name: 'Скасувати (початковий фокус VoiceOver)', trait: 'button', vo: 'Скасувати' },
  ],
  announce: ['Системне оголошення Alert: «Видалити звукоопис? Звільнить 48 МБ. Завантажити можна знову»', 'Після «Скасувати» фокус повертається на «Видалити звукоопис, звільнить 48 МБ»'],
  signals: ['Сигналів немає'],
  actions: ['Власних custom actions немає'],
  notes: ['Кнопки стовпчиком: зверху «Видалити звукоопис», знизу «Скасувати»; початковий фокус на «Скасувати»', 'Файл видаляється лише після підтвердження (AC4)'],
});
return S.block.id;
