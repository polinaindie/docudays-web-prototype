const R = await C.build('Профіль фільму · Завантажено', { film: '2000 метрів до Андріївки', state: 'downloaded', prepSeen: true });
const f = R.f;
await dd.annotate(R.S, {
  us: 'Профіль фільму', title: f.t, state: 'Завантажено (.downloaded), картку вже бачили',
  focus: [...C.head(R),
    { node: R.vis(R.status), name: 'Статус (DDStatus)', vo: 'Звукоопис завантажено. Фільм доступний офлайн' },
    { node: R.vis(R.btn), name: 'Головна кнопка', trait: 'button', vo: 'Увімкнути звукоопис' },
    ...C.focusTail(R, { short: true })],
  announce: [],
  signals: [],
  actions: [],
  notes: [C.NOTE_POSTER, '«Увімкнути звукоопис» → синхронізація (за потреби — alert навушників / мікрофона, секція D)', 'Внизу профілю — «Видалити звукоопис» → alert підтвердження'],
});
C.finish(R.S);
return [R.S.block.id];
