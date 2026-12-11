// CatalogView · .loaded · поки вантажиться добірка: загальний індикатор завантажень над таб-баром (DownloadsIndicator)
const { S, h1 } = await B.catalog('Каталог · Індикатор завантажень');
const L = await B.catalogList(S, { sel: 'Усі фільми', filmSlice: B.films.slice(0, 5) });
const R = L.films.rows;
// капсула над таб-баром (iOS 26.1+: tabViewBottomAccessory; старіші: панель над таб-баром)
const tab = S.screen.children.find(c => c.name.startsWith('Tab Bar'));
const ind = figma.createFrame(); S.screen.appendChild(ind); ind.name = 'DownloadsIndicator (один елемент, кнопка)';
ind.layoutMode = 'HORIZONTAL'; ind.counterAxisAlignItems = 'CENTER'; ind.itemSpacing = 10;
ind.paddingLeft = ind.paddingRight = 16; ind.primaryAxisSizingMode = 'FIXED'; ind.counterAxisSizingMode = 'FIXED';
ind.resize(343, 44); ind.cornerRadius = 22; ind.layoutPositioning = 'ABSOLUTE';
dd.fillVar(ind, 'bg2'); dd.strokeVar(ind, 'blue', 1);
ind.x = 16; ind.y = tab.y - 44 - 8;
const t = dd.text(ind, 'Завантажується, 1 з 5', 'Subheadline/Semibold', 'label', { name: 'Title' }); t.layoutGrow = 1;
const pr = await dd.progress(ind, 40); pr.layoutSizingHorizontal = 'FIXED'; pr.resize(56, pr.height);
dd.text(ind, '40%', 'Subheadline/Regular', 'label2', { name: 'Percent' });
const IND = 'Завантажується 4 фільми. Готово 1 з 5, загалом 40%';
await dd.annotate(S, {
  us: 'Каталог', title: 'Індикатор завантажень', state: 'Вантажиться добірка (або чекає на інтернет): індикатор видно на будь-якій вкладці, крім «Завантажених»',
  focus: [
    { node: h1, name: 'DDHeading', trait: 'heading', vo: 'Фільми. Заголовок' },
    { node: L.search.field, name: 'Поле пошуку (DDSearchField)', trait: 'search field', vo: 'Пошук фільму або добірки. Поле пошуку' },
    { node: L.seg.segs[0], name: 'Сегмент 1', trait: 'button, selected', vo: 'Усі фільми, вибрано. Кнопка. 1 з 2' },
    { node: L.seg.segs[1], name: 'Сегмент 2', trait: 'button', vo: 'Добірки. Кнопка. 2 з 2' },
    { node: L.h2, name: 'B_SectionHeader', trait: 'heading', vo: 'Усі фільми. Заголовок' },
    ...R.slice(0, 2).map(r => ({ node: r.row, name: 'Картка фільму (FilmRow, один елемент)', trait: 'button', vo: r.vo })),
    { node: ind, name: 'Індикатор завантажень (після вмісту, перед таб-баром)', trait: 'button', vo: IND + '. Двічі торкніться, щоб відкрити «Завантажені»' },
  ],
  announce: ['Зміни відсотків не оголошуються: кожен фільм / добірка оголошують свої кроки самі («Завантажено 2 з 5», «Добірку завантажено»)'],
  actions: ['Індикатор → вкладка «Завантажені» (кореневий екран)'],
  notes: ['Паралельні завантаження: можна вийти з фільму і качати інші; індикатор показує загальне «готово N з M» та середній відсоток', 'Збій (зокрема зник інтернет) / немає місця / скасовано — у підсумок не входять, індикатор зникає', 'iOS 26.1+: системна нижня панель (tabViewBottomAccessory) не перекриває плаваючий таб-бар; на старших — панель над таб-баром', 'На вкладці «Завантажені» індикатора немає — прогрес видно в рядках'],
});
return S.block.id;
