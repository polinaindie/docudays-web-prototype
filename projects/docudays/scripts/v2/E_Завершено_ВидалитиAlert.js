const F = '2000 метрів до Андріївки', MB = dd.film(F).mb;
const V = await E.fin('Перегляд завершено · Видалити звукоопис?', { heading: 'Перегляд завершено', status: `${F}. Звукоопис залишився на телефоні`,
  buttons: [[E.TO_DL, 'tinted'], [`Видалити звукоопис, звільнить ${MB} МБ`, 'destructive'], [E.FEED, 'secondary']] });
const M = `Звільнить ${MB} МБ. Завантажити можна знову`;
const A = await E.alert(V.S, { title: 'Видалити звукоопис?', text: M, destructive: 'Видалити звукоопис' });
await dd.annotate(V.S, {
  us: 'Перегляд завершено', title: 'Видалити звукоопис?', state: 'Alert після «Видалити звукоопис, звільнить N МБ» (ddConfirm)',
  focus: [
    { node: A.title, name: 'Заголовок alert', vo: 'Видалити звукоопис?' },
    { node: A.text, name: 'Наслідок', vo: M },
    { node: A.cancel, name: 'Скасування (ліворуч, жирне)', trait: 'button', vo: 'Скасувати' },
    { node: A.destructive, name: 'Деструктивна дія (червона)', trait: 'button', vo: 'Видалити звукоопис' },
  ],
  announce: ['Системний alert: VoiceOver читає заголовок і текст'],
  signals: ['Немає'],
  actions: [],
  notes: ['«Видалити звукоопис» → стан «Видалено», фокус на статус (0,5 с)', '«Скасувати» → фокус назад на кнопку «Видалити звукоопис…»', 'Для добірки той самий alert; МБ — сума завантажених фільмів добірки'],
});
return E.checkFit(V);
