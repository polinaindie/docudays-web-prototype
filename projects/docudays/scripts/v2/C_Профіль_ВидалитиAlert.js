const R = await C.build('Профіль фільму · Видалити звукоопис?', { film: '2000 метрів до Андріївки', state: 'downloaded', prepSeen: true });
const f = R.f;
const a = await dd.alert(R.S, { title: 'Видалити звукоопис?', text: 'Звільнить ' + f.mb + ' МБ. Завантажити можна знову.', primary: 'Видалити звукоопис', secondary: 'Скасувати' });
// .ddConfirm: деструктивна + «Скасувати»; довгий лейбл → кнопки одна під одною, «Видалити» червона
try { a.setProperties({ Buttons: '2 Stacked' }); } catch (e) {}
const texts = a.findAll(n => n.type === 'TEXT');
const del = texts.find(t => t.characters === 'Видалити звукоопис'); if (del) dd.fillVar(del, 'red');
a.x = (375 - a.width) / 2; a.y = (667 - a.height) / 2;
await dd.annotate(R.S, {
  us: 'Профіль фільму', title: f.t, state: 'Alert підтвердження видалення (.ddConfirm)',
  focus: [
    { node: null, name: 'Заголовок alert', trait: 'heading', vo: 'Видалити звукоопис?' },
    { node: null, name: 'Наслідок', vo: 'Звільнить ' + f.mb + ' МБ. Завантажити можна знову.' },
    { node: del || null, name: 'Деструктивна дія', trait: 'button', vo: 'Видалити звукоопис' },
    { node: null, name: 'Скасування', trait: 'button', vo: 'Скасувати' }],
  announce: ['Після «Видалити звукоопис»: «Звукоопис видалено. Звільнено ' + f.mb + ' МБ» (без сигналу); профіль → стан «Не завантажено»'],
  signals: [],
  actions: ['Escape (два пальці «Z») = «Скасувати»'],
  notes: ['Викликається з «Видалити звукоопис» внизу профілю (Завантажено / Доступне оновлення) і з банера «Фільм більше недоступний»', 'Той самий текст — у рядку списку: ротор «Дії» → «Видалити звукоопис» (store.hallAlert = .deleteFilm)'],
});
C.finish(R.S);
return [R.S.block.id, texts.map(t => t.characters)];
