// CatalogView · .loaded · segment «Добірки»
const { S, h1 } = await B.catalog('Каталог · Добірки');
const L = await B.catalogList(S, { sel: 'Добірки' });
const R = L.colls.rows;
await dd.annotate(S, {
  us: 'Каталог', title: 'Таб «Фільми»', state: 'Розділ «Добірки» (сегмент 2)',
  focus: [
    { node: h1, name: 'DDHeading', trait: 'heading', vo: 'Фільми. Заголовок' },
    { node: L.search.field, name: 'Поле пошуку', trait: 'search field', vo: 'Пошук фільму або добірки. Поле пошуку' },
    { node: L.seg.segs[0], name: 'Сегмент 1', trait: 'button', vo: 'Усі фільми. Кнопка. 1 з 2' },
    { node: L.seg.segs[1], name: 'Сегмент 2', trait: 'button, selected', vo: 'Добірки, вибрано. Кнопка. 2 з 2' },
    { node: L.h2, name: 'B_SectionHeader', trait: 'heading', vo: 'Добірки. Заголовок' },
    ...R.map(r => ({ node: r.row, name: 'Картка добірки (CollectionRow, один елемент)', trait: 'button', vo: r.vo })),
  ],
  actions: [`«${R[0].vo.split(', ')[1]}, блок 2»: ${R[0].actions.map(a => '«' + a + '»').join(', ')}`, `«Докуклуб: Свідчення»: ${R[1].actions.map(a => '«' + a + '»').join(', ')}`, '«Видалити звукоописи добірки» → alert (блок «Каталог · Добірки · Видалення»)', 'Дотик → профіль добірки'],
  notes: ['Порядок фокуса: заголовок → пошук → сегменти і список', 'Перемикання сегмента нічого не оголошує — VO читає «вибрано» на сегменті', 'Мініатюра добірки — колаж із постерів її фільмів (до 4), прихований від VO', 'Мок: з «Короткий метр, блок 2» завантажено Бій і В очікуванні (2 з 5)'],
});
return S.block.id;
