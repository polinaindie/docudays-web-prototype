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
const R = await buildReady({ name: 'US-07 · Готовність · Все готово', heading: 'Все готово до перегляду', mic: 'ok', hp: 'ok', blocked: false });
await dd.annotate(R.S, {
  us: 'US-07', title: 'Готовність до перегляду', state: 'Все готово',
  focus: [
    { node: R.h1, name: 'Підсумок (заголовок стану)', trait: 'heading', vo: 'Все готово до перегляду. Заголовок' },
    { node: R.sf, name: 'Звукоопис', vo: 'Звукоопис: завантажено, 48 МБ' },
    { node: R.mic, name: 'Мікрофон', vo: 'Мікрофон: дозволено' },
    { node: R.hp, name: 'Навушники', vo: 'Навушники: підключено AirPods Pro' },
    { node: R.net, name: 'Інтернет у залі', vo: 'Інтернет у залі: не потрібен' },
    { node: R.dnd, name: 'Порада', vo: 'Не турбувати. Порада: увімкніть, щоб дзвінки не переривали звукоопис' },
    { node: R.btn, name: 'Головна кнопка (завжди остання, внизу)', trait: 'button', vo: 'Я в залі: почати синхронізацію' },
  ],
  announce: ['При відкритті екрана: «Все готово до перегляду»'],
  signals: [],
  notes: [
    'Навігація: nav Default зі стрілкою «Береги світло» (назад до профілю фільму; назва фільму в стрілці — це і є контекст екрана), БЕЗ таб-бару. Обрано так: це покроковий сценарій «підготуватись → зал», один екран-завдання; таб-бар тут не дає навігаційної цінності, зате зберігає висоту для чекліста на iPhone SE. Пункт-вхід — «Підготуватися до перегляду» (профіль фільму).',
    'Заголовок nav порожній, щоб перший фокус VoiceOver був на підсумку (заголовку стану), а не на заголовку навбару.',
    'Усі перевірки (файл, мікрофон, навушники) виконуються автоматично, без модальних діалогів. Дозволу в залі не просимо.',
    'Станом є текст, іконки декоративні (приховані від VoiceOver). Тумблерів немає.',
    'TBD: «Інтернет у залі: не потрібен» — валідний лише для офлайн-синхронізації (залежить від рішення техкоманди). Якщо буде серверна — «Знадобиться».',
    'TBD (AC13): живе оновлення рядка «Навушники», якщо підключити/відключити під час відкритого екрана. Пропозиція лида: оновлювати значення й озвучувати «Навушники: підключено [назва]».',
    'Тексти — чернетка для UX-райтингу.',
  ],
});
return { id: R.S.block.id, slack: R.fit };
