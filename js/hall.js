// Екрани залу: Синхронізація (D), Програвання і Перегляд завершено (E).
import { store, AUTO_NEXT, INT_TITLE, isReady } from './store.js';
import * as F from './format.js';
import { esc } from './format.js';
import { icon } from './icons.js';
import { ui } from './ui.js';
import * as C from './components.js';

const { btn } = C;
export const PLAYING_HINT = 'Звукоопис грає в навушнику.\nГучніше чи тихіше — бічними кнопками телефону.\nТелефон можна заблокувати — звукоопис гратиме далі.';
const spoken = (t) => t.replace(/[«»]/g, '').replace(/\n/g, ' ');

// ---------- D · Синхронізація ----------
export function syncStatusText(h = store.hall) {
  switch (h.syncStatus) {
    case 'listening': return 'Слухаю фільм.\nНе затуляйте низ телефона рукою';
    case 'syncError': return 'Не вдалося синхронізуватися';
    case 'tooNoisy': return 'Навколо шумно. Продовжую слухати';
    case 'noConnection': return "Немає зв'язку для синхронізації. Пробую ще раз";
    case 'noHeadphones': return store.headphones ? 'Навушник підключено. Натисніть «Синхронізувати знову»' : "Навушник від'єднано. Підключіть його і натисніть «Синхронізувати знову»";
    default: return 'Фільм знайдено. Вмикаю звукоопис';
  }
}
export const syncDetailText = (h = store.hall) => (h.syncStatus === 'syncError'
  ? 'Можливо, фільм ще не почався: запустіть синхронізацію, коли він почнеться. Також підніміть телефон вище, мікрофоном до екрана'
  : store.currentFilm(h).title);
export { spoken };
const SYNC_ICON = { listening: ['wave', 'blue'], tooNoisy: ['wave', 'blue'], found: ['tick', 'green'], syncError: ['warn', 'orange'], noConnection: ['warn', 'orange'], noHeadphones: ['headphones', 'orange'] };

export function sync() {
  const h = store.hall, s = h.syncStatus, [ic, col] = SYNC_ICON[s];
  const err = s === 'syncError' || s === 'noHeadphones';
  const text = syncStatusText(h);
  return `<div class="hall">
    <div class="hall-mid">
      <div class="badge ${col}" aria-hidden="true">${icon(ic, 56)}</div>
      ${s === 'found'
    ? `<h1 class="sr-only" tabindex="-1" data-focus="1">${esc(spoken(text))}</h1><div class="spinner-lg" aria-hidden="true"></div>`
    : `<h1 class="sync-status" tabindex="-1" data-focus="1">${esc(text)}</h1><p class="sync-detail">${esc(syncDetailText(h))}</p>`}
    </div>
    <div class="hall-bottom">
      ${err ? btn('Синхронізувати знову', { act: 'restartSync', k: 'restart' }) : ''}
      ${err ? btn('Завершити сеанс', { style: 'tinted', act: 'endSession', k: 'end' }) : btn('Зупинити синхронізацію', { style: 'tinted', act: 'stopSync', k: 'stop' })}
    </div></div>`;
}

// ---------- E · Програвання ----------
const CAUSE_HINT = { call: 'Звук вимкнено', siri: 'Звук вимкнено', alarm: 'Звук вимкнено', otherApp: 'Звук вимкнено' };
function hint(t) { return `<p class="hint">${esc(t)}</p>`; }

function missingAudio(film, coll) {
  const s = store.state(film.id);
  if (s.t === 'downloading' || s.t === 'updating') return C.status(`Завантажується звукоопис, ${F.percent(s.p)}`) + hint('Коли звукоопис завантажиться, він увімкнеться сам');
  if (s.t === 'failed') return C.banner({ title: 'Не вдалося завантажити', message: 'Перевірте інтернет і спробуйте ще раз', btnTitle: 'Спробувати ще раз', act: 'retry', arg: film.id, k: 'retry' });
  if (s.t === 'noSpace') return C.banner({ title: 'Немає місця', message: 'Видаліть переглянуті фільми в «Завантажених»' });
  return C.banner({ title: 'Звукоопису немає', message: 'Для цього фільму звукоопис не завантажено.',
    btnTitle: coll ? `Завантажити всю добірку, ${store.targetMB({ type: 'collection', id: coll.id })} МБ` : 'Завантажити звукоопис', act: coll ? 'downloadCollection' : 'download', arg: coll ? coll.id : film.id, k: 'dl-missing' });
}

export function mainLabel(h) {
  const noHp = !store.headphones;
  if (noHp && h.isPaused) return 'Продовжити: підключіть навушники';
  if (h.muteCauses.includes('headphones')) return 'Увімкнути звук: підключіть навушники';
  if (h.muteCauses.some((c) => c !== 'user')) return 'Увімкнути звук. Або він повернеться сам, коли закінчиться переривання';
  if (store.needsUnmute(h)) return 'Увімкнути звук';
  return h.isPaused ? 'Продовжити' : 'Пауза';
}

