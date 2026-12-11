const R = await C.build('Профіль фільму · Фільм більше недоступний', { film: '2000 метрів до Андріївки', state: 'unavailable', back: 'Завантажені', tab: 2 });
const f = R.f;
await dd.annotate(R.S, {
  us: 'Профіль фільму', title: f.t, state: 'Фільм більше недоступний (.unavailable, TBD)',
  focus: [...C.head(R),
    { node: R.vis(R.status), name: 'C_InfoBanner: повідомлення (один елемент)', vo: 'Фільм більше недоступний. Звукоопис можна видалити, щоб звільнити ' + f.mb + ' МБ' },
    { node: R.vis(R.btn), name: 'Кнопка (destructive)', trait: 'button', vo: 'Видалити звукоопис' },
    ...C.focusTail(R, { short: true })],
  announce: ['При відкритті і при переході в стан: «Фільм більше недоступний»'],
  signals: [],
  actions: [],
  notes: [C.NOTE_POSTER, '«Видалити звукоопис» → той самий alert «Видалити звукоопис?»', 'Фільм лишається у «Завантажених», доки звукоопис не видалять; нижньої кнопки видалення немає (вона вже тут)', 'TBD: стан з’являється, коли фестиваль знімає фільм з показу'],
});
C.finish(R.S);
return [R.S.block.id];
