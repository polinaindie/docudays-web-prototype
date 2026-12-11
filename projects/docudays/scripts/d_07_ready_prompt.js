// shared builder for US-07 states (concatenated into each d_07_*.js)
const FILM = dd.film('Береги світло');
// compact checklist row: icon (decorative) + text. short=true: one line "Назва: значення" (one focus element)
const chk = (parent, { glyph, title, value, ok = null, short = false }) => {
  const r = dd.stack(parent, { dir: 'H', gap: 12, pad: [short ? 10 : 8, 0], name: 'Check · ' + title });
  r.counterAxisAlignItems = 'MIN'; r.minHeight = 44;
  dd.icon(r, glyph, 22, ok === true ? 'green' : ok === false ? 'orange' : 'label2');
  const col = dd.stack(r, { gap: 0, name: 'Text' }); col.layoutGrow = 1;
  if (short) { dd.text(col, title + ': ' + value, 'Body/Regular', 'label'); }
  else {
    dd.text(col, title, 'Headline/Regular', 'label');
    dd.text(col, value, 'Subheadline/Regular', ok === false ? 'orange' : 'label2');
  }
  return r;
};
const buildReady = async (st) => {
  const S = await dd.screen('D', { name: st.name, nav: { title: '', style: 'Default', back: 'Береги світло' }, tab: null });
  const c = S.content; c.itemSpacing = 4; c.paddingTop = 4;
  const h1 = dd.text(c, st.heading, 'Title2/Emphasized', 'label', { name: 'Heading' });
  const list = dd.stack(c, { gap: 0, name: 'Checklist' });
  let sf, dlBtn = null;
  if (st.sf === 'missing') {
    sf = chk(list, { glyph: dd.G.download, title: 'Звукоопис: не завантажено', value: 'Потрібен для перегляду в залі, ' + FILM.mb + ' МБ', ok: false });
    dlBtn = await dd.button(list, 'Завантажити звукоопис, ' + FILM.mb + ' МБ', 'secondary');
  } else sf = chk(list, { glyph: dd.G.download, title: 'Звукоопис', value: 'завантажено, ' + FILM.mb + ' МБ', ok: true, short: true });
  let mic, askBtn = null;
  if (st.mic === 'denied') {
    mic = await dd.banner(list, { title: 'Мікрофон заборонено', text: 'Увімкніть: Налаштування → Docudays → Мікрофон', action: 'Відкрити налаштування телефону', kind: 'problem' });
    mic.paddingTop = mic.paddingBottom = 12; mic.itemSpacing = 4; mic.name = 'Banner · problem';
    askBtn = mic.findOne(n => n.type === 'INSTANCE' && n.name.startsWith('Button'));
  } else if (st.mic === 'ask2') {
    mic = chk(list, { glyph: dd.G.mic, title: 'Мікрофон: ще не дозволено', value: 'Потрібен, щоб почути фільм у залі', ok: false });
    askBtn = await dd.button(list, 'Дозволити мікрофон', 'secondary');
  } else if (st.mic === 'ask') {
    mic = chk(list, { glyph: dd.G.mic, title: 'Мікрофон: ще не дозволено', value: 'Потрібен, щоб почути фільм у залі. Звук використовується лише для синхронізації', ok: false });
    askBtn = await dd.button(list, 'Дозволити мікрофон', 'secondary');
  } else {
    mic = chk(list, { glyph: dd.G.mic, title: 'Мікрофон', value: 'дозволено', ok: true, short: true });
  }
  const hp = st.hp === 'ok'
    ? chk(list, { glyph: dd.G.airpods, title: 'Навушники', value: 'підключено AirPods Pro', ok: true, short: true })
    : chk(list, { glyph: dd.G.headphones, title: 'Навушники: не підключено', value: 'Можна слухати в один навушник або в режимі прозорості', ok: false });
  const net = st.net === 'yes'
    ? chk(list, { glyph: dd.G.wifi, title: 'Інтернет у залі: знадобиться', value: 'Синхронізації потрібен зв\'язок. Перевірте мобільний інтернет', ok: null })
    : chk(list, { glyph: dd.G.wifi, title: 'Інтернет у залі', value: 'не потрібен', ok: true, short: true });
  const dnd = chk(list, { glyph: dd.G.moon, title: 'Не турбувати', value: 'Порада: увімкніть, щоб дзвінки не переривали звукоопис', ok: null });
  const spacer = figma.createFrame(); c.appendChild(spacer); spacer.name = 'spacer'; spacer.fills = []; spacer.layoutGrow = 1; spacer.layoutSizingHorizontal = 'FILL'; spacer.resize(10, 1);
  const btn = await dd.button(c, st.blocked ? st.btnLabel : 'Я в залі: почати синхронізацію', st.blocked ? 'disabled' : 'primary');
  const used = c.children.filter(n => n.name !== 'spacer').reduce((s, n) => s + n.height, 0) + c.itemSpacing * (c.children.length - 1) + c.paddingTop + c.paddingBottom;
  return { S, c, h1, sf, dlBtn, mic, askBtn, hp, net, dnd, btn, fit: Math.round(c.height - used) };
};
const R = await buildReady({ name: 'US-07 · Готовність · Системний запит мікрофона', heading: 'Залишився 1 крок: дозвольте мікрофон', mic: 'ask', hp: 'ok', blocked: true, btnLabel: 'Я в залі: дозвольте мікрофон' });
const A = await dd.alert(R.S, { title: '«Docudays» хоче отримати доступ до мікрофона', text: 'Потрібен, щоб почути фільм у залі. Звук використовується лише для синхронізації', primary: 'Дозволити', secondary: 'Не дозволяти' });
const tx = (s) => A.findOne(n => n.type === 'TEXT' && n.characters === s);
const bNo = tx('Не дозволяти') || A, bYes = tx('Дозволити') || A;
await dd.annotate(R.S, {
  us: 'US-07', title: 'Готовність до перегляду', state: 'Системний запит дозволу мікрофона',
  focus: [
    { node: A, name: 'Системний alert (фокус одразу на ньому)', trait: 'alert', vo: '«Docudays» хоче отримати доступ до мікрофона. Потрібен, щоб почути фільм у залі. Звук використовується лише для синхронізації' },
    { node: bNo, name: 'Скасувати', trait: 'button', vo: 'Не дозволяти' },
    { node: bYes, name: 'Підтвердити', trait: 'button', vo: 'Дозволити' },
  ],
  announce: ['Після «Дозволити»: «Мікрофон дозволено. Все готово до перегляду» (екран оновлюється до стану «Все готово»)', 'Після «Не дозволяти»: екран показує стан «Мікрофон заборонено»'],
  signals: [],
  notes: [
    'Це НЕ власний діалог, а системний alert iOS (Out of Scope: модальний діалог готовності). Власна частина — пояснення (текст usage description) з AC5, дослівно.',
    'Системний alert складається з системних елементів, тому вигляд і порядок кнопок задає iOS; ми лише пишемо текст пояснення.',
    'Назва застосунку «Docudays» — робоча (TBD, остаточна назва застосунку).',
    'Дозвіл просимо лише на цьому екрані, до фільму; у залі дозволи не просимо (AC12).',
  ],
});
return { id: R.S.block.id, slack: R.fit };
