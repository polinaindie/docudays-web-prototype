// ===== Section E local helpers (prepended by E_run.sh) =====
const E = {};
E.hint = 'Звукоопис грає в навушнику.\nГучніше чи тихіше — бічними кнопками телефону.\nТелефон можна заблокувати — звукоопис гратиме далі.';
E.coll = dd.collections[0]; // «Короткий метр, блок 2»
E.clock = (sec) => { const hh = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60; const p = (n) => String(n).padStart(2, '0'); return hh > 0 ? `${hh}:${p(m)}:${p(s)}` : `${m}:${p(s)}`; };
E.plural = (n, one, few, many) => { const a = n % 10, b = n % 100; if (a === 1 && b !== 11) return one; if (a >= 2 && a <= 4 && !(b >= 12 && b <= 14)) return few; return many; };
E.pos = (film, sec) => `${E.clock(sec)} з ${E.clock(dd.film(film).min * 60)}`;
E.posVoice = (film, sec) => { const m = Math.floor(sec / 60); const tot = E.voiceMin(dd.film(film).min); return m === 0 ? `щойно почалось, тривалість ${tot}` : `минуло ${m} ${E.plural(m, 'хвилина', 'хвилини', 'хвилин')}, тривалість ${tot}`; };
E.voiceMin = (m) => { const hh = Math.floor(m / 60), mm = m % 60, out = []; if (hh) out.push(`${hh} ${E.plural(hh, 'година', 'години', 'годин')}`); if (mm || !hh) out.push(`${mm} ${E.plural(mm, 'хвилина', 'хвилини', 'хвилин')}`); return out.join(' '); };

