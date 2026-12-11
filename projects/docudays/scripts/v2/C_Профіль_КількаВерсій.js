const R = await C.build('Профіль фільму · Кілька версій', { film: "Закарбовано в пам'яті", state: 'downloaded', prepSeen: true, scrollTo: 'versions' });
const f = R.f;
await dd.annotate(R.S, {
  us: 'Профіль фільму', title: f.t, state: 'Кілька версій фільму (TBD) · прокручено до фактів',
  focus: [
    { node: null, name: '1–3 вище', vo: f.t + ' · Звукоопис завантажено. Фільм доступний офлайн · Увімкнути звукоопис' },
    ...C.focusTail(R, { short: true })],
  announce: ['Після вибору в меню: «Версія для синхронізації: англійська версія»'],
  signals: [],
  actions: [],
  notes: ['Рядок «Версія для синхронізації» у фактах і посилання «Змінити версію…» з’являються лише коли версій > 1', 'Menu: VoiceOver читає поточну версію як value', 'Звукоопис один, змінюється лише доріжка, з якою синхронізуємось'],
});
C.finish(R.S);
return [R.S.block.id, R.off];
