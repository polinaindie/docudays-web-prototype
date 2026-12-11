const R = await C.build('Профіль фільму · Доступне оновлення', { film: 'Стрічка часу', state: 'updateAvailable', updMB: 12, back: 'Завантажені', tab: 2 });
const f = R.f;
await dd.annotate(R.S, {
  us: 'Профіль фільму', title: f.t, state: 'Доступне оновлення звукопису (.updateAvailable, 12 МБ)',
  focus: [...C.head(R),
    { node: R.vis(R.status), name: 'C_InfoBanner: повідомлення (один елемент, без кнопки)', vo: 'Є нова версія звукопису. Оновіть до показу' },
    { node: R.vis(R.btn), name: 'Головна кнопка', trait: 'button', vo: 'Оновити звукоопис, 12 МБ' },
    ...C.focusTail(R, { short: true })],
  announce: ['При відкритті екрана і при появі оновлення: «Є нова версія звукопису. Оновіть до показу» (не після скасування оновлення)'],
  signals: [],
  actions: [],
  notes: [C.NOTE_POSTER, 'Стара версія лишається готовою: фільм можна вмикати і без оновлення', 'Внизу профілю — «Видалити звукоопис»', 'Відкрито з вкладки «Завантажені»'],
});
C.finish(R.S);
return [R.S.block.id];
