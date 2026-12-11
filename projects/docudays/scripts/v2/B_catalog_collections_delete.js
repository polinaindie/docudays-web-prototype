// CollectionRow action «Видалити звукоописи добірки» → store.hallAlert = .deleteCollection
const { S, h1 } = await B.catalog('Каталог · Добірки · Видалення');
await B.catalogList(S, { sel: 'Добірки' });
const c = B.KM; const mb = c.films.filter(t => B.isReady(B.state(t))).reduce((a, t) => a + dd.film(t).mb, 0);
const A = await B.alert(S, { title: `Видалити звукоописи добірки «${c.t}»?`, text: `Звільнить ${mb} МБ. Завантажити можна знову, коли буде інтернет`, buttons: [{ label: 'Видалити звукоописи добірки', role: 'destructive' }, { label: 'Скасувати', role: 'cancel' }] });
await dd.annotate(S, {
  us: 'Каталог', title: 'Alert видалення добірки', state: 'Підтвердження з ротора «Дії» картки добірки',
  focus: [
    { node: A.title, name: 'Заголовок alert-а', vo: `Видалити звукоописи добірки «${c.t}»?` },
    { node: A.text, name: 'Наслідок', vo: `Звільнить ${mb} МБ. Завантажити можна знову, коли буде інтернет` },
    { node: A.buttons[0], name: 'Деструктивна дія', trait: 'button', vo: 'Видалити звукоописи добірки' },
    { node: A.buttons[1], name: 'Скасування', trait: 'button', vo: 'Скасувати' },
  ],
  announce: [`Після «Видалити…»: «Звукоописи добірки видалено. Звільнено ${mb} МБ»`],
  actions: ['Скрабування (Z-жест) = «Скасувати»'],
  notes: ['Системний Alert (RootView.hallAlert), S3: питання + наслідок + повна назва дії', 'Звільнені МБ = сума завантажених фільмів добірки (Бій 5 + В очікуванні 5)', 'Без сигналу'],
});
return S.block.id;
