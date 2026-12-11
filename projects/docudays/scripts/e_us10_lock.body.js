const S = await dd.screen('E', { name: 'US-10 · Екран блокування · Медіаконтроли' });
const c = S.content; c.itemSpacing = 24; c.paddingTop = 40;
const time = dd.text(c, '9:41', 'Large Title/Emphasized', 'label', { align: 'CENTER', name: 'Time' });
time.fontSize = 72; 
const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'spacer'; sp.fills = []; sp.layoutGrow = 1; sp.layoutSizingHorizontal = 'FILL';
const w = dd.stack(c, { gap: 14, pad: 16, name: 'Now Playing widget (системна медіасесія)', fill: 'bg2', radius: 20 });
const meta = dd.stack(w, { gap: 2, name: 'Meta' });
const t1 = dd.text(meta, 'Береги світло', 'Headline/Regular', 'label', { name: 'Title' });
const t2 = dd.text(meta, 'Звукоопис · Docudays', 'Subheadline/Regular', 'label2', { name: 'Artist' });
const ctr = dd.stack(w, { dir: 'H', gap: 0, name: 'Controls' });
ctr.primaryAxisAlignItems = 'CENTER';
const bw = figma.createFrame(); ctr.appendChild(bw); bw.name = 'Pause button'; bw.resize(64, 64); bw.fills = []; bw.layoutMode = 'HORIZONTAL';
bw.primaryAxisSizingMode = 'FIXED'; bw.counterAxisSizingMode = 'FIXED'; bw.primaryAxisAlignItems = 'CENTER'; bw.counterAxisAlignItems = 'CENTER';
const g = dd.icon(bw, dd.G.pause, 40, 'label');
const hint = dd.text(c, 'Керування без розблокування. Гучність — кнопками телефона', 'Subheadline/Regular', 'label2', { align: 'CENTER', name: 'Hint' });
hint.visible = false;
await dd.annotate(S, {
  us: 'US-10', title: 'Екран блокування', state: 'Звукоопис грає, телефон заблоковано (системний віджет «Зараз грає»)',
  focus: [
    { node: w, name: 'Віджет (Береги світло)', vo: 'Береги світло. Звукоопис · Docudays' },
    { node: bw, name: 'Керування', trait: 'button', vo: 'Пауза' },
  ],
  announce: ['Під час блокування оголошень немає — звукоопис продовжує грати (AC1)', 'Після «Пауза» з віджета: «На паузі»; кнопка стає «Продовжити» — завжди з повторною синхронізацією'],
  signals: ['Успіх: звук + вібрація (success) — коли «Продовжити» відновило синхронізацію'],
  actions: ['Керування лише «Пауза» / «Продовжити» (AC2)'],
  notes: [
    'Це системний віджет Now Playing (MPNowPlayingInfoCenter), стиль і контраст задає iOS; тут — імітація макета',
    'Без повзунка прогресу, без «наступний/попередній» і без перемотування, щоб не було фальшивої синхронізації. Для добірки доступні лише системні «Наступний/Попередній» (див. US-13, TBD)',
    'Екран блокування темний: Wallpaper — чорний, щоб не світити в залі (AC14, US-18 п.20)',
  ],
});
return S.block.id;