// Hall screen (DDHallScreen): no nav/tab bar, black, top VStack(12) + bottom-anchored actions VStack(12)
E.hall = async (name) => {
  const S = await dd.screen('E', { name });
  const c = S.content; c.paddingTop = 24; c.itemSpacing = 20;
  const top = dd.stack(c, { gap: 12, name: 'Top' });
  const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'spacer'; sp.fills = []; sp.layoutSizingHorizontal = 'FILL'; sp.layoutGrow = 1;
  const actions = dd.stack(c, { gap: 12, name: 'Actions (bottom-anchored)' });
  return { S, c, top, actions };
};
// DDButton styles: tinted (white on #0A2A52, semibold) | secondary (blue plain) | destructive (red plain) | disabled (outline label2)
E.btn = async (parent, label, kind = 'tinted') => {
  if (kind === 'tinted') {
    const b = await dd.button(parent, label, 'primary');
    b.fills = h.solid('#0A2A52'); b.cornerRadius = 12;
    const t = b.findOne(n => n.type === 'TEXT'); if (t) dd.fillVar(t, 'label');
    return b;
  }
  if (kind === 'disabled') {
    const b = await dd.button(parent, label, 'secondary');
    b.strokes = dd.paint('label2'); b.strokeWeight = 1; b.cornerRadius = 12;
    const t = b.findOne(n => n.type === 'TEXT'); if (t) dd.fillVar(t, 'label2');
    return b;
  }
  return dd.button(parent, label, kind);
};
// DDBanner: black card, orange 2px stroke, title + message read as one element
E.banner = async (parent, title, text, action = null) => {
  const b = await dd.banner(parent, { title, text, kind: 'problem' });
  b.fills = h.solid('#000000'); b.strokeWeight = 2; b.cornerRadius = 14;
  if (action) b.btn = await E.btn(b, action, 'secondary');
  return b;
};
E.heading = (parent, txt) => dd.text(parent, txt, 'Title1/Emphasized', 'label', { name: 'Heading' });
E.status = (parent, txt) => dd.text(parent, txt, 'Body/Regular', 'label2', { name: 'Status' });
E.para = (parent, txt) => dd.text(parent, txt, 'Body/Regular', 'label2', { name: 'Hint' });
// DDStatus(emphasized): «Програвання…» / «На паузі…» — жирний білий текст на плашці: blue 18% + рамка blue 2px, radius 14
E.statusEm = (parent, txt) => {
  const f = dd.stack(parent, { gap: 0, pad: [12, 16], name: 'Status (виділений)', radius: 14 });
  f.fills = h.solid('#409CFF', 0.18); dd.strokeVar(f, 'blue', 2);
  dd.text(f, txt, 'Title3/Emphasized', 'label', { name: 'Status' });
  return f;
};
// E_MainButton: кругла 120×120, іконка pause.fill / play.fill 44pt. kind: 'tinted' (blue + чорна іконка) | 'disabled' (контур, без заливки)
E.mainBtn = (parent, icon = 'pause', kind = 'tinted') => {
  const c = figma.createFrame(); parent.appendChild(c); c.name = 'Головна дія (кругла, ' + (icon === 'pause' ? 'пауза' : 'плей') + (kind === 'disabled' ? ', неактивна' : '') + ')';
  c.layoutMode = 'HORIZONTAL'; c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
  c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED'; c.resize(120, 120); c.cornerRadius = 60;
  const dis = kind === 'disabled';
  if (dis) { c.fills = []; dd.strokeVar(c, 'label2', 2); } else { dd.fillVar(c, 'blue'); }
  const ink = (n, stroke = false) => { if (dis) { stroke ? dd.strokeVar(n, 'label2', 4) : dd.fillVar(n, 'label2'); } else { stroke ? (n.strokes = h.solid('#000000'), n.strokeWeight = 4) : (n.fills = h.solid('#000000')); } };
  if (icon === 'pause') {
    const g = figma.createFrame(); c.appendChild(g); g.name = 'icon pause.fill (decorative)'; g.fills = [];
    g.layoutMode = 'HORIZONTAL'; g.itemSpacing = 5; g.primaryAxisSizingMode = 'AUTO'; g.counterAxisSizingMode = 'AUTO';
    for (let i = 0; i < 2; i++) { const r = figma.createRectangle(); g.appendChild(r); r.resize(12, 37); r.cornerRadius = 3; ink(r); }
  } else {
    const v = figma.createVector(); c.appendChild(v); v.name = 'icon play.fill (decorative)';
    v.vectorPaths = [{ windingRule: 'NONZERO', data: 'M 0 0 L 30 17 L 0 34 Z' }];
    ink(v); ink(v, true); v.strokeJoin = 'ROUND';
  }
  return c;
};
// Головна дія — по центру між двома spacer (E_PlaybackLayout); блок створюється на місці, перед нижніми кнопками
E.ensureCenter = (V) => {
  if (V.center) return V.center;
  const idx = V.c.children.indexOf(V.actions);
  const ctr = dd.stack(V.c, { gap: 0, name: 'Main action (centre)' }); ctr.counterAxisAlignItems = 'CENTER';
  const sp = figma.createFrame(); V.c.appendChild(sp); sp.name = 'spacer'; sp.fills = []; sp.layoutSizingHorizontal = 'FILL'; sp.layoutGrow = 1;
  V.c.insertChild(idx, ctr); V.c.insertChild(idx + 1, sp);
  V.c.itemSpacing = 12;   // кадр 375×667 тісний: найважчий стан (заголовок у 2 рядки + підказка) інакше вилазить за нижній відступ; в застосунку екран прокручується
  V.center = ctr; return ctr;
};
// Collection heading: «Фільм «X» N з M в добірці» + list.bullet (heading + button)
E.collHeading = (parent, txt) => {
  const r = dd.stack(parent, { dir: 'H', gap: 8, name: 'Collection heading (heading + button)' });
  r.counterAxisAlignItems = 'MIN';
  const t = dd.text(r, txt, 'Title1/Emphasized', 'label', { name: 'Heading' }); t.layoutGrow = 1;
  // list.bullet (decorative, hidden from VO)
  const ic = figma.createFrame(); r.appendChild(ic); ic.name = 'icon list.bullet (decorative)'; ic.fills = [];
  ic.layoutMode = 'VERTICAL'; ic.itemSpacing = 4; ic.paddingTop = 8; ic.primaryAxisSizingMode = 'AUTO'; ic.counterAxisSizingMode = 'AUTO';
  for (let i = 0; i < 3; i++) {
    const row = figma.createFrame(); ic.appendChild(row); row.fills = []; row.layoutMode = 'HORIZONTAL'; row.itemSpacing = 4;
    row.primaryAxisSizingMode = 'AUTO'; row.counterAxisSizingMode = 'AUTO'; row.counterAxisAlignItems = 'CENTER';
    const d = figma.createEllipse(); row.appendChild(d); d.resize(4, 4); dd.fillVar(d, 'label2');
    const l = figma.createRectangle(); row.appendChild(l); l.resize(14, 2.5); l.cornerRadius = 1.25; dd.fillVar(l, 'label2');
  }
  return r;
};
// Якщо в кадрі 375×667 контент не вміщається (в застосунку тоді екран прокручується) — стискаємо відступи, щоб нічого не обрізало
E.fit = (V) => {
  const over = () => V.c.children.reduce((a, n) => a + (n.name === 'spacer' ? 0 : n.height), 0) + V.c.itemSpacing * (V.c.children.length - 1) + V.c.paddingTop + V.c.paddingBottom - V.c.height;
  if (over() > 0) { V.c.itemSpacing = 6; V.c.paddingTop = 12; V.c.paddingBottom = 8; }
  return V;
};
// PlaybackView: головна дія — кругла кнопка по центру; внизу «Синхронізувати знову» і «Завершити сеанс»
E.playActions = async (V, main = 'Пауза', mainKind = 'tinted') => {
  const b1 = E.mainBtn(E.ensureCenter(V), main === 'Пауза' ? 'pause' : 'play', mainKind);
  const b2 = await E.btn(V.actions, 'Синхронізувати знову', 'tinted');
  const b3 = await E.btn(V.actions, 'Завершити сеанс', 'secondary');
  E.fit(V);
  return [b1, b2, b3];
};
// Добірка: основна, «Синхронізувати знову», «Завершити сеанс»; «Наступний фільм: …» (tinted) додається лише після завершення фільму
E.collPlayActions = async (V, i, main = 'Пауза', { ended = false } = {}) => {
  const b1 = E.mainBtn(E.ensureCenter(V), main === 'Пауза' ? 'pause' : 'play', 'tinted');
  const b2 = await E.btn(V.actions, 'Синхронізувати знову', 'tinted');
  // «Наступний фільм» — лише коли фільм завершено; інакше три кнопки, як в окремого фільму
  const nextT = ended && i + 1 < E.cf.length ? 'Наступний фільм: ' + E.cf[i + 1] : null;
  const nextLabel = nextT ? nextT + ' · 10 с' : null;   // на кнопці видно відлік автопереходу; VoiceOver секунди не читає
  const bp = null;
  const bn = nextT ? await E.btn(V.actions, nextLabel, 'tinted') : null;
  const b3 = await E.btn(V.actions, 'Завершити сеанс', 'secondary');
  E.fit(V);
  const f = [
    { node: b1, name: 'Головна дія', trait: 'button', vo: main },
    { node: b2, name: 'Синхронізувати знову', trait: 'button', vo: 'Синхронізувати знову' },
  ];
    if (bn) f.push({ node: bn, name: 'Наступний фільм — фокус ставиться сюди (0,8 с); на кнопці видно відлік', trait: 'button', vo: nextT + ' (секунди на кнопці VoiceOver не читає)' });
  f.push({ node: b3, name: 'Завершити сеанс', trait: 'button', vo: 'Завершити сеанс' });
  return { btns: [b1, b2, bp, bn, b3], focus: f };
};
E.checkFit = (V) => ({ block: V.S.block.id, overflow: V.c.children.reduce((s, n) => s + (n.name === 'spacer' ? 0 : n.height), 0) + V.c.itemSpacing * (V.c.children.length - 1) + V.c.paddingTop + V.c.paddingBottom - V.c.height });
E.commonNotes = [
  'Екран залу: без навбару й таб-бару, чорний фон, без анімацій. Головна дія — одна велика кругла кнопка по центру (іконка пауза ↔ плей; лейбл для VoiceOver: «Пауза» / «Продовжити»); внизу «Синхронізувати знову» і «Завершити сеанс» (S6)',
  'Magic Tap (подвійний дотик двома пальцями) = «Синхронізувати знову»; без навушників — оголошення «Підключіть навушники»',
  'Кнопка навушника / пульт: пауза ↔ продовжити (Продовжити — з того місця, де зупинили)',
];
// ===== end E helpers =====
// ddConfirm alert: destructive (red) + «Скасувати»
E.alert = async (S, { title, text, destructive }) => {
  const a = await dd.alert(S, { title, text, primary: destructive, secondary: 'Скасувати' });
  const tx = (s) => a.findOne(n => n.type === 'TEXT' && n.characters === s);
  const d = tx(destructive); if (d) { dd.fillVar(d, 'red'); d.fontName = { family: 'SF Pro', style: 'Regular' }; }
  const c = tx('Скасувати'); if (c) c.fontName = { family: 'SF Pro', style: 'Semibold' }; // iOS: cancel role is bold, on the left
  return { a, title: tx(title), text: text ? tx(text) : null, destructive: d, cancel: tx('Скасувати') };
};
E.cf = E.coll.films; // [Бій, В очікуванні, Паром Пливе, По батькові, Нескорені…]
E.collTitle = (i) => `Фільм «${E.cf[i]}» ${i + 1} з ${E.cf.length} в добірці`;
E.collHeadingFocus = (node, i) => ({ node, name: 'Заголовок-кнопка: фільм добірки', trait: 'heading, button', vo: E.collTitle(i) + '. Двічі торкніться, щоб вибрати інший фільм добірки' });
E.collActions = (i) => [i + 1 < E.cf.length ? `«Наступний: ${E.cf[i + 1]}»` : null, i > 0 ? `«Попередній: ${E.cf[i - 1]}»` : null].filter(Boolean).join(', ') + ' — на заголовку (ротор «Дії»); перехід → знову Синхронізація';
E.collNotes = ['Добірка «' + E.coll.t + '». Між фільмами людина переходить сама: дотик на заголовку → список фільмів (або ротор «Дії» на заголовку). Після завершення фільму з’являється кнопка «Наступний фільм» з таймером: без дії через 10 с наступний фільм почнеться сам', 'Підказки «Звукоопис грає в навушнику…» у добірці немає', 'По центру — велика кругла головна дія (як в окремого фільму); внизу «Синхронізувати знову» і «Завершити сеанс»; «Наступний фільм» — між ними, лише після завершення фільму. Екран прокручується, якщо не вміщається (великий шрифт)'];
// FinishedView: heading + status, bottom-anchored actions
E.fin = async (name, { heading, status, buttons }) => {
  const V = await E.hall(name);
  V.hd = E.heading(V.top, heading);
  V.st = E.status(V.top, status);
  V.btns = [];
  for (const [l, k] of buttons) V.btns.push(await E.btn(V.actions, l, k));
  V.bf = V.btns.map(b => ({ node: b, name: b.name.replace('Button · ', 'Кнопка: '), trait: 'button', vo: b.name.replace('Button · ', '') }));
  return V;
};
E.FEED = 'Відгук про застосунок: анонімна форма в браузері';
E.TO_DL = 'До завантажених фільмів';
E.finNotes = ['«До завантажених фільмів» → закриває зал, вкладка «Завантажені» з кореня (store.showDownloads); фокус VoiceOver — на першому рядку списку (через 0,6 с)', '«Відгук…» відкриває зовнішню анонімну форму в браузері', 'Кнопки внизу; без навбару і таб-бару (екран залу)'];
