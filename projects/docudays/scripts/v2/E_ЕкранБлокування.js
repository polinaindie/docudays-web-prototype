const F = '2000 метрів до Андріївки', P = 34 * 60 + 12, D = dd.film(F).min * 60;
const S = await dd.screen('E', { name: 'Екран блокування · Зараз грає' });
const c = S.content; c.itemSpacing = 24; c.paddingTop = 40;
const time = dd.text(c, '9:41', 'Large Title/Emphasized', 'label', { align: 'CENTER', name: 'Time' }); time.fontSize = 72;
const sp = figma.createFrame(); c.appendChild(sp); sp.name = 'spacer'; sp.fills = []; sp.layoutGrow = 1; sp.layoutSizingHorizontal = 'FILL';
const w = dd.stack(c, { gap: 14, pad: 16, name: 'Now Playing (системний віджет)', fill: 'bg2', radius: 20 });
const meta = dd.stack(w, { gap: 2, name: 'Meta' });
dd.text(meta, F, 'Headline/Regular', 'label', { name: 'Title' });
dd.text(meta, 'Звукоопис · Docudays', 'Subheadline/Regular', 'label2', { name: 'Artist' });
const bar = dd.stack(w, { gap: 4, name: 'Progress (не можна перемотати)' });
const track = figma.createFrame(); bar.appendChild(track); track.resize(311, 4); track.layoutSizingHorizontal = 'FILL'; track.cornerRadius = 2; track.fills = h.solid('#48484A');
const fillr = figma.createRectangle(); track.appendChild(fillr); fillr.resize(Math.round(311 * P / D), 4); fillr.cornerRadius = 2; dd.fillVar(fillr, 'label2');
const tm = dd.stack(bar, { dir: 'H', gap: 0, name: 'Times' }); tm.primaryAxisAlignItems = 'SPACE_BETWEEN';
const t1 = dd.text(tm, E.clock(P), 'Caption1/Regular', 'label2', { wrap: false }); t1.layoutSizingHorizontal = 'HUG';
const t2 = dd.text(tm, '-' + E.clock(D - P), 'Caption1/Regular', 'label2', { wrap: false }); t2.layoutSizingHorizontal = 'HUG';
const ctr = dd.stack(w, { dir: 'H', gap: 0, name: 'Controls' }); ctr.primaryAxisAlignItems = 'CENTER';
const bw = figma.createFrame(); ctr.appendChild(bw); bw.name = 'Pause button'; bw.resize(64, 64); bw.fills = []; bw.layoutMode = 'HORIZONTAL';
bw.primaryAxisSizingMode = 'FIXED'; bw.counterAxisSizingMode = 'FIXED'; bw.primaryAxisAlignItems = 'CENTER'; bw.counterAxisAlignItems = 'CENTER';
dd.icon(bw, dd.G.pause, 40, 'label');
// малий значок «Синхронізувати знову» (arrow.clockwise, U+100148) праворуч від паузи — те саме, що Magic Tap у залі
const sb = figma.createFrame(); ctr.appendChild(sb); sb.layoutPositioning = 'ABSOLUTE'; sb.name = 'Sync button (Синхронізувати знову)';
sb.resize(44, 44); sb.fills = []; sb.layoutMode = 'HORIZONTAL'; sb.primaryAxisSizingMode = 'FIXED'; sb.counterAxisSizingMode = 'FIXED';
sb.primaryAxisAlignItems = 'CENTER'; sb.counterAxisAlignItems = 'CENTER'; sb.x = 311 - 44; sb.y = 10;
dd.icon(sb, String.fromCodePoint(0x100148), 22, 'label');
await dd.annotate(S, {
  us: 'Екран блокування', title: 'Зараз грає', state: 'Звукоопис грає, телефон заблоковано: системний віджет Now Playing',
  focus: [
    { node: meta, name: 'Віджет', vo: `${F}, Звукоопис · Docudays` },
    { node: bar, name: 'Прогрес (лише читання)', vo: `${E.clock(P)} з ${E.clock(D)}` },
    { node: bw, name: 'Керування', trait: 'button', vo: 'Пауза' },
    { node: sb, name: 'Керування (малий значок)', trait: 'button', vo: 'Синхронізувати знову' },
  ],
  announce: ['«Пауза» звідси → «На паузі»; кнопка стає «Відтворити» → звукоопис грає далі з того місця, де зупинили'],
  signals: ['Після «Продовжити», коли місце знайдено: Успіх'],
  actions: ['Лише пауза / продовжити (і кнопка на навушнику — toggle)'],
  notes: ['Next / previous, перемотування, зміна позиції — вимкнено, щоб не було фальшивої синхронізації', 'Назва — поточний фільм (у добірці змінюється з фільмом)', 'Вигляд віджета задає iOS; тут — імітація', 'Без навушників «Продовжити» нічого не робить', 'TBD (Тарас): кнопка «Синхронізувати знову» (малий значок) = те саме, що Magic Tap у залі. Системний віджет iOS власних кнопок не дає — перевірити з девами (команда віджета, напр. закладка)'],
});
return S.block.id;
