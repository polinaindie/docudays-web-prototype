const free = 20;
const st = { 'Бій': { k: 'downloaded' }, 'В очікуванні': { k: 'downloaded' } }; for (const t of B.KM.films.slice(2)) st[t] = { k: 'noSpace' };
const need = B.KM.films.slice(2).reduce((a, t) => a + dd.film(t).mb, 0); const miss = need - free;
const P = await B.profile("Профіль добірки · Немає місця", { st, header: async (c) => ({ ...(await B.banner(c, { kind: 'problem', title: `Немає місця`, message: 'Видаліть переглянуті фільми', summary: `${B.base()}. Не завантажено`, button: 'Відкрити завантажені' })), isBanner: true }) });
await dd.annotate(P.S, {
  us: 'Профіль добірки', title: B.KM.t, state: `Немає місця: потрібно ${need} МБ, вільно ${free} МБ`,
  focus: B.pfocus(P, `Немає місця. Видаліть переглянуті фільми. ${B.baseVoice()}`, 'Відкрити завантажені', 3),
  announce: [`«Немає місця. Видаліть переглянуті фільми» — при зміні стану і при вході`],
  signals: ['Проблема (problem) — одразу після «Завантажити всі…» (ядро)'],
  actions: [...B.prowActions(P), '«Відкрити завантажені» → таб «Завантажені» (там видалення)'],
  notes: ['Перевірка місця — до старту: жоден фільм не почав качатися, усі незавантажені → «немає місця»', 'Мок: вільно 20 МБ (Тест-панель)'],
});
return P.S.block.id;
