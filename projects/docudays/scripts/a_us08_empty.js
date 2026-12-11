const S = await dd.screen('A', { name: 'US-08 · Мої фільми · Порожньо', nav: { title: 'Мої фільми', style: 'Large' }, tab: 2 });
const c = S.content; c.paddingTop = 8; c.itemSpacing = 16;
const t = dd.h2(c, 'Тут будуть завантажені фільми');
const b = dd.body(c, 'Завантажте звукоопис удома, і він з\'явиться тут. Він лишається на телефоні, поки ви його не видалите.', 'label2');
const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'Spacer'; sp.fills = []; sp.resize(1, 1); sp.layoutGrow = 1; sp.layoutSizingHorizontal = 'FILL';
const go = await dd.button(c, 'Перейти до фільмів', 'primary');
await dd.annotate(S, {
  us: 'US-08', title: 'Мої фільми', state: 'Порожній стан (немає завантажених)',
  focus: [
    { node: S.nav, name: 'Заголовок екрана', trait: 'heading', vo: 'Мої фільми. Заголовок' },
    { node: t, name: 'Стан', trait: 'heading', vo: 'Тут будуть завантажені фільми. Заголовок' },
    { node: b, name: 'Пояснення', vo: 'Завантажте звукоопис удома, і він з\'явиться тут. Він лишається на телефоні, поки ви його не видалите.' },
    { node: go, name: 'Головна кнопка', trait: 'button', vo: 'Перейти до фільмів' },
  ],
  announce: ['При відкритті вкладки: «Тут будуть завантажені фільми. Перейти до фільмів»'],
  notes: [
    'Кнопка відкриває вкладку «Фільми» (каталог)',
    'Рядок «Займає … МБ з … ГБ вільних» і розділи «Добірки»/«Фільми» не показуємо, поки порожньо (мінімум елементів)',
    'Пояснення — пропозиція лида (UX-райтинг)',
  ],
});
return S.block.id;
