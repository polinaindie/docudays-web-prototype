// Точка входу: роутинг (hash), рендер, події, доступність. Аналог RootView + HallView.
import { store, st, isReady, SYNC_SCENARIOS, DEMO_ID } from './store.js';
import * as F from './format.js';
import { esc } from './format.js';
import { icon } from './icons.js';
import { patch } from './morph.js';
import { audioPrefs, unlockAudio, stopSpeech, speak } from './audio.js';
import { ui, nav, filmHash, collectionHash, confirmDeleteFilm, filmRowActions, collectionRowActions, collectionFilmRowActions } from './ui.js';
import * as V from './views.js';
import * as H from './hall.js';
import { testPanel } from './testpanel.js';
import { vo, setVO } from './voiceover.js';
import { btn } from './components.js';

const $ = (s, r = document) => r.querySelector(s);
const phone = $('#phone-inner');
const modalEl = $('#modal');
const toastEl = $('#toast');
const liveEl = $('#live');
const byKey = (k) => [...document.querySelectorAll('[data-k]')].find((e) => e.dataset.k === k) || null;
const focusResult = () => setTimeout(() => [...document.querySelectorAll('[data-modal] [data-focus]')].pop()?.focus(), 850);

// ---------- оголошення (аналог announce()) ----------
let toastTimer = 0;
store.announcer = (text) => {
  liveEl.textContent = '';
  // Голос браузера вже читає повідомлення; живу область лишаємо лише коли озвучення вимкнено (для справжнього скрінрідера).
  if (!audioPrefs.speak) setTimeout(() => { liveEl.textContent = text; }, 60);
  if (audioPrefs.toasts) {
    toastEl.textContent = text; toastEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.hidden = true; }, 4500);
  }
};
const announce = (t) => store.announce(t);
// Снекбар: видиме підтвердження внизу екрана (озвучує announce окремо)
const snackEl = $('#snack'); let snackTimer = 0;
const showSnack = (text) => { snackEl.innerHTML = `${icon('check', 22)}<span></span>`; snackEl.lastChild.textContent = text; snackEl.hidden = false; clearTimeout(snackTimer); snackTimer = setTimeout(() => { snackEl.hidden = true; }, 3500); };
store.snacker = showSnack;

