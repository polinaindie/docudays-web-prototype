
const SH = (parent, t) => { const w = dd.stack(parent, { pad: [0, 4], name: 'Section header' }); return dd.text(w, t, 'Headline/Regular', 'label', { name: 'Heading' }); };
const buildSettings = async (name) => {
  const S = await dd.screen('A', { name, nav: { title: 'Налаштування', style: 'Large' }, tab: 3 });
  const c = S.content; c.paddingTop = 0; c.itemSpacing = 8; c.paddingBottom = 8;
  const r = { S, c };
  r.g1 = await A.group(c, [{ title: 'Мова інтерфейсу', details: 'Українська' }, { title: 'Як це працює' }]);
  r.hM = SH(c, "Пам'ять");
  r.g2 = await A.group(c, [{ title: 'Займає 62 МБ з 12 ГБ вільних', chevron: false }]);
  r.del = await dd.button(c, 'Видалити всі завантаження', 'destructive');
  r.hI = SH(c, 'Про Docudays');
  r.g3 = await A.group(c, [{ title: "Зворотний зв'язок" }, { title: 'Про застосунок' }, { title: 'Заява про доступність' }]);
  r.used = c.children.reduce((a, n) => a + n.height, 0) + c.itemSpacing * (c.children.length - 1);
  r.contentH = c.height;
  return r;
};

const r = await buildSettings('US-15 · Налаштування · Список');
await dd.annotate(r.S, {
  us: 'US-15', title: 'Налаштування', state: 'Список налаштувань (таб 3)',
  focus: [
    { node: r.S.nav, name: 'Заголовок екрана', trait: 'heading', vo: 'Налаштування. Заголовок' },
    { node: r.g1.rows[0], name: 'Мова', trait: 'button', vo: 'Мова інтерфейсу, Українська. 1 з 7' },
    { node: r.g1.rows[1], name: 'Інструкція', trait: 'button', vo: 'Як це працює. 2 з 7' },
    { node: r.hM, name: 'Розділ', trait: 'heading', vo: "Пам'ять. Заголовок" },
    { node: r.g2.rows[0], name: "Зайнята пам'ять", vo: 'Займає 62 МБ з 12 ГБ вільних. 3 з 7' },
    { node: r.del, name: 'Видалення', trait: 'button', vo: 'Видалити всі завантаження. 4 з 7' },
    { node: r.hI, name: 'Розділ', trait: 'heading', vo: 'Про Docudays. Заголовок' },
    { node: r.g3.rows[0], name: 'Відгук', trait: 'link', vo: "Зворотний зв'язок. Посилання. 5 з 7" },
    { node: r.g3.rows[1], name: 'Про застосунок', trait: 'button', vo: 'Про застосунок. 6 з 7' },
    { node: r.g3.rows[2], name: 'Доступність', trait: 'link', vo: 'Заява про доступність. Посилання. 7 з 7' },
  ],
  announce: ['При відкритті вкладки: «Налаштування. Заголовок»'],
  actions: [],
  notes: [
    'Стандартний згрупований список iOS, без тумблерів, акаунта чи входу',
    'Мова за замовчуванням — системна, перемикається між українською й англійською (окремий екран у наступних блоках). Кожен текст має мову для VoiceOver',
    "«Зворотний зв'язок» відкриває зовнішню форму в браузері; «Заява про доступність» — посилання (URL TBD)",
    '«Видалити всі завантаження» на чорному фоні поза групою (червоний текст ≥7:1 лише на чорному); дотик відкриває підтвердження',
    'Позицію («N з 7») озвучує VoiceOver, на екрані її немає. «Як це працює» відкриває екран з аудіо і текстом',
  ],
});
return { id: r.S.block.id, contentH: r.contentH, used: r.used };
