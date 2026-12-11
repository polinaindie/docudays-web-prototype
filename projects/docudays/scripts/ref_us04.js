const f = dd.film('Береги світло');
const S = await dd.screen('C', { name: 'US-04 · Профіль фільму · Не завантажено', nav: { title: '', style: 'Default', back: 'Фільми' }, tab: 1 });
const c = S.content;
const h1 = dd.title(c, f.t);
const status = dd.text(c, 'Звукоопис не завантажено · ' + f.mb + ' МБ', 'Body/Regular', 'label2');
const btn = await dd.button(c, 'Завантажити звукоопис, ' + f.mb + ' МБ', 'primary');
const desc = dd.body(c, 'Фільм про родину, що лишається в прифронтовому місті, щоб берегти світло для сусідів. Історія про генератори, ліхтарики і людей, які не хочуть виїжджати.');
const facts = dd.stack(c, { gap: 4, name: 'Facts' });
const lines = [['Режисер', f.dir], ['Країна', f.country], ['Рік', f.year], ['Тривалість', dd.fmtMin(f.min)], ['Мова оригіналу', f.lang], ['Мовна версія', f.ver], ['', f.ad]];
for (const [k, v] of lines) dd.text(facts, k ? k + ': ' + v : v, 'Subheadline/Regular', k ? 'label' : 'label2');
await dd.annotate(S, {
  us: 'US-04', title: 'Профіль фільму', state: 'Не завантажено',
  focus: [
    { node: h1, name: 'Назва', trait: 'heading', vo: f.t + '. Заголовок' },
    { node: status, name: 'Статус', vo: 'Звукоопис не завантажено, 48 МБ' },
    { node: btn, name: 'Головна кнопка', trait: 'button', vo: 'Завантажити звукоопис, 48 МБ' },
    { node: desc, name: 'Короткий опис', vo: 'Фільм про родину…' },
    { node: facts, name: 'Факти (один елемент)', vo: 'Режисер Олена Мирошник. Країна Україна. Рік 2025. Тривалість 1 година 32 хвилини…' },
  ],
  notes: ['Постер прихований від VoiceOver (декоративний)', 'Головна кнопка завжди на 3-му місці фокусу; змінюється лише її назва'],
});
return S.block.id;