export function playback() {
  const h = store.hall, film = store.currentFilm(h);
  const coll = h.target.type === 'collection' ? store.collection(h.target.id) : null;
  const films = coll ? store.filmsOf(coll) : [], idx = h.filmIndex;
  const parts = store.positionParts(h.position, h), progressVoice = store.positionVoice(h.position, h);
  const pausedNoHp = !store.headphones && h.isPaused;
  const hpMute = h.muteCauses.includes('headphones');
  const nextFilm = films[idx + 1];
  const intMute = h.muteCauses.some((c) => c !== 'user' && c !== 'headphones');
  // «Увімкнути звук» доступне в усіх станах без звуку, крім відсутності навушників (без них увімкнути нічого)
  const disabled = pausedNoHp || hpMute;
  const needsUnmute = store.needsUnmute(h);
  const icn = needsUnmute ? (disabled ? 'muted' : 'volume') : (h.isPaused ? 'play' : 'pause');
  // підпис під головною кнопкою: що вона зробить (без підпису лише коли кнопка недоступна)
  const capText = disabled ? '' : needsUnmute ? 'Увімкнути звук' : (h.isPaused ? 'Продовжити' : 'Пауза');

  const noSound = intMute && store.headphones ? 'Зараз немає звуку' : 'Підключіть навушники';
  const noHp2 = !store.headphones || hpMute || intMute;
  const skip = (d) => {
    if (!coll) return '';
    const t = films[idx + d], word = d < 0 ? 'Попередній' : 'Наступний';
    const lab = t ? `${word} фільм: ${t.title}` : (d < 0 ? 'Це перший фільм добірки' : 'Це останній фільм добірки');
    const off = !t || noHp2;
    return `<button type="button" class="skip-btn ${d < 0 ? 'prev' : 'next'}${off ? ' is-disabled' : ''}" data-act="jump" data-arg="${idx + d}" data-k="skip${d}"${off ? ' aria-disabled="true"' : ''} aria-label="${esc(lab)}">${icon(d < 0 ? 'prev' : 'next', 30)}<span class="skip-cap" aria-hidden="true">${d < 0 ? 'Попередній' : 'Наступний'}</span></button>`;
  };
  let title;
  let collLine = '';
  if (coll) {
    const t = `Фільм ${idx + 1} з ${films.length} в добірці «${coll.title}»`;
    title = C.filmTitle(film.title);
    collLine = `<button type="button" class="coll-line" data-act="openList" data-k="coll-list" aria-haspopup="dialog" aria-label="${esc(t)}. Відкрити список фільмів добірки">${icon('list', 18)}<span>Фільм ${idx + 1} з ${films.length} · ${esc(coll.title)}</span>${icon('chevron', 12)}</button>`;
  } else title = C.filmTitle(film.title);

  let st = '';
  if (pausedNoHp) st = C.banner({ title: "Навушники від'єднано", message: 'Звукоопис на паузі. Підключіть навушники, щоб продовжити' });
  else if (h.muteCauses.length || h.unmuteFailed) {
    const cause = h.muteCauses.filter((c) => c !== 'user' && c !== 'headphones').pop();
    const CN = { call: ['Дзвінок', 'дзвінок'], siri: ['Siri', 'Siri'], alarm: ['Будильник', 'будильник'], otherApp: ['Інший застосунок', 'інший застосунок'] };
    st = cause && CN[cause]
      ? C.timeStatus(CN[cause][0], parts, { warn: true, ico: 'muted', emph: true, voice: `Програвання без звуку, ${CN[cause][1]}, ${progressVoice}` })
      : C.timeStatus('Без звуку', parts, { warn: true, ico: 'muted', emph: true, voice: `Програвання без звуку, ${progressVoice}` });
    if (hpMute) st += hint("Навушники від'єднано. Підключіть їх");
    else if (h.muteCauses.length) st += hint(CAUSE_HINT[h.muteCauses[h.muteCauses.length - 1]] || 'Звук вимкнено');
    else if (h.unmuteFailed) st += hint('Звук не повернувся. Увімкніть його');
  } else if (h.filmEnded && nextFilm) {
    st = C.status(`Фільм ${idx + 1} завершено. Далі — «${nextFilm.title}»`)
      + hint(h.nextCountdown == null ? 'Щоб перейти, натисніть «Наступний фільм»' : 'Наступний фільм почнеться сам. Щоб перейти зараз, натисніть «Наступний фільм»');
  } else if (h.isPaused) {
    st = C.timeStatus('На паузі', parts, { warn: true, ico: 'pause', emph: true, voice: `На паузі, ${progressVoice}`, describedby: 'pause-hint' })
      + `<span id="pause-hint" class="sr-only">«Продовжити» — з того місця, де зупинили. Фільм у залі пішов далі — «Синхронізувати знову»</span>`;
  } else if (!store.currentFilmReady(h)) {
    st = missingAudio(film, coll);
  } else {
    st = C.timeStatus('Програвання', parts, { emph: true, voice: `Програвання, ${progressVoice}`, describedby: coll ? null : 'play-hint' })
      + (coll ? '' : `<span id="play-hint" class="sr-only">${esc(PLAYING_HINT.replace(/\n/g, ' '))}</span>`);
  }

  let below = '';
  st = st.replace(/<p class="hint">[\s\S]*?<\/p>/, (m) => { below = m; return ''; });

  const next = h.filmEnded && nextFilm
    ? `<button type="button" class="dd-btn tinted" data-act="jump" data-arg="${idx + 1}" data-k="next" aria-label="${esc('Наступний фільм: ' + nextFilm.title)}"><span>${esc('Наступний фільм: ' + nextFilm.title + (h.nextCountdown != null ? ` · ${h.nextCountdown} с` : ''))}</span></button>` : '';

  // колір фону за станом: зелений — іде звукоопис, оранжевий — пауза чи немає звуку, без кольору — решта
  const tone = h.filmEnded || !store.currentFilmReady(h) ? '' : (pausedNoHp || h.muteCauses.length || h.unmuteFailed || h.isPaused ? 'tone-warn' : 'tone-ok');
  return `<div class="hall playing ${tone}">
    <div class="hall-top">${title}<div class="status-block">${st}</div>${collLine}</div>
    <div class="main-wrap">${skip(-1)}<div class="main-col"><button type="button" class="main-btn${disabled ? ' is-disabled' : ''}" data-act="mainAction" data-k="main"${disabled ? ' aria-disabled="true"' : ''} aria-label="${esc(disabled ? mainLabel(h) : mainLabel(h))}">${icon(icn, 48)}</button>${capText ? `<span class="main-cap" aria-hidden="true">${capText}</span>` : ''}</div>${skip(1)}</div>
    <div class="hall-below${capText ? ' has-cap' : ''}">${below}</div>
    <div class="hall-bottom">
      ${next}
      ${btn('Синхронізувати знову', { style: 'resync', disabled: noHp2, hint: noSound, act: 'resync', k: 'resync', ico: 'sync' })}
      ${btn('Завершити сеанс', { style: 'secondary', act: 'confirmEnd', k: 'end' })}
    </div></div>`;
}

