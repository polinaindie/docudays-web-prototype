const S = await dd.screen('A', { name: 'US-01 · Привітання · Інструкція грає' });
const c = S.content;
c.paddingTop = 16; c.itemSpacing = 12;
const h1 = dd.title(c, 'Docudays. Звукоопис для кіно');
const info = dd.stack(c, { gap: 16, name: 'Пояснення і попередження' });
dd.body(info, 'Удома завантажте звукоопис фільму. У залі застосунок слухає фільм і вмикає звукоопис у ваших навушниках.');
await dd.banner(info, { kind: 'info', title: 'Про мікрофон і дані', text: 'Мікрофон слухає лише під час синхронізації. Якщо телефон не впорається сам, короткий уривок звуку може піти на сервер.' });
const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'Spacer'; sp.fills = []; sp.resize(1, 1); sp.layoutGrow = 1; sp.layoutSizingHorizontal = 'FILL';
const stopW = dd.stack(c, { gap: 6, name: 'Інструкція (один фокус)' });
const stop = await dd.button(stopW, 'Зупинити інструкцію', 'secondary');
dd.text(stopW, '0:24 з 1:00', 'Subheadline/Regular', 'label2');
await dd.progress(stopW, 40);
const go = await dd.button(c, 'Перейти до фільмів', 'primary');
await dd.annotate(S, {
  us: 'US-01', title: 'Привітання', state: 'Інструкція грає',
  focus: [
    { node: h1, name: 'Заголовок', trait: 'heading', vo: 'Docudays. Звукоопис для кіно. Заголовок' },
    { node: info, name: 'Пояснення + попередження (один елемент)', vo: 'Той самий текст, що в основному стані' },
    { node: stopW, name: 'Керування інструкцією (кнопка + прогрес у value)', trait: 'button', vo: 'Зупинити інструкцію, 0:24 з 1:00' },
    { node: go, name: 'Головна кнопка', trait: 'button', vo: 'Перейти до фільмів' },
  ],
  announce: ['Після дотику: «Грає інструкція» (фокус лишається на кнопці, яка змінила назву)', 'Після завершення: «Інструкція закінчилась» (кнопка повертається до «Вислухати, як це працює, 1 хв»)'],
  signals: ['Завершення: звук + вібрація (finish) — лише коли інструкція дограла до кінця'],
  notes: [
    'Інструкція грає тільки за вибором користувача, не обов\'язкова; «Перейти до фільмів» доступна весь час і під час відтворення',
    'Кнопка не рухається: «Вислухати, як це працює, 1 хв» ↔ «Зупинити інструкцію» на тому самому місці; прогрес входить у value цієї кнопки («0:24 з 1:00»), окремого фокус-елемента немає; смужка і час — лише візуальні',
    'Аудіо — людський голос, ≈1 хв; текстова версія — в Налаштуваннях → «Як це працює»',
    'Без анімацій: смужка прогресу оновлюється кроками',
  ],
});
const used = c.children.reduce((a, n) => a + n.height, 0) + c.itemSpacing * (c.children.length - 1) + 32;
return { id: S.block.id, spacer: c.findOne(n=>n.name==='Spacer').height };
