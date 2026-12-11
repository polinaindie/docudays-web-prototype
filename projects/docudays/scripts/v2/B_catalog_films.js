// CatalogView · .loaded · segment «Усі фільми»
const { S, h1 } = await B.catalog('Каталог · Усі фільми');
const L = await B.catalogList(S, { sel: 'Усі фільми', filmSlice: B.films.slice(0, 5) });
const R = L.films.rows;
await dd.annotate(S, {
  us: 'Каталог', title: 'Таб «Фільми»', state: 'Список завантажено, розділ «Усі фільми»',
  focus: [
    { node: h1, name: 'DDHeading', trait: 'heading', vo: 'Фільми. Заголовок' },
    { node: L.search.field, name: 'Поле пошуку (DDSearchField)', trait: 'search field', vo: 'Пошук фільму або добірки. Поле пошуку' },
    { node: L.seg.segs[0], name: 'Сегмент 1', trait: 'button, selected', vo: 'Усі фільми, вибрано. Кнопка. 1 з 2' },
    { node: L.seg.segs[1], name: 'Сегмент 2', trait: 'button', vo: 'Добірки. Кнопка. 2 з 2' },
    { node: L.h2, name: 'B_SectionHeader', trait: 'heading', vo: 'Усі фільми. Заголовок' },
    ...R.slice(0, 4).map(r => ({ node: r.row, name: 'Картка фільму (FilmRow, один елемент)', trait: 'button', vo: r.vo })),
  ],
  announce: ['При завантаженні: «Список фільмів завантажено»'],
  actions: ['Завантажено: «Увімкнути звукоопис», «Видалити звукоопис» (→ alert підтвердження)', 'Не завантажено / не вдалося / пауза / оновлення: «Завантажити звукоопис»', 'Завантажується: дій немає', 'Дотик → профіль фільму (секція C). Те саме — у контекстному меню (long press)'],
  notes: ['Порядок фокуса: заголовок → пошук → сегменти і список', `Мок-стан: завантажено ${Object.keys(B.ST).filter(t => B.ST[t].k === 'downloaded').join(', ')}; «Блаженні» — 40%; «Сліди» — оновлення; «Стрічка часу» — збій`, `Усі ${B.TOTAL} фільмів за абеткою; «N з ${B.TOTAL}» — лише у VO`, 'Списки — у картці (bg2, радіус 12), як у «Завантажених» і «Налаштуваннях»', 'Постер-мініатюра 76 pt прихована від VO; при Accessibility-розмірах шрифту — над назвою (див. секцію F)'],
});
return S.block.id;
