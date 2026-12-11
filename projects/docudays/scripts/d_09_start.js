// shared builder for US-09 states (concatenated into each d_09_*.js)
const FILM = dd.film('Береги світло');
// st: {name, status, other (bool: show "Обрати інший фільм")}
const buildSync = async (st) => {
  const S = await dd.screen('D', { name: st.name, nav: null, tab: null });
  const c = S.content; c.itemSpacing = 12; c.paddingLeft = c.paddingRight = 20; c.paddingBottom = 12;
  const mid = dd.stack(c, { gap: 16, name: 'Status (live region)' });
  mid.layoutGrow = 1; mid.layoutSizingVertical = 'FILL'; mid.primaryAxisAlignItems = 'CENTER';
  const status = dd.text(mid, st.status, 'Title1/Emphasized', 'label', { align: 'CENTER', name: 'Status' });
  const film = dd.text(mid, FILM.t, 'Headline/Regular', 'label2', { align: 'CENTER', name: 'Film title' });
  let other = null;
  if (st.other) other = await dd.button(c, 'Обрати інший фільм', 'primary');
  const stop = await dd.button(c, 'Зупинити синхронізацію', 'secondary');
  return { S, c, status, film, other, stop };
};
const syncFocus = (R, statusVO, extra = []) => [
  { node: R.status, name: 'Статус (live region, перший фокус)', trait: 'heading, live region', vo: statusVO },
  { node: R.film, name: 'Назва фільму', vo: FILM.t },
  ...extra,
  { node: R.stop, name: 'Зупинити синхронізацію (завжди внизу)', trait: 'button', vo: 'Зупинити синхронізацію' },
];
const COMMON_NOTES = [
  'Екран без навбару і таб-бару, лише: статус, назва фільму, «Зупинити синхронізацію». Чорний фон, без анімацій. Статус по центру, великим шрифтом.',
  'Стан передано лише текстом; кольору й іконок немає. «Зупинити» — другорядна (Plain): на головну синю заливку тут не світимо в залі.',
  'Синхронізація повторюється автоматично; кнопки «ще раз» немає (AC10). Звукоопис не грає до впевненого збігу (AC8).',
  'Мінімальна яскравість екрана — вимога застосунку (AC12), не елемент дизайну; потребує підтвердження техкоманди.',
];
const R = await buildSync({ name: 'US-09 · Синхронізація · Старт', status: 'Слухаю фільм. Не закривайте мікрофон телефону' });
await dd.annotate(R.S, {
  us: 'US-09', title: 'Синхронізація', state: 'Старт: слухаю фільм',
  focus: syncFocus(R, 'Слухаю фільм. Не закривайте мікрофон телефону'),
  announce: ['Перша фраза при старті: «Слухаю фільм. Не закривайте мікрофон телефону»', 'Після «Зупинити синхронізацію»: «Синхронізацію зупинено» (екран Готовність)'],
  signals: [],
  actions: [],
  notes: [...COMMON_NOTES,
    'Перший фокус — статус (він же заголовок стану). Далі — назва фільму, потім «Зупинити синхронізацію».',
    'Після «Зупинити синхронізацію» слухання припиняється (AC11), користувача повертає на екран Готовність; оголошення: «Синхронізацію зупинено».',
    'AC14: синхронізація може стартувати під час трейлера чи реклами й не вважається остаточною невдачею — екран лишається в «Слухаю / Чекаю».',
  ],
});
return R.S.block.id;
