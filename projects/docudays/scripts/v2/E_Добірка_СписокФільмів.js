// sheet E_FilmList (DDScreen): heading, status, film rows (buttons), «Закрити список»
const cur = 1, none = 2; // В очікуванні звучить; Паром Пливе не завантажено
const S = await dd.screen('E', { name: 'Перегляд добірки · Список фільмів' });
const c = S.content; c.paddingTop = 16;
const hd = dd.text(c, 'Фільми добірки', 'Title1/Emphasized', 'label', { name: 'Heading' });
const st = dd.text(c, E.coll.t, 'Body/Regular', 'label2', { name: 'Status' });
const rows = [];
E.cf.forEach((t, i) => {
  const f = dd.film(t); const ready = i !== none; const isCur = i === cur;
  const r = dd.stack(c, { gap: 2, name: `Row · ${i + 1}. ${t}` }); r.minHeight = 44;
  dd.text(r, `${i + 1}. ${t}`, 'Body/Regular', 'label');
  dd.text(r, `${dd.fmtMin(f.min)} · ${ready ? 'завантажено' : 'не завантажено'}${isCur ? ' · Зараз звучить' : ''}`, 'Subheadline/Regular', 'label2');
  rows.push({ node: r, name: `Рядок ${i + 1}`, trait: 'button', vo: `${i + 1}. ${t}, ${E.voiceMin(f.min)}, ${ready ? 'завантажено' : 'не завантажено'}${isCur ? ', зараз звучить' : ''}` });
});
const dlT = `Завантажити решту добірки, 26 МБ`;
const dl = await E.btn(c, dlT, 'tinted');
const cl = await E.btn(c, 'Закрити список', 'secondary');
await dd.annotate(S, {
  us: 'Перегляд добірки', title: 'Список фільмів', state: 'Sheet після дотику на заголовку «Фільм «…» N з M в добірці»',
  focus: [
    { node: hd, name: 'Заголовок', trait: 'heading', vo: 'Фільми добірки' },
    { node: st, name: 'Назва добірки', vo: E.coll.t },
    ...rows,
    { node: dl, name: 'Завантажити решту (лише якщо є не завантажені)', trait: 'button', vo: dlT },
    { node: cl, name: 'Закрити', trait: 'button', vo: 'Закрити список' },
  ],
  announce: ['При відкритті: «Фільми добірки»'],
  signals: ['Немає'],
  actions: [],
  notes: ['Дотик на рядку → sheet закривається, перехід на цей фільм → знову екран Синхронізації («Успіх» лише коли фільм справді почуто)', 'Незавантажений фільм теж можна вибрати — тоді «Звукоопису немає» із кнопкою «Завантажити всю добірку»', 'Статус рядка: завантажено / не завантажено / завантажується, N% / … (як у каталозі)'],
});
const used = c.children.reduce((s, n) => s + n.height, 0) + c.itemSpacing * (c.children.length - 1) + c.paddingTop + c.paddingBottom;
return { block: S.block.id, overflow: used - c.height };
