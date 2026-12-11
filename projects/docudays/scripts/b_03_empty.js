const S = await dd.screen('B', { name: 'US-03 · Пошук · Нічого не знайдено', nav: { title: 'Фільми', style: 'Large' }, tab: 1 });
const c = S.content;
c.paddingLeft = 0; c.paddingRight = 0; c.itemSpacing = 0;
const sw = B.inset(c, 'Search wrap', 0, 8);
const search = await dd.searchField(sw, { text: 'Зорі', state: 'Typing' });
const mw = B.inset(c, 'Message wrap', 16, 8); mw.paddingTop = 16;
const msg = dd.text(mw, 'Нічого не знайдено. Перевірте назву або перегляньте всі фільми', 'Headline/Regular', 'label', { name: 'Empty message' });
const btn = await dd.button(mw, 'Усі фільми', 'primary');
await dd.annotate(S, {
  us: 'US-03', title: 'Пошук фільму за назвою', state: 'Нічого не знайдено',
  focus: [
    { node: search, name: 'Поле пошуку', trait: 'search field', vo: 'Пошук фільму за назвою, Зорі. Поле пошуку' },
    { node: msg, name: 'Повідомлення', vo: 'Нічого не знайдено. Перевірте назву або перегляньте всі фільми' },
    { node: btn, name: 'Єдина дія', trait: 'button', vo: 'Усі фільми' },
  ],
  announce: ['Після паузи в наборі: «Нічого не знайдено. Перевірте назву або перегляньте всі фільми»'],
  signals: ['Сигналів немає: це підказка, не помилка'],
  notes: ['Кнопка «Усі фільми» очищає запит і повертає повний список (як «Очистити пошук»), фокус — на заголовку списку', 'Повідомлення лишається на екрані, поки запит не зміниться (без тоста)', 'Без зайвих елементів (UI Considerations US-03)'],
});
return S.block.id;
