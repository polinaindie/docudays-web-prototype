const S = await dd.screen('B', { name: 'US-03 · Пошук · Введення (клавіатура)', nav: { title: 'Фільми', style: 'Large' }, tab: null });
B.fullBleed(S);
const c = S.content;
const sw = B.inset(c, 'Search wrap', 0, 8);
const search = await dd.searchField(sw, { text: 'о', state: 'Typing' });
const l = dd.list(c, 'Results list (updates silently while typing)');
const rows = await B.filmRows(l, ['Береги світло', 'Вода пам\'ятає'].map(dd.film));
const k = await B.keyboard(S);
await dd.annotate(S, {
  us: 'US-03', title: 'Пошук фільму за назвою', state: 'Введення тексту (клавіатура, диктування)',
  focus: [
    { node: search, name: 'Поле пошуку (у фокусі, клавіатура відкрита)', trait: 'search field', vo: 'Пошук фільму за назвою, о. Поле пошуку. Редагування' },
    { node: k, name: 'Системна клавіатура', vo: 'Клавіші та мікрофон для диктування — стандартні, VoiceOver озвучує набрані літери' },
  ],
  announce: ['Під час набору кількість НЕ озвучується (AC 8): лише системне озвучування літер', 'Після паузи в наборі: «Знайдено N фільмів» — див. блок «Результати»'],
  signals: ['Сигналів немає'],
  notes: ['Системна клавіатура з мікрофоном для диктування (AC 3); власних жестів немає', 'Таб-бар прихований клавіатурою, як у системі', 'Список оновлюється мовчки; кількість і порядок фокусу — у стані «Результати»'],
});
return S.block.id;
