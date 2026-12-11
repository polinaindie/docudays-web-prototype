const st = { 'Бій': { k: 'downloaded' }, 'В очікуванні': { k: 'downloaded' } };
const rest = B.KM.films.filter(t => !st[t]).reduce((a, t) => a + dd.film(t).mb, 0), RB = `Завантажити решту, ${rest} МБ`;
const P = await B.profile('Профіль добірки · Завантажено 2 з 5', { st, header: (c) => B.summary(c, `${B.base()}. Завантажено 2 з 5`, null, 'primary', [[RB, 'secondary']]) });
await dd.annotate(P.S, {
  us: 'Профіль добірки', title: B.KM.t, state: 'Частково завантажено (phase .partial)',
  focus: B.pfocus(P, `${B.baseVoice()}. Завантажено 2 з 5`, RB, 3),
  actions: [...B.prowActions(P), '«Завантажити решту» → завантаження фільмів, яких бракує'],
  notes: ['«Увімкнути звукоопис» тут немає: добірку можна вмикати, лише коли завантажено всі фільми', 'Докачати решту — кнопка «Завантажити решту, N МБ» у профілі, дія «Завантажити всю добірку» на рядку (окремий фільм із добірки не вантажимо) або «Завантажити решту» в alert-і (рядок добірки в «Завантажених»)'],
});
return P.S.block.id;
