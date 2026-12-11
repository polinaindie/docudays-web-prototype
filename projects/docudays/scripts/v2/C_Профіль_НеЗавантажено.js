const R = await C.build('Профіль фільму · Не завантажено', { film: '2000 метрів до Андріївки', state: 'notDownloaded' });
const f = R.f;
await dd.annotate(R.S, {
  us: 'Профіль фільму', title: f.t, state: 'Не завантажено (.notDownloaded)',
  focus: [...C.head(R),
    { node: R.vis(R.status), name: 'Статус (DDStatus)', vo: 'Звукоопис не завантажено, ' + f.mb + ' МБ' },
    { node: R.vis(R.btn), name: 'Головна кнопка', trait: 'button', vo: 'Завантажити звукоопис' },
    ...C.focusTail(R, { short: true })],
  announce: ['Після тапу (є інтернет): «Завантаження почалося, ' + f.mb + ' МБ»'],
  signals: [],
  actions: [],
  notes: [C.NOTE_POSTER, 'Без інтернету тап показує банер «Немає інтернету» (див. окремий блок)', 'Якщо місця бракує — одразу стан «Немає місця» + сигнал «проблема»', '«Видалити звукоопис» внизу немає — він лише для завантаженого / з оновленням'],
});
C.finish(R.S);
return [R.S.block.id, R.contentH, R.sc.height];
