const S = await dd.screen('E', { name: 'US-14 · Перегляд завершено · Опції після перегляду' });
const c = S.content; c.itemSpacing = 12;
const h1 = dd.text(c, 'Перегляд завершено', 'Title1/Emphasized', 'label', { name: 'Heading' });
const val = dd.text(c, 'Береги світло. Звукоопис залишився на телефоні', 'Title3/Regular', 'label', { name: 'Status value' });
const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'spacer'; sp.fills = []; sp.layoutGrow = 1; sp.layoutSizingHorizontal = 'FILL';
const grp = dd.stack(c, { gap: 8, name: 'Actions' });
const b1 = await dd.button(grp, 'До фільмів', 'primary');
const b2 = await dd.button(grp, 'Видалити звукоопис, звільнить 48 МБ', 'destructive');
const b3 = await dd.button(grp, 'Поділитися враженнями, відкриється форма в браузері', 'secondary');
await dd.annotate(S, {
  us: 'US-14', title: 'Перегляд завершено', state: 'Перегляд завершено (без таб-бару)',
  focus: [
    { node: h1, name: 'Заголовок', trait: 'heading', vo: 'Перегляд завершено. Заголовок' },
    { node: val, name: 'Статус', vo: 'Береги світло. Звукоопис залишився на телефоні' },
    { node: b1, name: 'Головна дія (3-й слот)', trait: 'button', vo: 'До фільмів' },
    { node: b2, name: 'Видалити', trait: 'button', vo: 'Видалити звукоопис, звільнить 48 МБ' },
    { node: b3, name: 'Відгук', trait: 'button', vo: 'Поділитися враженнями, відкриється форма в браузері' },
  ],
  announce: ['Коли доріжка закінчилася: «Фільм завершено» (AC9)', 'При відкритті екрана (перша фраза): «Перегляд завершено» (AC1)'],
  signals: ['Завершення: звук + вібрація (finish) — коли доріжка закінчилася (AC9)'],
  actions: ['Власних custom actions немає'],
  notes: [
    '«До фільмів» відкриває вкладку «Фільми» (AC6); файл за замовчуванням лишається на телефоні, автовидалення немає (AC3, AC8)',
    '«Видалити звукоопис» відкриває підтвердження (S3, див. блок «Підтвердження видалення»); червоний шрифт на чорному, стан не передано лише кольором',
    '«Поділитися враженнями» відкриває зовнішню форму в браузері; оцінок і опитувань у застосунку немає (AC7)',
    'Таб-бару і навбару на екрані немає',
    'TBD: чи доступна зовнішня форма зі скрінрідером (питання до Docudays)',
  ],
});
return S.block.id;
