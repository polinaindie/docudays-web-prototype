// shared builder for "Мої фільми" variants. o: {name, pause:null|'film'|'coll', alert:null|{...}, sections}
const M = {};
M.col = dd.collections[0];
M.f = dd.film('Береги світло');
M.memMb = 48 + 6 + 8;
M.collSub = 'Добірка · 5 фільмів · 1 год 10 хв · 14 МБ · завантажено 2 з 5';
M.collVO = 'Добірка, Короткий метр, блок 2, 5 фільмів, 1 година 10 хвилин, завантажено 2 з 5';
M.filmSub = 'Повний метр · 1 год 32 хв · 48 МБ · завантажено';
M.filmVO = 'Береги світло, повний метр, 1 година 32 хвилини, завантажено';
M.build = async (name, o = {}) => {
  const S = await dd.screen('A', { name, nav: { title: 'Мої фільми', style: 'Large' }, tab: 2 });
  const c = S.content; c.paddingLeft = c.paddingRight = 0; c.paddingTop = 0; c.itemSpacing = 8; c.paddingBottom = 8;
  const r = { S, c };
  if (o.pause) {
    const bw = dd.stack(c, { pad: [4, 16], name: 'Пауза', gap: 8 });
    if (o.pause === 'film') {
      r.ban = await dd.banner(bw, { kind: 'info', title: 'Сеанс на паузі', text: `${M.f.t}. Зупинилися на 47-й хвилині з ${M.f.min}.`, action: `Продовжити перегляд: ${M.f.t}` });
    } else {
      r.ban = await dd.banner(bw, { kind: 'info', title: 'Сеанс на паузі', text: `${M.col.t}. Недодивлено: «Сіль і хліб», зупинилися на 9-й хвилині з 15.`, action: `Продовжити перегляд: ${M.col.t}` });
      r.pick = await dd.button(bw, 'Вибрати фільм, з якого продовжити', 'secondary');
    }
  }
  r.h1 = A.head(c, 'Добірки');
  const l1 = dd.list(c, 'Добірки');
  r.r1 = await A.row(l1, { title: M.col.t, subtitle: M.collSub, name: 'Row · Добірка · ' + M.col.t });
  if (o.films !== false) {
    r.h2 = A.head(c, 'Фільми');
    const l2 = dd.list(c, 'Фільми');
    r.r2 = await A.row(l2, { title: M.f.t, subtitle: M.filmSub, name: 'Row · Фільм · ' + M.f.t });
  }
  if (o.mem !== false) { const mem = dd.stack(c, { pad: [4, 16], name: 'Memory' }); r.mem = dd.text(mem, `Займає ${M.memMb} МБ з 12 ГБ вільних`, 'Subheadline/Regular', 'label2'); }
  r.used = c.children.reduce((a, n) => a + n.height, 0) + c.itemSpacing * (c.children.length - 1);
  r.contentH = c.height;
  return r;
};

const r = await M.build('US-08 · Мої фільми · Підтвердження видалення звукопису');
const T = 'Видалити звукоопис?', D = 'Звільнить 48 МБ. Завантажити можна знову', B = 'Видалити звукоопис';
const al = await A.alert(r.S, { title: T, text: D, destructive: B });
await dd.annotate(r.S, {
  us: 'US-08', title: 'Мої фільми', state: 'Підтвердження видалення звукопису (alert, custom action «Видалити звукоопис» на картці «Береги світло»)',
  focus: [
    { node: al.td, name: 'Alert: заголовок і опис (один елемент)', trait: 'alert', vo: T + ' ' + D },
    { node: al.b1, name: 'Деструктивна дія', trait: 'button', vo: B },
    { node: al.b2, name: 'Скасувати — початковий фокус VoiceOver', trait: 'button', vo: 'Скасувати' },
  ],
  announce: ['При появі alert озвучується заголовок з описом; початковий фокус — «Скасувати»', 'Після видалення: «Звукоопис видалено. Звільнено 48 МБ». Фокус — на заголовку екрана «Мої фільми»'],
  signals: ['Без сигналу (тільки оголошення)'],
  actions: [],
  notes: ['Кнопки в стовпчик: зверху деструктивна дія з повним лейблом, знизу «Скасувати»', 'Екран під alert недоступний для VoiceOver', 'Для добірки той самий alert: «Видалити звукоописи добірки?», «Звільнить 14 МБ. Завантажити можна знову»'],
});
return r.S.block.id;
