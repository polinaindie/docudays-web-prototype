// B_CollectionFilmRow action «Видалити звукоопис» → store.hallAlert = .deleteFilm
const st = { 'Бій': { k: 'downloaded' }, 'В очікуванні': { k: 'downloaded' } };
const P = await B.profile('Профіль добірки · Видалення звукопису', { st, header: (c) => B.summary(c, `${B.base()}. Завантажено 2 з 5`, null) });
const f = dd.film('Бій');
const A = await B.alert(P.S, { title: `Видалити звукоопис «${f.t}»?`, text: `Звільнить ${f.mb} МБ. Завантажити можна знову, коли буде інтернет`, buttons: [{ label: 'Видалити звукоопис', role: 'destructive' }, { label: 'Скасувати', role: 'cancel' }] });
await dd.annotate(P.S, {
  us: 'Профіль добірки', title: 'Alert видалення фільму', state: 'Ротор «Дії» на рядку «1. Бій» → «Видалити звукоопис»',
  focus: [
    { node: A.title, name: 'Заголовок alert-а', vo: `Видалити звукоопис «${f.t}»?` },
    { node: A.text, name: 'Наслідок', vo: `Звільнить ${f.mb} МБ. Завантажити можна знову, коли буде інтернет` },
    { node: A.buttons[0], name: 'Деструктивна дія', trait: 'button', vo: 'Видалити звукоопис' },
    { node: A.buttons[1], name: 'Скасування', trait: 'button', vo: 'Скасувати' },
  ],
  announce: [`Після видалення: «Звукоопис видалено. Звільнено ${f.mb} МБ»; підсумок стає «Завантажено 1 з 5»`],
  actions: ['Скрабування (Z-жест) = «Скасувати»'],
  notes: ['Той самий alert — з ротора картки фільму в каталозі й пошуку (FilmRow)', 'Видалення всієї добірки з профілю немає — лише з картки добірки (каталог, «Завантажені»)', 'Без сигналу'],
});
return P.S.block.id;