// ---------- E · Перегляд завершено ----------
export function finished() {
  const h = store.hall, title = store.targetTitle(h.target), early = h.endedEarly;
  const ready = h.target.type === 'film' ? (isReady(store.state(h.target.id)) ? [store.film(h.target.id)] : []) : store.filmsOf(store.collection(h.target.id)).filter((f) => isReady(store.state(f.id)));
  const mb = ready.reduce((a, f) => a + f.mb, 0), canDelete = !ui.deleted && mb > 0 && !early;
  const text = early ? `${title}. Щоб продовжити, відкрийте сторінку й увімкніть звукоопис знову`
    : ui.deleted ? `Звукоопис видалено. Звільнено ${ui.freedMB} МБ` : `${title}. Звукоопис залишився на телефоні`;
  return `<div class="hall fin">
    <div class="hall-top"><div class="stack"><h1 class="h-title" tabindex="-1" data-focus="1">${early ? 'Сеанс завершено' : 'Перегляд завершено'}</h1><p class="status" data-k="fin-status" tabindex="-1">${esc(text)}</p></div></div>
    <div class="hall-bottom">
      ${btn('До завантажених фільмів', { style: 'primary', act: 'finToDownloads', k: 'fin-dl' })}
      ${early ? btn(h.target.type === 'collection' ? 'Повернутися на сторінку добірки' : 'Повернутися на сторінку фільму', { style: 'secondary', act: 'finToFilm', k: 'fin-again' }) : ''}
      ${canDelete ? btn(`Видалити звукоопис, звільнить ${mb} МБ`, { style: 'destructive', act: 'finDelete', k: 'fin-del' }) : ''}
      ${!early ? btn('Залишити відгук (анонімно)', { style: 'secondary', outline: true, act: 'feedback', k: 'fin-fb' }) : ''}
    </div></div>`;
}

// ---------- E · Список фільмів добірки (sheet) ----------
export function filmList() {
  const h = store.hall, c = store.collection(h.target.id), films = store.filmsOf(c), cur = h.filmIndex;
  const rows = films.map((f, i) => {
    const isCur = i === cur, sv = store.statusVoice(f.id);
    return `<button type="button" class="opt two" data-act="pickFilm" data-arg="${i}" data-k="pick-${i}" aria-label="${esc(`${i + 1}. ${f.title}, ${F.voice(f.minutes)}, ${sv}${isCur ? ', зараз звучить' : ''}`)}">
      <span class="o-t">${esc(`${i + 1}. ${f.title}`)}</span><span class="o-s">${esc(`${F.short(f.minutes)} · ${sv}${isCur ? ' · Зараз звучить' : ''}`)}</span></button>`;
  }).join('');
  return `<div class="sheet-body"><div class="content stack">${C.heading('Фільми добірки')}${C.status(c.title)}${rows}
        ${btn('Закрити список', { style: 'secondary', act: 'closeList', k: 'close-list' })}</div></div>`;
}
export { AUTO_NEXT, INT_TITLE };
