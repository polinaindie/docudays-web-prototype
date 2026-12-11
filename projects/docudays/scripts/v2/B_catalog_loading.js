// CatalogView · phase .loading → B_Loading
const { S, h1 } = await B.catalog('Каталог · Завантаження');
const row = dd.stack(S.content, { dir: 'H', gap: 12, name: 'B_Loading (one VO element)' });
const sp = await dd.inst(row, dd.C.spinner, { Size: 'Regular' }); sp.name = 'ProgressView (spinner)';
dd.text(row, 'Завантажую список фільмів', 'Body/Regular', 'label');
await dd.annotate(S, {
  us: 'Каталог', title: 'Таб «Фільми»', state: 'Завантаження списку (phase .loading)',
  focus: [
    { node: h1, name: 'DDHeading', trait: 'heading', vo: 'Фільми. Заголовок' },
    { node: row, name: 'Спінер + текст (один елемент)', vo: 'Завантажую список фільмів' },
  ],
  announce: ['На старті: «Завантажую список фільмів»', 'Після повернення мережі: «Інтернет є. Завантажую список фільмів»', 'Готово: «Список фільмів завантажено»'],
  actions: [],
  notes: ['Навбар прихований (ddHideNavBar), заголовок «Фільми» — у контенті, як на інших табах', 'Нативний ProgressView, без таймаутів; тривалість — catalogLoadSeconds (1,5 с)', 'Список не перезавантажується на кожен вхід у таб — лише якщо ще не завантажений'],
});
return S.block.id;
