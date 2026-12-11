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
const R = await buildReady({ name: 'US-07 · Готовність · Залишилося 2 кроки', heading: 'Залишилося 2 кроки: звукоопис і мікрофон', sf: 'missing', mic: 'ask2', hp: 'ok', blocked: true, btnLabel: 'Я в залі: спершу 2 кроки' });
await dd.annotate(R.S, {
  us: 'US-07', title: 'Готовність до перегляду', state: 'Залишилося 2 кроки (звукоопис і мікрофон)',
  focus: [
    { node: R.h1, name: 'Підсумок (заголовок стану)', trait: 'heading', vo: 'Залишилося 2 кроки: звукоопис і мікрофон. Заголовок' },
    { node: R.sf, name: 'Звукоопис', vo: 'Звукоопис: не завантажено. Потрібен для перегляду в залі, 48 МБ' },
    { node: R.dlBtn, name: 'Дія кроку 1', trait: 'button', vo: 'Завантажити звукоопис, 48 МБ' },
    { node: R.mic, name: 'Мікрофон', vo: 'Мікрофон: ще не дозволено. Потрібен, щоб почути фільм у залі' },
    { node: R.askBtn, name: 'Дія кроку 2', trait: 'button', vo: 'Дозволити мікрофон' },
    { node: R.hp, name: 'Навушники', vo: 'Навушники: підключено AirPods Pro' },
    { node: R.net, name: 'Інтернет у залі', vo: 'Інтернет у залі: не потрібен' },
    { node: R.dnd, name: 'Порада', vo: 'Не турбувати. Порада: увімкніть, щоб дзвінки не переривали звукоопис' },
    { node: R.btn, name: 'Головна кнопка (заблокована, внизу)', trait: 'button; «неактивна» VO додає сам', vo: 'Я в залі: почати синхронізацію. Спершу завантажте звукоопис і дозвольте мікрофон' },
  ],
  announce: ['При відкритті екрана: «Залишилося 2 кроки: звукоопис і мікрофон»', 'Після виконання кроку — оновлений підсумок: «Залишився 1 крок: …»'],
  signals: [],
  notes: [
    'Форма підсумку для N>1 за рішенням лида: «Залишилося 2 кроки: …». Кроки йдуть у порядку чекліста: звукоопис, мікрофон.',
    'Повний текст пояснення мікрофона (AC5) показує системний запит; на екрані його скорочено, щоб екран вмістився на iPhone SE.',
    'Головна кнопка заблокована (AC11), причина — у лейблі; на екрані скорочено «Я в залі: спершу 2 кроки».',
    'Екран на межі висоти iPhone SE; за більшого Dynamic Type список прокручується, головна кнопка закріплена внизу (розгляне блок F).',
  ],
});
return { id: R.S.block.id, slack: R.fit };
