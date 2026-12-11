const S = await dd.screen('B', { name: 'US-02 · Каталог · Завантаження списку', nav: { title: 'Фільми', style: 'Large' }, tab: 1 });
const c = S.content;
c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
const sp = await dd.inst(c, dd.C.spinner, { Size: 'Regular' }, { Label: true, 'Status Text': 'Завантажую список фільмів' });
sp.layoutSizingHorizontal = 'HUG'; sp.name = 'Spinner · Завантажую список фільмів';
for (const t of sp.findAll(n => n.type === 'TEXT')) { try { t.textTruncation = 'DISABLED'; t.textAutoResize = 'WIDTH_AND_HEIGHT'; t.textAlignHorizontal = 'CENTER'; } catch (e) {} }
await dd.annotate(S, {
  us: 'US-02', title: 'Каталог (таб «Фільми»)', state: 'Завантаження списку',
  focus: [
    { node: S.nav, name: 'Заголовок навбару', trait: 'heading', vo: 'Фільми. Заголовок' },
    { node: sp, name: 'Індикатор завантаження', vo: 'Завантажую список фільмів' },
  ],
  announce: ['При відкритті табу: «Фільми. Заголовок», далі «Завантажую список фільмів»', 'Коли список готовий: «Список фільмів завантажено» — фокус лишається на заголовку, не стрибає'],
  signals: ['Пульс очікування не потрібен: стан короткий; якщо завантаження триває довго — без таймаутів, текст лишається'],
  notes: ['Нативний spinner iOS (без власної анімації); пошук і списки з\'являються лише після завантаження', 'Без тостів і таймаутів', 'TBD: максимальний час очікування до повідомлення про проблему'],
});
return S.block.id;
