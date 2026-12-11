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
const R = await buildSync({ name: 'US-09 · Синхронізація · Не той фільм', status: 'Цей звук не схожий на «Береги світло». Перевірте, чи обрано правильний фільм', other: true });
await dd.annotate(R.S, {
  us: 'US-09', title: 'Синхронізація', state: 'Не той фільм (звучить інший фільм чи версія)',
  focus: syncFocus(R, 'Цей звук не схожий на Береги світло. Перевірте, чи обрано правильний фільм', [
    { node: R.other, name: 'Головна дія стану', trait: 'button', vo: 'Обрати інший фільм' },
  ]),
  announce: ['«Цей звук не схожий на Береги світло. Перевірте, чи обрано правильний фільм»'],
  signals: ['Проблема: звук + вібрація (problem)'],
  notes: [...COMMON_NOTES,
    'Єдиний стан із додатковою кнопкою «Обрати інший фільм» (AC7) — вона стає головною дією (Filled), а «Зупинити синхронізацію» лишається внизу на тому ж місці.',
    'Слухання не припиняється: якщо звук збігся — перейдемо до «Фільм знайдено» автоматично.',
    '«Обрати інший фільм» веде на екран «Мої фільми» (рішення лида).',
    'Повідомлення без кодів і техтермінів; висить, доки не зміниться стан.',
  ],
});
return R.S.block.id;
