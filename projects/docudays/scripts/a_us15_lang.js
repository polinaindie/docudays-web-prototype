
const S = await dd.screen('A', { name: 'US-15 · Мова інтерфейсу · Список', nav: { title: 'Мова інтерфейсу', style: 'Default', back: 'Налаштування' }, tab: 3 });
const c = S.content; c.paddingTop = 8; c.itemSpacing = 8;
const g = await A.group(c, [{ title: 'Українська', check: true, chevron: false }, { title: 'English', chevron: false }]);
const foot = dd.stack(c, { pad: [0, 4], name: 'Footer' });
const ft = dd.text(foot, 'Мова змінюється одразу. За замовчуванням застосунок вибирає мову телефона.', 'Subheadline/Regular', 'label2');
await dd.annotate(S, {
  us: 'US-15', title: 'Мова інтерфейсу', state: 'Вибір мови: Українська вибрана',
  focus: [
    { node: S.nav, name: 'Заголовок екрана', trait: 'heading', vo: 'Мова інтерфейсу. Заголовок' },
    { node: g.rows[0], name: 'Українська', trait: 'button, вибрано', vo: 'Українська, вибрано. 1 з 2' },
    { node: g.rows[1], name: 'English (мова VoiceOver — англійська)', trait: 'button', vo: 'English. 2 з 2' },
    { node: ft, name: 'Пояснення', vo: 'Мова змінюється одразу. За замовчуванням застосунок вибирає мову телефона.' },
  ],
  announce: ['При виборі: «Вибрано: English». Інтерфейс миттєво змінює мову, фокус лишається на вибраному рядку'],
  notes: [
    'Нативний список з одним вибором; вибраний рядок має галочку, а стан каже VoiceOver («вибрано»)',
    'Назву мови записано її власною мовою; тексти з атрибутом мови, щоб VoiceOver читав «English» англійським голосом',
    'Мова звукопису в MVP українська — не налаштовується',
    'Текст пояснення — пропозиція лида',
  ],
});
return S.block.id;