// ---------- маршрути ----------
const TAB_ROOT = { catalog: '#/catalog', downloaded: '#/downloaded', settings: '#/settings' };
function parse(hash) {
  const [path, qs] = (hash || '').replace(/^#\/?/, '').split('?');
  const seg = path.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  const q = new URLSearchParams(qs || '');
  const [a, b] = seg;
  switch (a) {
    case 'welcome': return { name: 'welcome' };
    case 'how': return { name: 'how' };
    case 'mic': return { name: 'mic' };
    case 'catalog': return { name: 'catalog' };
    case 'downloaded': return { name: 'downloaded' };
    case 'settings': return b === 'language' ? { name: 'language' } : b === 'how' ? { name: 'settingsHow' } : { name: 'settings' };
    case 'film': return { name: 'film', id: b, cid: q.get('c') };
    case 'collection': return { name: 'collection', id: b };
    case 'hall': return { name: 'hall', phase: b || 'play' };
    case 'test': return { name: 'test' };
    default: return null;
  }
}
const defaultHash = () => (!store.onboarded ? '#/welcome' : store.downloadedOrder.length ? '#/downloaded' : '#/catalog');
const HALL_HASH = { sync: '#/hall/sync', playing: '#/hall/play', finished: '#/hall/end' };
const depth = () => (history.state && history.state.n) || 0;

nav.go = (hash) => { history.pushState({ n: depth() + 1 }, '', hash); route(); };
nav.replace = (hash) => { history.replaceState({ n: depth() }, '', hash); route(); };
nav.back = () => {
  const r = ui.route;
  if (depth() > 0) history.back();
  else nav.replace(r.name === 'how' || r.name === 'mic' ? '#/welcome' : r.name === 'language' || r.name === 'settingsHow' ? TAB_ROOT.settings : TAB_ROOT[store.tab] || '#/catalog');
};

let needFocus = true, lastRouteKey = '';
function route() {
  const hash = location.hash;
  let r = parse(hash);
  if (!r) { nav.replace(defaultHash()); return; }
  if (r.name === 'hall' && !store.hall) { demoHall(r.phase); r = parse(location.hash) || r; }
  ui.route = r;
  if (r.name === 'test') { store.showTestPanel = true; history.replaceState({ n: depth() }, '', defaultHash()); route(); return; }
  if (r.name === 'catalog' || r.name === 'downloaded' || r.name === 'settings') store.tab = r.name;
  const key = JSON.stringify(r);
  if (key !== lastRouteKey) {
    lastRouteKey = key;
    ui.player = null; needFocus = true;
    $('#screen')?.scrollTo?.(0, 0);
    onEnter(r);
  }
  document.title = 'Docudays · ' + ({ catalog: 'Фільми', downloaded: 'Завантажені', settings: 'Налаштування', welcome: 'Привітання', how: 'Що таке звукоопис', mic: 'Мікрофон', film: store.films.find((f) => f.id === r.id)?.title, collection: r.id, hall: 'Зал' }[r.name] || 'Звукоопис');
  render();
}
function onEnter(r) {
  store.viewFilm = null;
  if (r.name === 'catalog' && ui.catalog.phase !== 'loaded') loadCatalog();
  if (r.name === 'film') {
    ui.netError = false; ui.versionIndex = 0; store.viewFilm = r.id;
    const s = store.state(r.id); store.lastBucket = Math.floor((s.p ?? 0) * 4);
    const m = { failed: 'Не вдалося завантажити. Перевірте інтернет і спробуйте ще раз', noSpace: 'Немає місця. Видаліть переглянуті фільми', updateAvailable: 'Є нова версія звукопису. Оновіть до показу', unavailable: 'Фільм більше недоступний' }[s.t];
    if (m) announce(m);
  }
  if (r.name === 'collection') {
    const c = store.collection(r.id), ph = V.collectionPhase(c);
    const m = { updated: 'Добірку оновлено: додано 1 фільм', failed: 'Не вдалося завантажити. Перевірте інтернет і спробуйте ще раз', noSpace: 'Немає місця. Видаліть переглянуті фільми' }[ph];
    if (m) announce(m);
  }
  if (r.name === 'downloaded') {
    const films = store.downloadedFilms, cols = store.downloadedCollections;
    if (!films.length && !cols.length) announce('Тут будуть завантажені фільми. Перейти до фільмів');
    if (store.focusDownloadsTop) focusTopDownloaded();
  }
}

function loadCatalog(announceReturn = false) {
  const gen = ++ui.catalog.gen;
  if (!store.online) {
    ui.catalog.phase = 'offline';
    announce('Немає інтернету. Завантажені фільми доступні на вкладці «Завантажені»'); store.signal('problem'); schedule(); return;
  }
  if (store.maintenance) {
    ui.catalog.phase = 'maintenance';
    announce('Заплановані технічні роботи. Список фільмів недоступний. Завантажені фільми працюють'); store.signal('problem'); schedule(); return;
  }
  ui.catalog.phase = 'loading';
  announce(announceReturn ? 'Інтернет є. Завантажую список фільмів' : 'Завантажую список фільмів');
  setTimeout(() => {
    if (gen !== ui.catalog.gen) return;
    if (!store.online) { ui.catalog.phase = 'offline'; announce('Немає інтернету. Завантажені фільми доступні на вкладці «Завантажені»'); store.signal('problem'); schedule(); return; }
    ui.catalog.phase = 'loaded'; announce('Список фільмів завантажено'); schedule();
  }, Math.max(store.catalogLoadSeconds, 0) * 1000);
  schedule();
}

function focusTopDownloaded() {
  const top = V.topDownloadedItem();
  store.focusDownloadsTop = false;
  if (!top) return;
  ui.section.downloaded = top.kind === 'col' ? 'Фестиваль' : 'Усі фільми';
  setTimeout(() => byKey(`${top.kind === 'col' ? 'col:' : 'film:'}${top.id}`)?.focus(), 300);
}

// «Завершення» залу, прямі посилання на зал
function demoHall(phase) {
  let f = store.downloadedFilms.find((x) => isReady(store.state(x.id)));
  if (!f) { f = store.films.find((x) => x.id === '2000 метрів до Андріївки') || store.films[0]; store.states[f.id] = st.downloaded(); store.downloadedOrder.unshift(f.id); }
  store.mic = 'granted'; store._headphones = true; store.hallPrepSeen = true;
  store.onboarded = true;
  store.startHall({ type: 'film', id: f.id });
  const h = store.hall;
  if (phase === 'play' || phase === 'end') { store.cancelHallTask(); store.stopPulse(); h.syncStatus = 'found'; h.phase = phase === 'end' ? 'finished' : 'playing'; h.position = Math.max(h.position, 665); }
}
store.hallStarted = () => {
  const cur = location.hash;
  store.hallReturn = /^#\/hall\//.test(cur) || /^#\/(welcome|how|mic)/.test(cur) ? '#/downloaded' : (cur || '#/catalog');
  if (!/^#\/hall\//.test(cur)) history.pushState({ n: depth() + 1 }, '', HALL_HASH.sync);
};
store.hallClosed = () => { if (/^#\/hall\//.test(location.hash)) { history.replaceState({ n: depth() }, '', store.hallReturn); ui.deleted = false; ui.freedMB = 0; lastRouteKey = ''; route(); } };
store.showDownloads = () => { store.focusDownloadsTop = true; lastRouteKey = ''; nav.replace('#/downloaded'); };

// ---------- рендер ----------
const NAME = { catalog: 'Фільми', downloaded: 'Завантажені', settings: 'Налаштування' };
const TAB_ICON = { catalog: 'film', downloaded: 'down', settings: 'gear' };
function tabbar() {
  const cur = store.tab;
  return `<nav class="tabbar" aria-label="Основна навігація"><div role="tablist" aria-label="Розділи" class="tabs">${Object.keys(NAME).map((t) => `<button type="button" role="tab" id="tab-${t}" class="tab${cur === t ? ' on' : ''}" aria-selected="${cur === t}" aria-controls="main" tabindex="${cur === t ? 0 : -1}" data-act="tab" data-arg="${t}" data-k="tab-${t}">${icon(TAB_ICON[t], 26)}<span>${NAME[t]}</span></button>`).join('')}</div></nav>`;
}
function indicator() {
  const s = store.downloadSummary;
  if (!s || store.tab === 'downloaded') return '';
  const title = s.total === 1 ? 'Завантажується звукоопис' : `Завантажується, ${s.done} з ${s.total}`;
  return `<button type="button" class="dl-ind" data-act="go" data-arg="#/downloaded" data-k="dl-ind" aria-label="${esc(`${title}, ${F.percent(s.progress)}. Відкрити «Завантажені»`)}"><span class="dl-row"><b>${esc(title)}</b><span>${F.percent(s.progress)}</span></span><span class="bar" aria-hidden="true"><i style="width:${Math.round(s.progress * 100)}%"></i></span></button>`;
}
const navbar = () => `<header class="navbar"><button type="button" class="nav-back" data-act="back" data-k="back" aria-label="Назад">${icon('back', 20)}<span>Назад</span></button></header>`;

function body() {
  const r = ui.route;
  if (store.hall) {
    const p = store.hall.phase;
    return { html: p === 'sync' ? H.sync() : p === 'playing' ? H.playback() : H.finished(), mode: 'hall' };
  }
  switch (r.name) {
    case 'welcome': return { html: V.welcome(), mode: 'plain' };
    case 'how': return { html: navbar() + V.how(true), mode: 'plain' };
    case 'mic': return { html: V.micStep(), mode: 'plain' };
    case 'catalog': return { html: V.catalog(), mode: 'tabs' };
    case 'downloaded': return { html: V.downloaded(), mode: 'tabs' };
    case 'settings': return { html: V.settings(), mode: 'tabs' };
    case 'settingsHow': return { html: navbar() + V.how(false), mode: 'tabs' };
    case 'language': return { html: navbar() + V.language(), mode: 'tabs' };
    case 'film': return { html: navbar() + V.filmProfile(r), mode: 'tabs' };
    case 'collection': return { html: navbar() + V.collectionProfile(r), mode: 'tabs' };
    default: return { html: V.catalog(), mode: 'tabs' };
  }
}

function dialogHtml() {
  const d = store.dialog; if (!d) return '';
  return `<div class="overlay center" data-k="dlg-ov"><div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t"${d.message ? ' aria-describedby="dlg-m"' : ''} tabindex="-1" data-modal="${d.id}" data-k="dlg">
    <h2 id="dlg-t" class="dlg-t">${esc(d.title)}</h2>${d.message ? `<p id="dlg-m" class="dlg-m">${esc(d.message)}</p>` : ''}
    <div class="dlg-btns">${d.buttons.map((b, i) => `<button type="button" class="dlg-b${b.destructive ? ' destr' : ''}${b.cancel ? ' cancel' : ''}" data-act="dlg" data-arg="${i}" data-k="dlg-b${i}">${esc(b.label)}</button>`).join('')}</div></div></div>`;
}
function sheetHtml() {
  let inner = '', sig = '', label = '';
  if (store.showTestPanel) { inner = testPanel(); sig = 'test'; label = 'Тест-панель'; }
  else if (store.prep) { inner = V.prep(); sig = 'prep'; label = 'Підготовка до сеансу'; }
  else if (ui.showList && store.hall?.target.type === 'collection') { inner = H.filmList(); sig = 'list'; label = 'Фільми добірки'; }
  if (!sig) return { html: '', sig };
  return { sig, html: `<div class="overlay sheet-ov" data-k="sheet-ov"${store.dialog ? ' inert' : ''}><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}" data-modal="${sig}" data-k="sheet">${inner}</div></div>` };
}

let lastClicked = null;
let stack = [];       // відкриті модалки: {sig, opener, key}
let prevHall = null;
function render() {
  const before = document.activeElement && document.activeElement !== document.body ? document.activeElement : lastClicked;
  const beforeKey = before?.getAttribute?.('data-k');
  const { html, mode } = body();
  const hall = store.hall;
  const showTabs = mode === 'tabs';
  const sheet = sheetHtml(), dlg = dialogHtml();
  const modalOpen = !!(sheet.sig || dlg);
  const inner = `<div class="screen${mode === 'hall' ? ' hall-mode' : ''}" id="screen"><main id="main" class="main">${html}</main></div>
    ${showTabs ? indicator() + tabbar() : ''}
    ${store.testButtonVisible ? '<button type="button" class="test-btn" data-act="openTest" data-k="test-btn" aria-label="Тест-панель">Тест</button>' : ''}`;
  patch(phone, inner);
  patch(modalEl, sheet.html + dlg);
  phone.toggleAttribute('inert', modalOpen);
  phone.classList.toggle('in-hall', mode === 'hall');
  if (hall) syncHallHash();

  // модалки: фокус всередину / назад
  const sigs = [sheet.sig, store.dialog?.id].filter(Boolean);
  if (sigs.length > stack.length) {
    for (let i = stack.length; i < sigs.length; i++) stack.push({ sig: sigs[i], opener: before, key: beforeKey });
    focusIn();
  } else if (sigs.length < stack.length) {
    const closed = stack.splice(sigs.length);
    const o = closed[0];
    stack.forEach((s, i) => { s.sig = sigs[i]; });
    if (o) restoreFocus(o);
  } else if (sigs.length && sigs[sigs.length - 1] !== stack[stack.length - 1].sig) {
    stack[stack.length - 1].sig = sigs[sigs.length - 1];
    focusIn();
  }
  if (!sigs.length) { restoreLost(beforeKey); }

  hallWatch();
  if (needFocus && !sigs.length) { needFocus = false; focusFirst(); }
}
function focusFirst() {
  const el = $('#main [data-focus]') || $('#main h1');
  if (el) { if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
}
function focusIn() {
  const root = modalEl.lastElementChild; if (!root) return;
  const dlg = $('[data-modal]', root);
  const target = dlg?.getAttribute('role') === 'alertdialog' ? dlg : ($('[data-focus]', root) || dlg);
  target?.focus({ preventScroll: true });
}
function restoreFocus(o) {
  let el = o.opener && document.contains(o.opener) ? o.opener : (o.key ? byKey(o.key) : null);
  if (!el || el.closest('[inert]')) el = $('#main [data-focus]') || $('#main h1');
  el?.focus?.({ preventScroll: true });
}
function restoreLost(key) {
  if (document.activeElement && document.activeElement !== document.body) return;
  if (key) { const el = byKey(key); if (el) { el.focus({ preventScroll: true }); return; } }
}
function syncHallHash() {
  const want = HALL_HASH[store.hall.phase];
  if (location.hash !== want) history.replaceState({ n: depth() }, '', want);
  document.title = 'Docudays · Зал';
}

// Спостереження за станом залу: оголошення і фокус (аналог .onChange у SyncView / PlaybackView)
function hallWatch() {
  const h = store.hall;
  const cur = h ? { phase: h.phase, sync: h.syncStatus, ended: h.filmEnded, idx: h.filmIndex } : null;
  const p = prevHall; prevHall = cur;
  if (!cur) return;
  const phaseChanged = !p || p.phase !== cur.phase;
  if (phaseChanged) {
    focusFirst();
    if (cur.phase === 'playing' && !store.playingHintHeard) { store.playingHintHeard = true; store.persist(); announce(H.PLAYING_HINT.replace(/\n/g, ' ')); }
    if (cur.phase === 'finished') announce(h.endedEarly ? 'Сеанс завершено. Щоб повернутися, увімкніть звукоопис знову' : 'Перегляд завершено');
  }
  if (cur.phase === 'sync' && p && p.phase === 'sync' && p.sync !== cur.sync && cur.sync !== 'noHeadphones') {
    const text = cur.sync === 'syncError' ? `${H.syncStatusText(h)}. ${H.syncDetailText(h)}` : H.syncStatusText(h);
    announce(H.spoken(p.sync === 'noHeadphones' ? `Навушники підключено. ${text}` : text));
  }
  if (cur.phase === 'sync' && p && p.phase === 'sync' && p.sync !== cur.sync) { if (cur.sync === 'found') focusFirst(); }
  if (cur.phase === 'playing' && p && !p.ended && cur.ended) setTimeout(() => byKey('next')?.focus(), 800);
  if (p && p.phase === 'playing' && cur.phase === 'playing' && p.idx !== cur.idx) focusFirst();
}

// ---------- перерисовка ----------
let pending = false;
function schedule() { if (pending) return; pending = true; setTimeout(() => { pending = false; render(); }, 0); }
store.subscribe(schedule);

// ---------- плеєр-мок ----------
setInterval(() => {
  const pl = ui.player; if (!pl?.playing) return;
  pl.elapsed++;
  const cfg = V.PLAYERS[pl.key];
  if (pl.elapsed >= cfg.total) {
    ui.player = null; store.signal('finish'); announce(cfg.end);
    if (pl.key === 'prep') { ui.soundCheck = 'asking'; focusResult(); }
  }
  schedule();
}, 1000);

// ---------- дії ----------
function hallEsc() {
  const h = store.hall; if (!h) return;
  if (h.phase === 'sync') {
    if (h.syncStatus === 'syncError' || h.syncStatus === 'noHeadphones') store.endSession();
    else { store.closeHall(); announce('Синхронізацію зупинено'); }
  } else if (h.phase === 'playing') confirmEnd();
}
function confirmEnd() {
  store.openDialog({ title: 'Завершити сеанс?', message: 'Звукоопис вимкнеться. Щоб повернутися, увімкніть звукоопис знову й запустіть синхронізацію',
    buttons: [{ label: 'Завершити сеанс', destructive: true, fn: () => store.endSession() }, { label: 'Скасувати', cancel: true, fn: () => setTimeout(() => byKey('end')?.focus(), 400) }] });
}
function setPaused(paused) {
  const h = store.hall; if (!h || h.phase !== 'playing') return;
  if (paused) { if (!h.isPaused && !store.needsUnmute(h)) { store.pause(); announce('На паузі'); } }
  else { if (store.needsUnmute(h)) { store.unmute(); return; } if (!h.isPaused) return; const noHp = !store.headphones; store.resume(); if (noHp) announce('Звук із динаміка телефону'); }
}
vo.magicTap = () => {
  const h = store.hall; if (!h || h.phase !== 'playing') return;
  if (store.needsUnmute(h)) store.unmute(); else A.resync();
};
function mainAction() {
  const h = store.hall;
  if (store.needsUnmute(h)) {
    const noHp = !store.headphones;
    store.unmute(); announce(noHp ? 'Звук увімкнено на динаміку телефону' : 'Звук увімкнено');
  } else setPaused(!h.isPaused);
}

const A = {
  go: (_, arg) => nav.go(arg),
  back: () => nav.back(),
  tab: (_, arg) => { if (location.hash !== TAB_ROOT[arg]) nav.go(TAB_ROOT[arg]); },
  // Привітання → крок «Мікрофон» → каталог (або пробний фільм). Стан чистий: нічого не завантажено.
  // Якщо крок «Мікрофон» уже пройдено (наприклад, через пробний фільм) — без повторного скидання.
  finishWelcome: () => {
    if (store.onboarded) { store.tab = 'catalog'; nav.replace('#/catalog'); return; }
    store.resetAll(); ui.afterMic = null; nav.replace('#/mic');
  },
  // З «Що таке звукоопис» на пробний фільм: «Назад» з профілю повертає туди, звідки прийшли
  tryDemo: () => {
    if (store.onboarded) { nav.go(filmHash(DEMO_ID)); return; }
    store.resetAll(); ui.afterMic = filmHash(DEMO_ID); nav.go('#/mic');
  },
  micAsk: () => store.openDialog({ title: '«Docudays» хоче використовувати мікрофон', message: 'Мікрофон потрібен лише для синхронізації зі звуком фільму',
    buttons: [{ label: 'Дозволити', fn: () => { store.mic = 'granted'; announce('Мікрофон дозволено'); A.micDone(); } },
      { label: 'Не дозволяти', cancel: true, fn: () => { store.mic = 'denied'; announce('Мікрофон не дозволено. Дозволити його можна пізніше в Налаштуваннях телефону'); schedule(); } }] }),
  micDone: () => {
    store.onboarded = true; store.persist(); store.tab = 'catalog';
    const to = ui.afterMic; ui.afterMic = null;
    nav.replace(to || '#/catalog');
  },
  // Пробний фільм: надіслати посилання собі — Telegram, WhatsApp, Viber або скопіювати
  shareDemo: () => {
    const url = 'https://' + store.film(DEMO_ID).shortUrl;
    // Після вибору: видимий рядок під кнопкою + оголошення голосом
    const done = (note, voice) => { showSnack(note); setTimeout(() => announce(voice || note), 300); };
    const via = (app) => () => done(`Посилання надіслано в ${app}`, `Посилання надіслано в ${app}. Відкрийте його на комп'ютері чи телевізорі`);
    store.openDialog({ title: 'Відкрити фільм на іншому пристрої', message: `Надішліть собі посилання й відкрийте його на комп'ютері чи телевізорі: ${url}`, buttons: [
      { label: 'Telegram', fn: via('Telegram') }, { label: 'WhatsApp', fn: via('WhatsApp') }, { label: 'Viber', fn: via('Viber') },
      { label: 'Скопіювати посилання', fn: async () => { try { await navigator.clipboard.writeText(url); } catch { /* без дозволу — лише оголошення */ } done('Посилання скопійовано', "Посилання скопійовано. Вставте його в браузер на комп'ютері чи телевізорі"); } },
      { label: 'Скасувати', cancel: true, fn: () => announce('Скасовано') }] });
  },
  togglePlayer: (_, key) => {
    const cfg = V.PLAYERS[key];
    if (ui.player?.key === key && ui.player.playing) ui.player = null;
    else { ui.player = { key, playing: true, elapsed: 0 }; announce(cfg.start); if (key === 'prep') ui.soundCheck = 'idle'; }
    schedule();
  },
  setSection: (el, arg, sub) => { ui.section[sub] = arg; schedule(); },
  clearSearch: (_, arg) => { ui.query[arg] = ''; announce('Пошук очищено'); schedule(); setTimeout(() => $(`[data-input="${arg}"]`)?.focus(), 50); },
  openFilm: (_, id) => nav.go(filmHash(id)),
  openCollection: (_, id) => nav.go(collectionHash(id)),
  openCollectionFilm: (_, arg) => { const [fid, cid] = arg.split('|'); nav.go(filmHash(fid, cid)); },
  tapDownload: (_, id) => {
    if (store.online) { ui.netError = false; store.download(id); }
    else { ui.netError = true; store.signal('problem'); announce('Немає інтернету. Підключіться до інтернету і спробуйте ще раз'); schedule(); }
  },
  cancelDownload: (_, id) => store.cancelDownload(id),
  retry: (_, id) => store.retry(id),
  download: (_, id) => store.download(id),
  update: (_, id) => store.update(id),
  playFilm: (_, id) => store.requestSync({ type: 'film', id }),
  openPrep: () => { store.prep = { target: null }; schedule(); },
  openPhoneSettings: () => { announce('У прототипі налаштування телефону не відкриваються. Змініть мікрофон у Тест-панелі'); },
  confirmDeleteFilm: (_, id) => confirmDeleteFilm(id, false),
  downloadCollection: (_, id) => store.downloadAll(store.collection(id)),
  cancelCollection: (_, id) => { for (const fid of store.collection(id).filmIDs) if (store.state(fid).t === 'downloading') store.cancelDownload(fid); },
  retryCollection: (_, id) => { for (const fid of store.collection(id).filmIDs) if (store.state(fid).t === 'failed') store.retry(fid); },
  playCollection: (_, id) => store.requestSync(store.collectionStartTarget(id)),
  downloadNew: (_, id) => {
    const c = store.collection(id);
    const nid = c.filmIDs.includes('Розстріляний: історія чоловіка, який проривався додому') ? 'Розстріляний: історія чоловіка, який проривався додому' : [...c.filmIDs].reverse().find((i) => !isReady(store.state(i)));
    store.collectionUpdated.delete(id); if (nid) store.download(nid); schedule();
  },
  confirmDeleteAll: () => store.openDialog({ title: 'Видалити всі завантаження?', message: `Звільнить ${store.usedMB} МБ. Завантажити можна знову`,
    buttons: [{ label: 'Видалити всі завантаження', destructive: true, fn: () => store.deleteAll() }, { label: 'Скасувати', cancel: true }] }),
  stub: () => store.openDialog({ title: 'Макет', message: 'У прототипі цей пункт нікуди не веде: тут відкриється зовнішня сторінка або екран (адреса ще не визначена).', buttons: [{ label: 'Гаразд', cancel: true }] }),
  testVoice: () => { unlockAudio(); speak('Це перевірка голосу. Якщо ви це чуєте, озвучення працює', true); },
  setLang: (_, n) => { store.language = n; announce(`Вибрано: ${n}`); schedule(); },
  // підготовка
  prepMic: () => store.openDialog({ title: '«Docudays» хоче використовувати мікрофон', message: 'Мікрофон потрібен лише для синхронізації зі звуком фільму. (Прототип: мікрофон не використовується.)',
    buttons: [{ label: 'Дозволити', fn: () => { store.mic = 'granted'; announce('Мікрофон дозволено'); } }, { label: 'Не дозволяти', cancel: true, fn: () => { store.mic = 'denied'; announce('Мікрофон заборонено. Його можна увімкнути в Налаштуваннях телефону'); } }] }),
  soundYes: () => { ui.soundCheck = 'heard'; announce('Добре. Звук у навушниках перевірено'); schedule(); },
  soundNo: () => { ui.soundCheck = 'notHeard'; announce('Не чуєте голос. Спробуйте кілька порад'); schedule(); focusResult(); },
  soundAgain: () => { ui.soundCheck = 'idle'; announce('Натисніть «Перевірити звук у навушниках», щоб почати знову'); schedule(); },
  finishPrep: (_, arg) => { ui.player = null; ui.soundCheck = 'idle'; store.finishPrep(arg === '1'); },
  // зал
  restartSync: () => { if (store.headphones) store.restartSync(); else announce('Підключіть навушники'); },
  endSession: () => store.endSession(),
  stopSync: () => { store.closeHall(); announce('Синхронізацію зупинено'); },
  mainAction,
  resync: () => store.resyncInPlace(),
  retryCatalog: () => loadCatalog(true),
  tTechError: () => { store.hallTechError(); store.showTestPanel = false; schedule(); },
  confirmEnd,
  jump: (_, i) => store.jumpToCollectionFilm(+i),
  openList: () => { store.cancelAutoNext(); ui.showList = true; schedule(); announce('Фільми добірки'); },
  closeList: () => { ui.showList = false; schedule(); },
  pickFilm: (_, i) => { ui.showList = false; store.jumpToCollectionFilm(+i); },
  finToDownloads: () => { store.closeHall(); store.showDownloads(); },
  finToFilm: () => { const h = store.hall; const to = h.target.type === 'collection' ? collectionHash(h.target.id) : filmHash(h.target.id); store.closeHall(); nav.go(to); },
  finAgain: () => { const h = store.hall; const t = h.target.type === 'collection' ? store.collectionStartTarget(h.target.id) : h.target; store.closeHall(); store.requestSync(t); },
  finDelete: () => {
    const h = store.hall;
    const ready = h.target.type === 'film' ? [store.film(h.target.id)] : store.filmsOf(store.collection(h.target.id)).filter((f) => isReady(store.state(f.id)));
    const mb = ready.reduce((a, f) => a + f.mb, 0);
    store.openDialog({ title: 'Видалити звукоопис?', message: `Звільнить ${mb} МБ. Завантажити можна знову`, buttons: [
      { label: 'Видалити звукоопис', destructive: true, fn: () => {
        ui.freedMB = mb; ui.deleted = true;
        if (h.target.type === 'film') store.delete(h.target.id); else store.deleteCollection(store.collection(h.target.id));
        setTimeout(() => byKey('fin-status')?.focus(), 400);
      } }, { label: 'Скасувати', cancel: true }] });
  },
  feedback: () => window.open('https://docudays.ua', '_blank', 'noopener'),
  // діалоги
  dlg: (_, i) => { const d = store.dialog; const b = d?.buttons[+i]; store.closeDialog(); b?.fn?.(); },
  // тест-панель
  openTest: () => { store.showTestPanel = true; schedule(); },
  closeTest: () => { store.showTestPanel = false; schedule(); },
  tUpdate: (_, id) => { store.states[id] = st.updateAvailable(12); if (!store.downloadedOrder.includes(id)) store.downloadedOrder.push(id); store.emit(); },
  tUnavailable: (_, id) => { store.states[id] = st.unavailable(); if (!store.downloadedOrder.includes(id)) store.downloadedOrder.push(id); store.emit(); },
  tCollUpdate: (_, id) => { store.simulateCollectionUpdate(id); if (ui.route.name === 'collection' && ui.route.id === id) announce('Добірку оновлено: додано 1 фільм'); },
  tStartCollection: (_, id) => testStart({ type: 'collection', id, start: 0 }),
  tStartFilm: (_, id) => testStart({ type: 'film', id }),
  tUnplug: () => { store.headphones = false; store.showTestPanel = false; schedule(); },
  tFilmEnd: () => { store.finishCurrentFilm(); store.showTestPanel = false; schedule(); },
  tInterrupt: () => { store.showTestPanel = false; store.interruptSession(); },
  tMute: (_, c) => { store.mute(c); store.showTestPanel = false; schedule(); },
  tEndInt: () => { store.endInterruptions(); store.showTestPanel = false; schedule(); },
  tEndSilent: () => { store.interruptionEndedSilently(); store.showTestPanel = false; schedule(); },
  tWelcome: () => { store.onboarded = false; store.persist(); store.showTestPanel = false; if (store.hall) store.closeHall(); lastRouteKey = ''; nav.replace('#/welcome'); },
  tPrepAgain: () => { store.hallPrepSeen = false; store.persist(); store.showTestPanel = false; schedule(); },
  tResetAll: () => { store.showTestPanel = false; store.resetAll(); ui.catalog = { phase: 'idle', gen: 0 }; ui.query = { catalog: '', downloaded: '' }; lastRouteKey = ''; nav.replace('#/welcome'); },
};
function testStart(t) {
  if (t.type === 'collection' && store.readyCount(store.collection(t.id)) === 0) store.states[store.collection(t.id).filmIDs[0]] = st.downloaded();
  store.headphones = true; store.mic = 'granted'; store.showTestPanel = false; schedule();
  setTimeout(() => store.requestSync(t), 400);
}

const CH = {
  version: (el) => { ui.versionIndex = +el.value; announce(`Версія для синхронізації: ${el.selectedOptions[0].textContent}`); schedule(); },
  speak: (el) => { audioPrefs.speak = el.checked; store.speak = el.checked; if (!el.checked) stopSpeech(); },
  online: (el) => { const was = store.online; store.online = el.checked; if (el.checked && !was && ui.catalog.phase === 'offline') loadCatalog(true); },
  mic: (el) => { store.mic = el.value; schedule(); },
  maintenance: (el) => { store.maintenance = el.checked; if (ui.catalog.phase === 'maintenance' || ui.catalog.phase === 'loaded') loadCatalog(); },
  headphones: (el) => { store.headphones = el.checked; },
  hallNeedsInternet: (el) => { store.hallNeedsInternet = el.checked; },
  freeSpace: (el) => { store.freeSpaceMB = +el.value; schedule(); },
  failNext: (el) => { store.failNextDownload = el.checked; },
  catalogLoad: (el) => { store.catalogLoadSeconds = +el.value; },
  testFilm: (el) => { ui.testFilm = el.value; schedule(); },
  syncScenario: (el) => { store.syncScenario = el.value; },
  unmuteFails: (el) => { store.unmuteWillFail = el.checked; },
  testBtn: (el) => { store.testButtonVisible = el.checked; schedule(); },
  vo: (el) => { setVO(el.checked); },
  sounds: (el) => { audioPrefs.sounds = el.checked; },
  toasts: (el) => { audioPrefs.toasts = el.checked; if (!el.checked) toastEl.hidden = true; },
};

let annTimer = 0;
const INPUT = {
  catalog: (v) => { ui.query.catalog = v; scheduleAnn(() => V.catalogResultText(), 'catalog'); },
  downloaded: (v) => { ui.query.downloaded = v; scheduleAnn(() => V.downloadedResultText(), 'downloaded'); },
};
function scheduleAnn(fn, key) {
  clearTimeout(annTimer);
  if (!F.isSearching(ui.query[key])) return;
  annTimer = setTimeout(() => { if (F.isSearching(ui.query[key])) announce(fn()); }, 1000);
}

// ---------- глобальні слухачі ----------
let suppressClick = false;
document.addEventListener('click', (e) => {
  unlockAudio();
  lastClicked = e.target.closest('button, a, [data-act]') || null;
  if (suppressClick) { suppressClick = false; e.preventDefault(); return; }
  const el = e.target.closest('[data-act]');
  if (!el || el.getAttribute('aria-disabled') === 'true' || el.disabled) {
    if (el && el.getAttribute('aria-disabled') === 'true' && el.classList.contains('main-btn')) announce('Підключіть навушники');
    return;
  }
  const [name, sub] = el.dataset.act.split(':');
  const fn = A[name];
  if (fn) fn(el, el.dataset.arg, sub);
});
document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-input]');
  if (el) { INPUT[el.dataset.input]?.(el.value); schedule(); }
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-change]');
  if (el) CH[el.dataset.change]?.(el);
});
document.addEventListener('pointerdown', unlockAudio, { once: true });

// контекстне меню рядків (аналог ротора «Дії»)
function rowMenu(rowEl) {
  const key = rowEl.dataset.row; if (!key) return;
  const [kind, a, b] = key.split(':');
  const dl = ui.route.name === 'downloaded';
  let actions = [], title = '';
  if (kind === 'film' || kind === 'dlfilm') { actions = filmRowActions(a, !dl); title = store.film(a).title; }
  else if (kind === 'col') { actions = collectionRowActions(a, !dl); title = a; }
  else if (kind === 'cf') { actions = collectionFilmRowActions(a, b); title = store.film(a).title; }
  if (!actions.length) return;
  store.openDialog({ title: `Дії: ${title}`, buttons: [...actions.map((x) => ({ label: x.name, fn: x.fn })), { label: 'Скасувати', cancel: true }] });
}
document.addEventListener('contextmenu', (e) => {
  const r = e.target.closest('[data-row]');
  if (r) { e.preventDefault(); rowMenu(r); }
});
let lp = 0, lpPos = null;
document.addEventListener('touchstart', (e) => {
  const r = e.target.closest('[data-row]'); if (!r) return;
  lpPos = [e.touches[0].clientX, e.touches[0].clientY];
  lp = setTimeout(() => { suppressClick = true; rowMenu(r); setTimeout(() => { suppressClick = false; }, 600); }, 550);
}, { passive: true });
const cancelLp = () => clearTimeout(lp);
document.addEventListener('touchend', cancelLp, { passive: true });
document.addEventListener('touchcancel', cancelLp, { passive: true });
document.addEventListener('touchmove', (e) => { if (lpPos && Math.hypot(e.touches[0].clientX - lpPos[0], e.touches[0].clientY - lpPos[1]) > 10) cancelLp(); }, { passive: true });

document.addEventListener('keydown', (e) => {
  // Tab: пастка фокусу в модалці
  if (e.key === 'Tab' && modalEl.lastElementChild) {
    const root = modalEl.lastElementChild;
    const f = [...root.querySelectorAll('button:not([disabled]), input, select, [tabindex="0"], [tabindex="-1"][data-modal]')].filter((x) => x.offsetParent !== null && x.getAttribute('data-modal') == null);
    if (f.length) {
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
    }
  }
  if (e.key === 'Escape') {
    if (store.dialog) { const b = store.dialog.buttons.find((x) => x.cancel) || store.dialog.buttons[store.dialog.buttons.length - 1]; const f = b?.fn; store.closeDialog(); f?.(); }
    else if (store.showTestPanel) A.closeTest();
    else if (ui.showList) A.closeList();
    else if (store.prep) { if (!store.prep.target) { ui.player = null; store.prep = null; schedule(); } }
    else if (store.hall) hallEsc();
    e.preventDefault();
    return;
  }
  // стрілки в панелі вкладок
  const tab = e.target.closest?.('[role="tab"]');
  if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
    const names = Object.keys(NAME), i = names.indexOf(store.tab);
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? names.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + names.length) % names.length;
    e.preventDefault();
    nav.go(TAB_ROOT[names[n]]);
    setTimeout(() => byKey(`tab-${names[n]}`)?.focus(), 30);
  }
  // Shift+F10 / клавіша меню на рядку = контекстне меню
  if ((e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))) {
    const r = e.target.closest?.('[data-row]'); if (r) { e.preventDefault(); rowMenu(r); }
  }
});

window.addEventListener('popstate', () => {
  if (store.hall && !/^#\/hall\//.test(location.hash)) {
    history.pushState({ n: depth() + 1 }, '', HALL_HASH[store.hall.phase]);
    hallEsc();
    return;
  }
  route();
});

// медіа-кнопки (кнопка навушника / пульт): пауза ↔ продовжити
try {
  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('pause', () => setPaused(true));
    navigator.mediaSession.setActionHandler('play', () => setPaused(false));
  }
} catch { /* не підтримується */ }

// ---------- старт ----------
if (location.hash && parse(location.hash) && parse(location.hash).name !== 'welcome') { if (!store.onboarded && !['how', 'mic'].includes(parse(location.hash).name)) { store.onboarded = true; store.persist(); } }
route();
// Стан для автотестів / налагодження
window.__dd = { store, ui, nav };
