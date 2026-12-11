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
  if (o.mem !== false && !o.pause) { const mem = dd.stack(c, { pad: [4, 16], name: 'Memory' }); r.mem = dd.text(mem, `Займає ${M.memMb} МБ з 12 ГБ вільних`, 'Subheadline/Regular', 'label2'); }
  r.used = c.children.reduce((a, n) => a + n.height, 0) + c.itemSpacing * (c.children.length - 1);
  r.contentH = c.height;
  return r;
};
const r = await M.build('US-12 · Мої фільми · Сеанс на паузі (фільм)', { pause: 'film' });
await dd.annotate(r.S, {
  us: 'US-12', title: 'Мої фільми', state: 'Сеанс фільму на паузі',
  focus: [
    { node: r.ban, name: 'Перший елемент: продовжити (один елемент)', trait: 'button', vo: 'Продовжити перегляд: Береги світло. Сеанс на паузі, зупинилися на 47-й хвилині з 92' },
    { node: r.S.nav, name: 'Заголовок екрана', trait: 'heading', vo: 'Мої фільми. Заголовок' },
    { node: r.h1, name: 'Розділ', trait: 'heading', vo: 'Добірки. Заголовок' },
    { node: r.r1, name: 'Картка добірки', trait: 'button', vo: M.collVO + '. 1 з 1' },
    { node: r.h2, name: 'Розділ', trait: 'heading', vo: 'Фільми. Заголовок' },
    { node: r.r2, name: 'Картка фільму', trait: 'button', vo: M.filmVO + '. 1 з 1' },
  ],
  announce: ['При відкритті вкладки на паузі: «Сеанс на паузі. Продовжити перегляд: Береги світло», фокус на першому елементі'],
  actions: ['Банер «Продовжити перегляд»: «Завершити сеанс» (відкриває підтвердження)', 'Картка фільму: «Почати синхронізацію», «Видалити звукоопис»', 'Картка добірки: «Почати синхронізацію», «Завантажити всі фільми добірки», «Видалити звукоописи добірки»'],
  notes: [
    'Один дотик «Продовжити перегляд» запускає синхронізацію з місця зупинки (можливий старт з будь-якого таймкоду, у т.ч. на 5 хв раніше); якщо мікрофон не дозволено — через Готовність',
    'Банер — один фокусний елемент: його заголовок і текст входять у значення кнопки. Відхилення від правила «перший фокус — заголовок»: AC US-08.7 / US-12.3 вимагають кнопку першою, заголовок вкладки — другий',
    'Сеанс не скидається при «Назад» чи виході з екрана; живе, доки користувач його не завершить',
    'Повітряну тривогу в застосунку не сповіщаємо (поза MVP)',
    'TBD: максимальна тривалість сеансу на паузі; поведінка, якщо систему закрила застосунок під час паузи',
  ],
});
return { id: r.S.block.id, contentH: r.contentH, used: r.used };
