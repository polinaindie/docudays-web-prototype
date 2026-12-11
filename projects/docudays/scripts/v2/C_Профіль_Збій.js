const R = await C.build('Профіль фільму · Не вдалося завантажити', { film: '2000 метрів до Андріївки', state: 'failed', pct: 40 });
const f = R.f;
await dd.annotate(R.S, {
  us: 'Профіль фільму', title: f.t, state: 'Збій завантаження (.failed, на 40%)',
  focus: [...C.head(R),
    { node: R.vis(R.status), name: 'Банер DDBanner: повідомлення (один елемент)', vo: 'Не вдалося завантажити. Перевірте інтернет і спробуйте ще раз' },
    { node: R.vis(R.btn), name: 'Кнопка банера', trait: 'button', vo: 'Спробувати ще раз' },
    ...C.focusTail(R, { short: true })],
  announce: ['При збої і при відкритті екрана в цьому стані: «Не вдалося завантажити. Перевірте інтернет і спробуйте ще раз»'],
  signals: ['Signal.problem — проблема (звук + вібрація) у момент збою'],
  actions: [],
  notes: [C.NOTE_POSTER, '«Спробувати ще раз» (store.retry) продовжує з того самого відсотка', 'Окремої кнопки «Скасувати» немає'],
});
C.finish(R.S);
return [R.S.block.id];
