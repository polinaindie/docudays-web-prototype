const S = await dd.screen('B', { name: 'US-03 · Пошук · Знайдено попри помилку в назві', nav: { title: 'Фільми', style: 'Large' }, tab: 1 });
B.fullBleed(S);
const c = S.content;
const sw = B.inset(c, 'Search wrap', 0, 8);
const search = await dd.searchField(sw, { text: 'Береги свіло', state: 'Typing' });
const cw = B.inset(c, 'Result count wrap', 0, 8); cw.paddingTop = 4;
const count = dd.text(cw, 'Знайдено 1 фільм', 'Headline/Regular', 'label', { name: 'Result count' });
const l = dd.list(c, 'Results list');
const rows = await B.filmRows(l, [dd.film('Береги світло')], { 'Береги світло': 'Завантажено' });
const cb = B.inset(c, 'Clear wrap', 0, 8);
const clear = await dd.button(cb, 'Очистити пошук', 'secondary');
await dd.annotate(S, {
  us: 'US-03', title: 'Пошук фільму за назвою', state: 'Запит з помилкою в назві все одно знаходить фільм',
  focus: [
    { node: search, name: 'Поле пошуку', trait: 'search field', vo: 'Пошук фільму за назвою, Береги свіло. Поле пошуку' },
    { node: count, name: 'Кількість результатів', vo: 'Знайдено 1 фільм' },
    { node: rows[0], name: 'Результат', trait: 'button', vo: 'Береги світло, повний метр, 1 година 32 хвилини, завантажено, 1 з 1' },
    { node: clear, name: 'Очистити пошук', trait: 'button', vo: 'Очистити пошук' },
  ],
  announce: ['Після паузи в наборі: «Знайдено 1 фільм»', 'Окремо про виправлення помилки не повідомляємо: назва в результаті й так озвучується повністю'],
  signals: ['Сигналів немає'],
  notes: ['Запит «Береги свіло» (пропущена літера «т») знаходить «Береги світло» (AC 2)', 'Порядок фокусу той самий, що у стані «Результати»', 'TBD: рівень допуску до помилок (1 літера? 2?) і мова збігу uk/en (AC 1–2)', 'TBD (пропозиція лида): якщо збіг лише нечіткий, у VO-тексті картки додати «схожа назва» — потребує перевірки з користувачами'],
});
return S.block.id;
