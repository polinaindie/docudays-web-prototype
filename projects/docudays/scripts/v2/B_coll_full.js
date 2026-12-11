const st = Object.fromEntries(B.KM.films.map(t => [t, { k: 'downloaded' }]));
const P = await B.profile('Профіль добірки · Завантажено повністю', { st, header: (c) => B.summary(c, `${B.base()}. Завантажено 5 з 5`, 'Увімкнути звукоопис') });
await dd.annotate(P.S, {
  us: 'Профіль добірки', title: B.KM.t, state: 'Завантажено повністю (phase .full)',
  focus: B.pfocus(P, `${B.baseVoice()}. Завантажено 5 з 5`, 'Увімкнути звукоопис', 2),
  announce: ['Щойно завершилось: «Добірку завантажено. 5 з 5»'],
  actions: [...B.prowActions(P), '«Увімкнути звукоопис» → одразу синхронізація (або картка «Підготовка до сеансу» / alert навушників / запит мікрофона — секція D)'],
});
return P.S.block.id;
