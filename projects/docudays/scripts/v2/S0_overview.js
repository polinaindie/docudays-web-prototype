// Огляд сценаріїв: «Сценарії · Огляд» (x=0, y=6000) — таблиця з лічильниками, легенда, посилання на секції.
// Лічильники рахуються з уже побудованих секцій «Сценарій N · …» (екрани = шари «Focus badges», стрілки за кольором).
// Запуск: ./run.sh scripts/v2/S0_overview.js  (після S1–S16)
const NAME = 'Сценарії · Огляд';
for (const old of dd.page.children.filter(c => c.type === 'SECTION' && c.name === NAME)) old.remove();
const sec = figma.createSection(); sec.name = NAME; dd.page.appendChild(sec);
sec.x = 0; sec.y = 6000; sec.resizeWithoutConstraints(3400, 1400);

const ink = (hex) => [{ type: 'SOLID', color: h.hex(hex) }];
const txt = (chars, { size = 14, style = 'Regular', color = '#111111', x = 0, y = 0, w = null, link = null } = {}) => {
  const t = figma.createText(); sec.appendChild(t);
  t.fontName = { family: 'SF Pro', style }; t.fontSize = size; t.characters = chars; t.fills = ink(color);
  if (w) { t.textAutoResize = 'HEIGHT'; t.resize(w, t.height); } else t.textAutoResize = 'WIDTH_AND_HEIGHT';
  t.x = x; t.y = y;
  if (link) t.hyperlink = { type: 'NODE', value: link };
  return t;
};
const near = (c, hex) => { const k = h.hex(hex); return Math.abs(c.r - k.r) < 0.02 && Math.abs(c.g - k.g) < 0.02 && Math.abs(c.b - k.b) < 0.02; };

txt('Сценарії · Огляд', { size: 32, style: 'Bold', x: 80, y: 60 });
txt('Усі флоу застосунку: позитивні шляхи, негативні гілки (помилки, відмови, перешкоди) і повернення. Кожен екран у сценарії має нумеровані позначки порядку, у якому VoiceOver читає елементи; повний опис (мітки, ролі, оголошення) — у блоці цього екрана в секціях A–E, праворуч від екрана.',
    { size: 16, x: 80, y: 108, w: 1500 });

// легенда
const lg = [['#C2006B', 'Позитивний (головний) шлях'], ['#8E8E93', 'Негативна гілка / альтернатива'], ['#0A84FF', 'Повернення назад']];
lg.forEach(([c, label], i) => {
  const line = figma.createRectangle(); sec.appendChild(line); line.resize(60, 4); line.fills = ink(c); line.x = 80; line.y = 214 + i * 30;
  txt(label, { size: 14, x: 156, y: 205 + i * 30 });
});
txt('Нумеровані рожеві рамки на екрані — порядок фокуса VoiceOver (1 = перший елемент, на який потрапляє фокус)', { size: 14, color: '#8E8E93', x: 520, y: 205, w: 900 });

// таблиця
const cols = [['№', 80, 40], ['Сценарій', 130, 520], ['Позитивний шлях', 670, 170], ['Негативні гілки', 850, 170], ['Повернення', 1030, 170], ['Екранів', 1210, 110], ['Висота секції', 1330, 150]];
const y0 = 330;
cols.forEach(([t, x]) => txt(t, { size: 14, style: 'Semibold', color: '#8E8E93', x, y: y0 }));
const rule = figma.createRectangle(); sec.appendChild(rule); rule.resize(1400, 1); rule.fills = ink('#C7C7CC'); rule.x = 80; rule.y = y0 + 28;

const scen = dd.page.children.filter(c => c.type === 'SECTION' && /^Сценарій \d+ · /.test(c.name))
  .sort((a, b) => parseInt(a.name.match(/\d+/)[0]) - parseInt(b.name.match(/\d+/)[0]));
const tot = { s: 0, m: 0, a: 0, b: 0 };
scen.forEach((s, i) => {
  const n = s.name.match(/^Сценарій (\d+) · (.*)$/);
  const screens = s.findAll(x => x.name.startsWith('Focus badges')).length;
  let m = 0, a = 0, b = 0;
  for (const v of s.findAll(x => x.type === 'VECTOR' && x.name.startsWith('Arrow'))) {
    const c = v.strokes && v.strokes[0] && v.strokes[0].color; if (!c) continue;
    if (near(c, '#C2006B')) m++; else if (near(c, '#0A84FF')) b++; else a++;
  }
  tot.s += screens; tot.m += m; tot.a += a; tot.b += b;
  const y = y0 + 46 + i * 36;
  txt(n[1], { x: 80, y }); txt(n[2], { x: 130, y, w: 520, link: s.id });
  txt(String(m), { x: 670, y }); txt(String(a), { x: 850, y }); txt(String(b), { x: 1030, y }); txt(String(screens), { x: 1210, y }); txt(Math.round(s.height) + ' px', { x: 1330, y, color: '#8E8E93' });
});
const yT = y0 + 46 + scen.length * 36 + 8;
const rule2 = figma.createRectangle(); sec.appendChild(rule2); rule2.resize(1400, 1); rule2.fills = ink('#C7C7CC'); rule2.x = 80; rule2.y = yT - 6;
txt('Разом', { style: 'Semibold', x: 130, y: yT });
txt(String(tot.m), { style: 'Semibold', x: 670, y: yT }); txt(String(tot.a), { style: 'Semibold', x: 850, y: yT });
txt(String(tot.b), { style: 'Semibold', x: 1030, y: yT }); txt(String(tot.s), { style: 'Semibold', x: 1210, y: yT });

// покриття: які блоки секцій A–E є хоча б в одному сценарії
const blocks = dd.page.children.filter(c => c.type === 'SECTION' && /^[A-E] · /.test(c.name)).flatMap(s => s.children.filter(c => c.type === 'FRAME'));
const names = new Set(); for (const s of scen) for (const f of s.findAll(x => x.name.startsWith('Focus badges'))) names.add(f.name);
txt(`Екранів у секціях A–E: ${blocks.length}. Кожен має анотацію порядку VoiceOver; у сценаріях зібрано ${tot.s} кроків (екрани можуть повторюватись у кількох сценаріях).`,
  { size: 14, color: '#8E8E93', x: 80, y: yT + 44, w: 1500 });
sec.resizeWithoutConstraints(1700, yT + 120);
return { scenarios: scen.length, screens: tot.s, main: tot.m, alt: tot.a, back: tot.b, blocks: blocks.length };
