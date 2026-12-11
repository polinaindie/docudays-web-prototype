const R = await C.build('Профіль фільму · Оновлюється', { film: 'Стрічка часу', state: 'updating', pct: 40, back: 'Завантажені', tab: 2 });
const f = R.f;
await dd.annotate(R.S, {
  us: 'Профіль фільму', title: f.t, state: 'Оновлюється, 40% (.updating)',
  focus: [...C.head(R),
    { node: R.vis(R.status), name: 'C_ProgressStatus: текст + смуга + підказка (один елемент)', vo: 'Оновлюється, 40%. Стару версію можна запустити з вкладки «Завантажені»' },
    { node: R.vis(R.btn), name: 'Друга кнопка (secondary)', trait: 'button', vo: 'Скасувати оновлення, 40%' },
    ...C.focusTail(R, { short: true })],
  announce: ['Кроки прогресу: «Оновлюється, 25%» → «…, 50%» → «…, 75%»', 'Кінець: «Звукоопис оновлено. Фільм доступний офлайн»'],
  signals: ['Кінець — Signal.success (звук + вібрація)'],
  actions: [],
  notes: [C.NOTE_POSTER, '«Скасувати оновлення…» повертає стан «Доступне оновлення» (без оголошення)', 'Під час оновлення «Видалити звукоопис» внизу немає'],
});
C.finish(R.S);
return [R.S.block.id];
