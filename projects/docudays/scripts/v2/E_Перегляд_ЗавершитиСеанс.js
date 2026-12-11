const F = '2000 метрів до Андріївки', P = 34 * 60 + 12;
const V = await E.hall('Перегляд · Завершити сеанс?');
E.heading(V.top, F);
E.statusEm(V.top, 'Програвання, ' + E.pos(F, P));
E.para(V.top, E.hint);
await E.playActions(V, 'Пауза');
const M = 'Звукоопис вимкнеться. Щоб повернутися, увімкніть звукоопис знову й запустіть синхронізацію';
const A = await E.alert(V.S, { title: 'Завершити сеанс?', text: M, destructive: 'Завершити сеанс' });
await dd.annotate(V.S, {
  us: 'Перегляд', title: 'Завершити сеанс?', state: 'Alert після «Завершити сеанс» (ddConfirm)',
  focus: [
    { node: A.title, name: 'Заголовок alert', vo: 'Завершити сеанс?' },
    { node: A.text, name: 'Наслідок', vo: M },
    { node: A.cancel, name: 'Скасування (ліворуч, жирне)', trait: 'button', vo: 'Скасувати' },
    { node: A.destructive, name: 'Деструктивна дія (червона)', trait: 'button', vo: 'Завершити сеанс' },
  ],
  announce: ['Системний alert: VoiceOver читає заголовок і текст'],
  signals: ['Немає'],
  actions: [],
  notes: ['«Завершити сеанс» → мікрофон і звукоопис вимкнено → «Сеанс завершено»', '«Скасувати» → фокус повертається на кнопку «Завершити сеанс» (через 0,4 с)', 'Той самий alert і для добірки'],
});
return E.checkFit(V);
