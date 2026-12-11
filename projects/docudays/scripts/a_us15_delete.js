
const SH = (parent, t) => { const w = dd.stack(parent, { pad: [0, 4], name: 'Section header' }); return dd.text(w, t, 'Headline/Regular', 'label', { name: 'Heading' }); };
const buildSettings = async (name) => {
  const S = await dd.screen('A', { name, nav: { title: 'Налаштування', style: 'Large' }, tab: 3 });
  const c = S.content; c.paddingTop = 0; c.itemSpacing = 8; c.paddingBottom = 8;
  const r = { S, c };
  r.g1 = await A.group(c, [{ title: 'Мова інтерфейсу', details: 'Українська' }, { title: 'Як це працює' }]);
  r.hM = SH(c, "Пам'ять");
  r.g2 = await A.group(c, [{ title: 'Займає 62 МБ з 12 ГБ вільних', chevron: false }]);
  r.del = await dd.button(c, 'Видалити всі завантаження', 'destructive');
  r.hI = SH(c, 'Про Docudays');
  r.g3 = await A.group(c, [{ title: "Зворотний зв'язок" }, { title: 'Про застосунок' }, { title: 'Заява про доступність' }]);
  r.used = c.children.reduce((a, n) => a + n.height, 0) + c.itemSpacing * (c.children.length - 1);
  r.contentH = c.height;
  return r;
};

const r = await buildSettings('US-15 · Налаштування · Видалити всі (підтвердження)');
const T = 'Видалити всі завантаження?', D = 'Звільнить 62 МБ. Завантажити можна знову', B = 'Видалити всі завантаження';
const al = await A.alert(r.S, { title: T, text: D, destructive: B });
await dd.annotate(r.S, {
  us: 'US-15', title: 'Налаштування', state: 'Підтвердження «Видалити всі завантаження» (alert, TBD)',
  focus: [
    { node: al.td, name: 'Alert: заголовок і опис (один елемент)', trait: 'alert', vo: T + ' ' + D },
    { node: al.b1, name: 'Деструктивна дія', trait: 'button', vo: B },
    { node: al.b2, name: 'Скасувати — початковий фокус VoiceOver', trait: 'button', vo: 'Скасувати' },
  ],
  announce: ['При появі: заголовок з описом, початковий фокус — «Скасувати»', 'Після видалення: «Усі завантаження видалено. Звільнено 62 МБ», фокус повертається на заголовок екрана'],
  signals: ['Без сигналу (тільки оголошення)'],
  notes: [
    'TBD: чи потрібне підтвердження взагалі (AC US-15.8). Малюємо як пропозицію лида: дія незворотна, а завантаження удома довге',
    'Кнопки в стовпчик: деструктивна зверху, «Скасувати» знизу. Екран під alert недоступний для VoiceOver',
  ],
});
return r.S.block.id;
