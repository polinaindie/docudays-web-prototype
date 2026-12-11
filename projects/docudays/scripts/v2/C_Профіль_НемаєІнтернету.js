const R = await C.build('Профіль фільму · Немає інтернету', { film: '2000 метрів до Андріївки', state: 'notDownloaded', netError: true });
const f = R.f;
await dd.annotate(R.S, {
  us: 'Профіль фільму', title: f.t, state: 'Не завантажено + тап «Завантажити» без інтернету (netError)',
  focus: [...C.head(R),
    { node: R.vis(R.status), name: 'Банер DDBanner: повідомлення (один елемент)', vo: 'Немає інтернету. Підключіться до інтернету і спробуйте ще раз' },
    { node: R.vis(R.btn), name: 'Кнопка банера', trait: 'button', vo: 'Спробувати ще раз' },
    ...C.focusTail(R, { short: true })],
  announce: ['Одразу після тапу: «Немає інтернету. Підключіться до інтернету і спробуйте ще раз»'],
  signals: ['Signal.problem — проблема (звук + вібрація)'],
  actions: [],
  notes: [C.NOTE_POSTER, 'Банер замінює статус і кнопку «Завантажити…»; зникає, щойно стан змінився', '«Спробувати ще раз» з інтернетом — починає завантаження («Завантаження почалося, ' + f.mb + ' МБ»)'],
});
C.finish(R.S);
return [R.S.block.id];
