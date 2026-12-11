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
const r = await M.build('US-12 · Мої фільми · Сеанс на паузі (добірка)', { pause: 'coll', films: false });
await dd.annotate(r.S, {
  us: 'US-12', title: 'Мої фільми', state: 'Сеанс добірки на паузі',
  focus: [
    { node: r.ban, name: 'Перший елемент: продовжити (один елемент)', trait: 'button', vo: 'Продовжити перегляд: Короткий метр, блок 2. Сеанс на паузі, недодивлено «Сіль і хліб», зупинилися на 9-й хвилині з 15' },
    { node: r.pick, name: 'Другорядна дія', trait: 'button', vo: 'Вибрати фільм, з якого продовжити' },
    { node: r.S.nav, name: 'Заголовок екрана', trait: 'heading', vo: 'Мої фільми. Заголовок' },
    { node: r.h1, name: 'Розділ', trait: 'heading', vo: 'Добірки. Заголовок' },
    { node: r.r1, name: 'Картка добірки', trait: 'button', vo: M.collVO + '. 1 з 1' },
  ],
  announce: ['При відкритті вкладки: «Сеанс на паузі. Продовжити перегляд: Короткий метр, блок 2», фокус на першому елементі'],
  actions: ['Банер «Продовжити перегляд»: «Завершити сеанс»', 'Картка добірки: «Почати синхронізацію», «Завантажити всі фільми добірки», «Видалити звукоописи добірки»'],
  notes: [
    '«Продовжити перегляд» одним дотиком запускає синхронізацію з недодивленого фільму; «Вибрати фільм, з якого продовжити» відкриває вибір (наступний блок)',
    'Другорядна кнопка стоїть поза банером, на чорному фоні (контраст ≥7:1)',
    'Відхилення: кнопка продовження — перший фокус, перед заголовком вкладки (AC US-08.7 / US-12.3)',
    'Показано лише розділ «Добірки», щоб усе вмістилося; нижче — розділ «Фільми» і пам\'ять',
    'TBD: максимальна тривалість сеансу на паузі; поведінка при закритті застосунку системою',
  ],
});
return { id: r.S.block.id, contentH: r.contentH, used: r.used };
