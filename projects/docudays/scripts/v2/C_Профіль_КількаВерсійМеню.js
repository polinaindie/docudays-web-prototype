const R = await C.build('Профіль фільму · Кілька версій · меню', { film: "Закарбовано в пам'яті", state: 'downloaded', prepSeen: true, scrollTo: 'versions' });
const f = R.f;
// системне Menu (контекстне меню) під посиланням
const scr = R.S.screen, cb = R.S.content.absoluteTransform, sb = scr.absoluteTransform;
const dim = figma.createFrame(); scr.appendChild(dim); dim.layoutPositioning = 'ABSOLUTE'; dim.name = 'Menu dim'; dim.resize(375, 667); dim.x = 0; dim.y = 0;
dim.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.35 }];
const menu = figma.createFrame(); scr.appendChild(menu); menu.layoutPositioning = 'ABSOLUTE'; menu.name = 'Menu · версії';
menu.layoutMode = 'VERTICAL'; menu.resize(250, 10); menu.primaryAxisSizingMode = 'AUTO'; menu.counterAxisSizingMode = 'FIXED';
menu.cornerRadius = 13; menu.fills = [{ type: 'SOLID', color: h.hex('#2C2C2E') }]; menu.clipsContent = true;
const items = [];
f.versions.forEach((v, i) => {
  if (i) { const s = dd.sep(menu); }
  const it = dd.stack(menu, { dir: 'H', gap: 8, pad: [11, 16], name: 'Menu item · ' + v }); it.minHeight = 44;
  dd.text(it, v, 'Body/Regular', 'label'); items.push(it);
});
const ver = R.ver.absoluteTransform;
menu.x = 16; menu.y = (ver[1][2] - sb[1][2]) + R.ver.height + 4;
if (menu.y + menu.height > 667 - 90) menu.y = (ver[1][2] - sb[1][2]) - menu.height - 4;
await dd.annotate(R.S, {
  us: 'Профіль фільму', title: f.t, state: 'Меню «Змінити версію для синхронізації» відкрите',
  focus: items.map((n, i) => ({ node: n, name: 'Пункт меню', trait: 'button', vo: f.versions[i] })),
  announce: ['Після вибору: «Версія для синхронізації: <версія>»; меню закривається, у фактах оновлюється рядок «Версія для синхронізації»'],
  signals: [],
  actions: ['Escape (два пальці «Z») — закрити меню без змін'],
  notes: ['Пункти — звичайні Button без позначки поточної: поточну версію VoiceOver читає як value посилання', 'TBD (US-04): кілька версій фільму'],
});
C.finish(R.S);
return [R.S.block.id, menu.y];
