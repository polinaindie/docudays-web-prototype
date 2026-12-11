const R = await C.build('Профіль фільму · Завантажується', { film: '2000 метрів до Андріївки', state: 'downloading', pct: 40 });
const f = R.f;
await dd.annotate(R.S, {
  us: 'Профіль фільму', title: f.t, state: 'Завантажується, 40% (.downloading)',
  focus: [...C.head(R),
    { node: R.vis(R.status), name: 'C_ProgressStatus: текст + смуга (один елемент)', vo: 'Завантажується, 40%' },
    { node: R.vis(R.btn), name: 'Друга кнопка (secondary)', trait: 'button', vo: 'Скасувати завантаження, 40%' },
    ...C.focusTail(R, { short: true })],
  announce: ['Кроки прогресу: «Завантажується, 25%» → «…, 50%» → «…, 75%» (лише вгору, 1 раз на крок)', 'Після паузи: «Завантаження продовжується»', 'Кінець: «Звукоопис завантажено. Фільм доступний офлайн»'],
  signals: ['Кінець — Signal.success (звук + вібрація); збій — Signal.problem'],
  actions: [],
  notes: [C.NOTE_POSTER, 'Смуга прогресу декоративна (accessibilityHidden), прогрес озвучує текст', '«Скасувати завантаження…» → стан «Не завантажено», без підтвердження', 'Після першого завантаження (картку ще не бачили) через 3 с відкривається «Підготовка до сеансу» (секція D)'],
});
C.finish(R.S);
return [R.S.block.id];
