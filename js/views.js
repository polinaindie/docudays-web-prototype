// Екрани A–D (не зал): Привітання, Каталог, профілі, Завантажені, Налаштування, Підготовка.
import { store, ALL_FILMS, TOTAL, isReady, isActive, progressOf, NEW_COLLECTION_FILM, DEMO_ID } from './store.js';
import * as F from './format.js';
import { esc } from './format.js';
import { icon } from './icons.js';
import { ui } from './ui.js';
import * as C from './components.js';
import { voiceName } from './audio.js';

const { btn, heading, p, status, bar, sectionHeader, group, sep } = C;

// ---------- мок-плеєр інструкції (без реального звуку) ----------
export const PLAYERS = {
  prep: { title: 'Перевірити звук у навушниках, 10 секунд', stop: 'Зупинити перевірку звуку', total: 10,
    start: 'Перевірка звуку: голос у лівому, потім у правому навушнику (у прототипі звуку немає)',
    end: 'Перевірку завершено. Ви почули голос хоча б в одному навушнику?', style: 'secondary' },
};
function player(key) {
  const cfg = PLAYERS[key], on = ui.player?.key === key && ui.player.playing;
  const el = on ? ui.player.elapsed : 0;
  return `<div class="player">${btn(on ? cfg.stop : cfg.title, { style: cfg.style, outline: key !== 'welcome', act: 'togglePlayer', arg: key, k: `player-${key}` })}
    ${on ? `<p class="player-time" role="timer" aria-label="${esc(F.clock(el) + ' з ' + F.clock(cfg.total))}">${F.clock(el)} з ${F.clock(cfg.total)}</p>${bar(el / cfg.total)}` : ''}</div>`;
}

// ---------- A · Привітання ----------
export function welcome() {
  const feat = (ic, t) => `<li class="feat"><span class="feat-ic" aria-hidden="true">${icon(ic, 22)}</span><span>${esc(t)}</span></li>`;
  return `<div class="content pinned welcome"><div class="top">
    <div class="hero">
      <img class="logo hero-logo" src="assets/logo.png" alt="" aria-hidden="true">
      ${heading('Інклюзивний перегляд фільмів')}
    </div>
    <ul class="feats" aria-label="Як ви дивитесь фільм із звукописом">
      ${feat('film', 'Дивіться фільм у кінотеатрі разом з усіма')}
      ${feat('headphones', 'Або вдома на онлайн-платформі фестивалю')}
      ${feat('wave', 'Телефон сам знаходить місце у фільмі')}
    </ul>
    </div><div class="bottom">
    ${btn('Що таке звукоопис', { style: 'secondary', outline: true, act: 'go', arg: '#/how' })}
    ${btn('Перейти до фільмів', { act: 'finishWelcome' })}
    </div></div>`;
}

const step = (n, t) => `<p class="body step"><b class="step-n" aria-hidden="true">${n}</b><span>${esc(t)}</span></p>`;
export function how(fromWelcome) {
  const h2 = (t) => heading(t, { level: 2 });
  return `<div class="content">
    ${heading('Що таке звукоопис')}
    ${p('Звукоопис — це окрема аудіодоріжка до фільму. Між репліками голос розповідає, що відбувається на екрані: хто в кадрі, що робить, де це відбувається.')}
    ${h2('Для чого')}
    ${p('Щоб незрячі й слабозорі глядачі могли дивитися фільм разом з усіма — у кінотеатрі чи вдома на онлайн-платформі фестивалю.')}
    ${h2('Як це працює')}
    ${step('1', 'Заздалегідь, де є інтернет, завантажте звукоопис фільму.')}
    ${step('2', "Коли почнеться фільм — у кінотеатрі чи вдома на онлайн-платформі фестивалю, — вставте навушник і натисніть «Увімкнути звукоопис». Вдома вмикайте фільм на комп'ютері чи телевізорі, не на цьому телефоні.")}
    ${step('3', 'Далі телефон кілька секунд слухає фільм і знаходить потрібне місце. Звук іде лише в навушник.')}
    ${step('4', 'Мікрофон працює лише під час синхронізації. Іноді короткий уривок звуку надсилається в інтернет, щоб знайти місце у фільмі.')}
    ${h2('Спробуйте вдома')}
    ${p("Пробний фільм завжди доступний онлайн. Завантажте до нього звукоопис, увімкніть фільм на комп'ютері чи телевізорі й натисніть «Увімкнути звукоопис» на телефоні.")}
    ${btn('Спробувати на пробному фільмі', { style: 'secondary', outline: true, act: fromWelcome ? 'tryDemo' : 'openFilm', arg: fromWelcome ? null : DEMO_ID, k: 'open-demo' })}
    ${fromWelcome ? btn('Перейти до фільмів', { act: 'finishWelcome', k: 'how-done' }) : ''}</div>`;
}

// ---------- A · Дозвіл на мікрофон (після привітання) ----------
export function micStep() {
  const m = store.mic;
  const note = m === 'granted' ? `<p class="ok-line">${icon('check', 20)}<span>Мікрофон дозволено</span></p>`
    : m === 'denied' ? C.banner({ kind: 'info', title: 'Мікрофон не дозволено', message: 'Дозволити його можна пізніше в Налаштуваннях телефону. Без мікрофона телефон не почує фільм' }) : '';
  return `<div class="content pinned mic-step"><div class="top">
    <div class="mic-ic" aria-hidden="true">${icon('mic', 40)}</div>
    ${heading('Дозвольте мікрофон')}
    ${p('Мікрофон потрібен, щоб телефон почув фільм і знайшов потрібне місце. Він працює лише під час синхронізації.')}
    ${note}
    </div><div class="bottom">
    ${m === 'notAsked'
      ? btn('Дозволити мікрофон', { act: 'micAsk', k: 'mic-ask' }) + btn('Пізніше', { style: 'secondary', outline: true, act: 'micDone', k: 'mic-later' })
      : btn('Далі', { act: 'micDone', k: 'mic-next' })}
    </div></div>`;
}

// ---------- B · Каталог ----------
function catalogMatch(q) { return (t) => F.matches(q, t); }
export function catalog() {
  let body = '';
  const ph = ui.catalog.phase;
  if (ph === 'loading') body = `<div class="loading" role="status"><span class="spin" aria-hidden="true"></span><span>Завантажую список фільмів</span></div>`;
  else if (ph === 'maintenance') body = `<div class="state-screen" role="group" aria-label="Заплановані технічні роботи"><span class="state-ic" aria-hidden="true">${icon('wrench', 44)}</span>
    <h2 class="state-title">Заплановані технічні роботи</h2>
    <p class="state-text" data-k="maint-text" tabindex="-1">Список фільмів тимчасово недоступний. Роботи триватимуть до 06:00 17 грудня. Завантажені фільми працюють і зараз</p>
    ${btn('Відкрити завантажені', { style: 'primary', act: 'go', arg: '#/downloaded', k: 'open-dl' })}${btn('Перевірити ще раз', { style: 'secondary', act: 'retryCatalog', k: 'maint-retry' })}</div>`;
  else if (ph === 'offline') body = C.banner({ title: 'Немає інтернету', message: 'Завантажені фільми доступні на вкладці «Завантажені»', btnTitle: 'Відкрити завантажені', act: 'go', arg: '#/downloaded', k: 'open-dl' });
  else if (ph === 'loaded') body = catalogList();
  return `<div class="content">${heading('Фільми')}${body}</div>`;
}
function resultText(f, c, empty) {
  if (f + c === 0) return empty;
  const parts = [];
  if (f > 0) parts.push(F.films(f));
  if (c > 0) parts.push(`${c} ${F.plural(c, 'добірка', 'добірки', 'добірок')}`);
  return 'Знайдено: ' + parts.join(' і ');
}
export const catalogFound = () => {
  const m = catalogMatch(ui.query.catalog);
  return { films: store.films.filter((f) => m(f.title)),
    cols: store.collections.filter((c) => m(c.title) || store.filmsOf(c).some((f) => m(f.title))) };
};
export const catalogResultText = () => { const r = catalogFound(); return resultText(r.films.length, r.cols.length, 'Нічого не знайдено. Перевірте назву або перегляньте всі фільми'); };
function filmRows(list, total, catalogIdx) {
  return group(list.map((f, i) => (i ? sep() : '') + C.filmRow(f.id, { index: catalogIdx ? store.catalogIndex(f.id) : i + 1, total, showCollection: !catalogIdx })).join(''));
}
function colRows(list, withStatus) { return group(list.map((c, i) => (i ? sep() : '') + C.collectionRow(c.id, { index: i + 1, total: list.length, withStatus })).join('')); }
// «Фестиваль»: два розділи — «Добірки» і «Фільми» (поза добірками), у кожному за алфавітом
function festivalRows() {
  const inCols = new Set(store.collections.flatMap((c) => c.filmIDs));
  const cols = [...store.collections].sort((a, b) => F.uk.compare(a.title, b.title));
  const films = ALL_FILMS.filter((f) => !f.demo && !inCols.has(f.id)).sort((a, b) => F.uk.compare(a.title, b.title));
  return sectionHeader('Добірки') + group(cols.map((c, i) => (i ? sep() : '') + C.collectionRow(c.id, { index: i + 1, total: cols.length })).join(''))
    + sectionHeader('Фільми') + group(films.map((f, i) => (i ? sep() : '') + C.filmRow(f.id, { index: i + 1, total: films.length })).join(''));
}
function catalogList() {
  const q = ui.query.catalog, searching = F.isSearching(q);
  let h = C.searchField('Пошук фільму або добірки', 'catalog', q);
  if (searching) {
    const r = catalogFound();
    h += status(catalogResultText());
    if (!r.films.length && !r.cols.length) h += btn('Показати всі фільми', { style: 'secondary', act: 'clearSearch', arg: 'catalog', k: 'show-all' });
    if (r.cols.length) h += sectionHeader('Добірки') + colRows(r.cols);
    if (r.films.length) h += sectionHeader('Фільми') + filmRows(r.films, r.films.length, false);
  } else {
    const sec = ui.section.catalog;
    h += C.seg('Розділ каталогу', ['Усі фільми', 'Фестиваль'], sec, 'setSection:catalog');
    h += sec === 'Фестиваль' ? festivalRows() : filmRows(ALL_FILMS, TOTAL, true);
  }
  return `<div class="stack">${h}</div>`;
}

// ---------- C · Профіль фільму ----------
const productionRows = (site) => {
  const r = site.production.map((x) => (x.startsWith('Копродукція: ') ? ['Копродукція', x.slice('Копродукція: '.length)] : ['Виробництво', x]));
  if (site.distribution.length) r.push(["Дистриб'юція", site.distribution.join(', ')]);
  if (site.festivals) r.push(['Фестивалі', site.festivals]);
  return r;
};
function progressStatus(text, extra, v) {
  return `<div class="pstatus"><p class="status">${esc(text)}</p>${bar(v)}${extra ? `<p class="status">${esc(extra)}</p>` : ''}</div>`;
}
function filmStateBlock(f, s) {
  const id = f.id;
  switch (s.t) {
    case 'notDownloaded':
      if (ui.netError) return C.banner({ title: 'Немає інтернету', message: 'Підключіться до інтернету і спробуйте ще раз', btnTitle: 'Спробувати ще раз', act: 'tapDownload', arg: id, k: 'dl' });
    {
      const st0 = status(`Звукоопис не завантажено · ${f.mb} МБ`, { voice: `Звукоопис не завантажено, ${f.mb} МБ` });
      const dl = btn('Завантажити звукоопис', { act: 'tapDownload', arg: id, k: 'dl' });
      return f.demo ? dl + st0 : st0 + dl;   // у пробного фільму напис під кнопкою, в інших — над нею
    }
    case 'downloading':
      return progressStatus(`Завантажується, ${F.percent(s.p)}`, null, s.p) + btn(`Скасувати завантаження, ${F.percent(s.p)}`, { style: 'secondary', act: 'cancelDownload', arg: id, k: 'cancel' });
    case 'failed':
      return C.banner({ title: 'Не вдалося завантажити', message: 'Перевірте інтернет і спробуйте ще раз', btnTitle: 'Спробувати ще раз', act: 'retry', arg: id, k: 'retry' });
    case 'noSpace':
      return C.banner({ title: 'Немає місця', message: 'Видаліть переглянуті фільми', btnTitle: 'Відкрити завантажені', act: 'go', arg: '#/downloaded', k: 'open-dl' });
    case 'downloaded':
      return btn('Увімкнути звукоопис', { act: 'playFilm', arg: id, k: 'play' })
        + (!store.hallPrepSeen ? btn('Підготуватися до перегляду', { style: 'secondary', act: 'openPrep', k: 'prep' }) : '')
        + (store.mic === 'denied' ? C.banner({ title: 'Мікрофон заборонено', message: 'Без мікрофона телефон не почує фільм. Дозвольте його в Налаштуваннях телефону', btnTitle: 'Відкрити Налаштування', act: 'openPhoneSettings', k: 'mic-settings' }) : '');
    case 'updateAvailable':
      return infoBanner('Є нова версія звукопису', 'Оновіть до показу') + btn(`Оновити звукоопис, ${s.mb} МБ`, { act: 'update', arg: id, k: 'update' });
    case 'updating':
      return progressStatus(`Оновлюється, ${F.percent(s.p)}`, 'Стару версію можна запустити з вкладки «Завантажені»', s.p) + btn(`Скасувати оновлення, ${F.percent(s.p)}`, { style: 'secondary', act: 'cancelDownload', arg: id, k: 'cancel' });
    default:
      return infoBanner('Фільм більше недоступний', `Звукоопис можна видалити, щоб звільнити ${f.mb} МБ`) + btn('Видалити звукоопис', { style: 'destructive', act: 'confirmDeleteFilm', arg: id, k: 'del-top' });
  }
}
const infoBanner = (title, message) => C.banner({ title, message, kind: 'info' });

// Пробний фільм: фільм іде на іншому екрані (комп'ютер, телевізор), телефон слухає його мікрофоном
function demoHowToWatch(f) {
  return `${p('Цей фільм завжди доступний онлайн. Завантажте до нього звукоопис і спробуйте, як це працює.')}
    ${heading('Як подивитися', { level: 2 })}
    ${p("Увімкніть фільм на комп'ютері чи телевізорі. Телефон з навушником тримайте поруч і натисніть «Увімкнути звукоопис».")}
    ${p('На цьому ж телефоні фільм не вмикайте: телефон має почути фільм мікрофоном.', true)}
    ${btn('Відкрити фільм на іншому пристрої', { style: 'secondary', outline: true, act: 'shareDemo', k: 'share-demo' })}`;
}
export function filmProfile({ id, cid }) {
  const f = store.film(id), s = store.state(id), site = f.site;
  const inCol = store.collectionsWith(id)[0];
  const syncVersion = f.versions.length > 1 ? f.versions[Math.min(ui.versionIndex, f.versions.length - 1)] : null;
  const facts = [['Рік релізу', String(f.year)], [f.country.includes(',') ? 'Країни' : 'Країна', f.country], ['Мова діалогів', f.language], ['Тривалість', F.short(f.minutes)], ['Мовна версія', f.version]];
  if (syncVersion) facts.push(['Версія для синхронізації', syncVersion]);
  if (site?.tags.length) facts.push(['Теми', site.tags.join(', ')]);
  const prod = site ? productionRows(site) : [];
  const showDel = s.t === 'downloaded' || s.t === 'updateAvailable';
  return `<div class="content">
    ${C.poster(C.posterName(f), true)}
    ${C.filmTitle(f.title)}
    ${f.demo ? demoHowToWatch(f) : ''}
    ${filmStateBlock(f, s)}
    ${inCol && !cid ? btn(`Відкрити добірку: ${inCol.title}`, { style: 'secondary', act: 'openCollection', arg: inCol.id, k: 'open-col' }) : ''}
    <p class="body logline">${esc(site?.logline ?? f.summary)}</p>
    ${C.infoList(facts)}
    ${f.versions.length > 1 ? `<label class="vpick"><span>Змінити версію для синхронізації</span><select data-change="version" data-k="version" aria-label="Змінити версію для синхронізації">${f.versions.map((v, i) => `<option value="${i}"${i === ui.versionIndex ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></label>` : ''}
    ${site?.synopsis.length ? heading('Опис', { level: 2 }) + site.synopsis.map((x) => p(x)).join('') : ''}
    ${heading('Команда звукоопису', { level: 2 })}${C.infoList(adTeam(f))}
    ${site?.team.length ? heading('Творча команда', { level: 2 }) + C.infoList(site.team) : ''}
    ${prod.length ? heading('Виробництво і фестивалі', { level: 2 }) + C.infoList(prod) : ''}
    ${site?.web ? `<a class="weblink" href="${esc(site.web)}" target="_blank" rel="noopener">Веб-сторінка фільму</a>` : ''}
    ${showDel ? btn('Видалити звукоопис', { style: 'destructive', act: 'confirmDeleteFilm', arg: id, k: 'del' }) : ''}
  </div>`;
}
const AD = { 'Чути кіно': ['Марта Гончаренко', "Ірина Лук'яненко", 'Олег Кравець', 'Денис Полтавець'], 'Тифлокадр': ['Софія Левченко', 'Тарас Гнатюк', 'Наталія Бондар', 'Артем Ковальчук'] };
function adTeam(f) {
  const m = /«([^»]*)»/.exec(f.credits), studio = m ? m[1] : 'Чути кіно';
  const v = /голос (.*)$/.exec(f.credits), d = AD[studio] || AD['Чути кіно'];
  return [['Студія', `«${studio}»`], ['Сценарій звукоопису', d[0]], ['Голос', v ? v[1] : d[1]], ['Консультування', d[2]], ['Звукорежисура', d[3]]];
}

// ---------- B · Профіль добірки ----------
export function collectionPhase(c) {
  const sts = c.filmIDs.map((i) => store.state(i)), total = c.filmIDs.length, ready = store.readyCount(c);
  if (sts.some((s) => s.t === 'noSpace')) return 'noSpace';
  if (sts.some((s) => s.t === 'failed')) return 'failed';
  if (sts.some(isActive)) return 'downloading';
  if (store.collectionUpdated.has(c.id) && ready < total) return 'updated';
  if (ready === total) return 'full';
  return 'none';
}
export function collectionProfile({ id }) {
  const c = store.collection(id), films = store.filmsOf(c), total = c.filmIDs.length, ready = store.readyCount(c), ph = collectionPhase(c);
  const overall = total ? c.filmIDs.reduce((a, i) => { const s = store.state(i); return a + (isReady(s) ? 1 : (progressOf(s) ?? 0)); }, 0) / total : 0;
  const base = `${F.films(total)}, ${c.durationText}`, baseVoice = `${F.films(total)}, ${c.durationVoice}`;
  const summary = (t) => status(`${base}. ${t}`, { voice: `${baseVoice}. ${t}` });
  let head = '';
  switch (ph) {
    case 'none': head = summary('Не завантажено') + btn(`Завантажити всі ${total} ${F.plural(total, 'фільм', 'фільми', 'фільмів')}, ${c.mb} МБ`, { act: 'downloadCollection', arg: id, k: 'dl' }); break;
    case 'downloading': head = summary('Завантажується') + btn(`Скасувати завантаження, ${F.percent(overall)}`, { style: 'secondary', act: 'cancelCollection', arg: id, k: 'cancel' }); break;
    case 'full': head = summary('Завантажено') + btn('Увімкнути звукоопис', { act: 'playCollection', arg: id, k: 'play' }); break;
    case 'failed': head = C.banner({ title: 'Не вдалося завантажити', message: 'Перевірте інтернет і спробуйте ще раз', summary: `${base}. Не завантажено`, btnTitle: 'Спробувати ще раз', act: 'retryCollection', arg: id, k: 'retry' }); break;
    case 'noSpace': head = C.banner({ title: 'Немає місця', message: 'Видаліть переглянуті фільми', summary: `${base}. Не завантажено`, btnTitle: 'Відкрити завантажені', act: 'go', arg: '#/downloaded', k: 'open-dl' }); break;
    default: {
      const nid = c.filmIDs.includes(NEW_COLLECTION_FILM) ? NEW_COLLECTION_FILM : [...c.filmIDs].reverse().find((i) => !isReady(store.state(i)));
      head = C.banner({ kind: 'info', title: 'Добірку оновлено', message: 'Додано 1 фільм', summary: `${base}. Завантажено, є оновлення`, btnTitle: `Завантажити новий фільм, ${nid ? store.film(nid).mb : 0} МБ`, act: 'downloadNew', arg: id, k: 'dl-new' });
    }
  }
  const rows = films.map((f, i) => {
    const s = store.state(f.id), sv = store.statusVoice(f.id), pos = i + 1;
    return (i ? sep() : '') + C.row({ k: `cf:${f.id}`, rowKey: `cf:${f.id}:${id}`, title: `${pos}. ${f.title}`, subtitle: `${F.short(f.minutes)} · ${sv}`,
      voice: `${pos}. ${f.title}, ${F.voice(f.minutes)}, ${sv}. ${pos} з ${total}`, thumb: C.poster(C.posterName(f)), act: 'openCollectionFilm', arg: `${f.id}|${id}` });
  }).join('');
  return `<div class="content">${heading(c.title)}${head}${sectionHeader('Фільми в порядку показу')}<div class="rows">${rows}</div></div>`;
}

// ---------- A · Завантажені ----------
const memText = () => `Займає ${store.usedMB} МБ з ${F.gb(store.freeSpaceMB)} вільних`;
function ranked(items) {
  const all = [...items].sort((a, b) => F.uk.compare(a.title, b.title));
  return all;   // лише за алфавітом
}
const fItems = () => ranked(store.downloadedFilms.map((f) => ({ key: 'f:' + f.id, title: f.title, kind: 'film', id: f.id })));
const cItems = () => ranked(store.downloadedCollections.map((c) => ({ key: 'c:' + c.id, title: c.title, kind: 'col', id: c.id })));
export function downloadedFound() {
  const m = catalogMatch(ui.query.downloaded);
  const films = store.downloadedFilms.filter((f) => m(f.title));
  const cols = store.downloadedCollections.filter((c) => m(c.title) || store.filmsOf(c).some((f) => m(f.title)));
  return { films, cols };
}
export const downloadedResultText = () => { const r = downloadedFound(); return resultText(r.films.length, r.cols.length, 'Нічого не знайдено. Перевірте назву'); };
export const topDownloadedItem = () => {
  const cols = cItems(), films = fItems(), rank = new Map(store.recent.items.map((k, i) => [k, i]));
  const all = [...cols, ...films].filter((x) => rank.has(x.key)).sort((a, b) => rank.get(a.key) - rank.get(b.key));
  return all[0] || films[0] || cols[0];
};
function dlFilmRow(f, i, n) {
  const s = store.state(f.id), inCol = store.collectionsWith(f.id)[0];
  const stText = s.t === 'downloading' ? `завантажується, ${F.percent(s.p)}` : s.t === 'downloaded' ? 'завантажено' : store.statusVoice(f.id);
  return C.row({ k: `film:${f.id}`, rowKey: `dlfilm:${f.id}`, title: f.title, subtitle: `${f.kind} · ${F.short(f.minutes)}`,
    voice: store.filmVoiceLabel(f.id, i + 1, n) + (inCol ? `, також у добірці ${inCol.title}` : ''), thumb: C.poster(C.posterName(f)), act: 'openFilm', arg: f.id,
    status: stText, tint: C.stateTint(s), suffix: inCol ? `також у добірці «${inCol.title}»` : '' });
}
export function downloaded() {
  const films = store.downloadedFilms, cols = store.downloadedCollections;
  if (!films.length && !cols.length) {
    return `<div class="content pinned"><div class="top">${heading('Завантажені')}${heading('Тут будуть завантажені фільми', { level: 2, focus: false })}
      ${p("Завантажте звукоопис заздалегідь, де є інтернет, і він з'явиться тут. Він лишається на телефоні, поки ви його не видалите.", true)}</div>
      <div class="bottom">${btn('Перейти до фільмів', { act: 'go', arg: '#/catalog', k: 'to-catalog' })}</div></div>`;
  }
  const q = ui.query.downloaded, searching = F.isSearching(q);
  let h = heading('Завантажені');
  if (films.length >= 5 || q) h += C.searchField('Пошук серед завантажених', 'downloaded', q);
  const colList = (list) => group(list.map((c, i) => (i ? sep() : '') + C.collectionRow(c.id, { index: i + 1, total: list.length, withStatus: true })).join(''));
  const filmList = (list) => group(list.map((f, i) => (i ? sep() : '') + dlFilmRow(f, i, list.length)).join(''));
  if (searching) {
    const r = downloadedFound();
    h += status(downloadedResultText());
    if (r.cols.length) h += sectionHeader('Добірки') + colList(r.cols);
    if (r.films.length) h += sectionHeader('Фільми') + filmList(r.films);
  } else {
    // ті самі розділи, що в каталозі: «Усі фільми» (завантажені фільми) і «Фестиваль» (добірки + фільми поза добірками), за алфавітом
    const sec = ui.section.downloaded;
    h += C.seg('Розділ завантажених', ['Усі фільми', 'Фестиваль'], sec, 'setSection:downloaded');
    if (sec === 'Фестиваль') {
      const inCols = new Set(store.downloadedCollections.flatMap((c) => c.filmIDs));
      const cols = cItems(), films = fItems().filter((x) => !inCols.has(x.id));
      h += (cols.length ? sectionHeader('Добірки') + group(cols.map((x, i) => (i ? sep() : '') + C.collectionRow(x.id, { index: i + 1, total: cols.length, withStatus: true })).join('')) : '')
        + (films.length ? sectionHeader('Фільми') + group(films.map((x, i) => (i ? sep() : '') + dlFilmRow(store.film(x.id), i, films.length)).join('')) : '')
        || p('Завантажених добірок і фільмів фестивалю поки немає', true);
    } else {
      const items = fItems();
      h += items.length ? group(items.map((x, i) => (i ? sep() : '') + dlFilmRow(store.film(x.id), i, items.length)).join('')) : p('Завантажених фільмів поки немає', true);
    }
  }
  h += `<p class="footnote">${esc(memText())}</p>`;
  return `<div class="content"><div class="stack">${h}</div></div>`;
}

// ---------- A · Налаштування ----------
export function settings() {
  const lang = store.language, none = store.usedMB === 0;
  const simple = (k, title, voice, act, arg, link) => C.row({ k, title, subtitle: '', voice, act, arg, link });
  return `<div class="content"><div class="stack">${heading('Налаштування')}
    ${group(C.row({ k: 'lang', title: 'Мова інтерфейсу', subtitle: lang, voice: `Мова інтерфейсу, ${lang}. 1 з 7`, act: 'go', arg: '#/settings/language' }))}
    ${sectionHeader("Пам'ять")}
    ${group(`<p class="mem" aria-label="${esc(memText())}. 2 з 7">${esc(memText())}</p>`)}
    ${btn('Видалити всі завантаження', { style: 'destructive', disabled: none, hint: 'Немає завантажень', act: 'confirmDeleteAll', k: 'del-all' })}
    ${sectionHeader('Про Docudays')}
    ${group([
      simple('how', 'Що таке звукоопис', 'Що таке звукоопис. 4 з 7', 'go', '#/settings/how'),
      simple('fb', 'Відгук про застосунок', 'Відгук про застосунок (анонімно). Посилання. 5 з 7', 'stub', null, true),
      simple('about', 'Про застосунок', 'Про застосунок. 6 з 7', 'stub'),
      simple('a11y', 'Заява про доступність', 'Заява про доступність. Посилання. 7 з 7', 'stub', null, true),
    ].join(sep()))}
    ${sectionHeader('Прототип')}
    ${group(`<label class="toggle-row"><span>Озвучувати повідомлення</span><input type="checkbox" role="switch" data-change="speak" data-k="speak" ${store.speak ? 'checked' : ''}></label>`)}
    ${p('Повідомлення озвучує голос браузера (як VoiceOver, без тексту на екрані). Якщо користуєтеся справжнім скрінрідером — вимкніть, щоб не було подвійного читання. Потрібен український голос у системі.', true)}
    ${group(`<button type="button" class="opt" data-act="testVoice" data-k="testVoice" aria-label="Перевірити голос"><span>Перевірити голос</span></button>`)}
    ${p(voiceName() ? `Голос: ${voiceName()}` : 'Українського голосу в системі не знайдено — озвучення може не звучати. Додайте голос «Українська» у налаштуваннях системи.', true)}
  </div></div>`;
}
export function language() {
  const opts = ['Як на телефоні', 'Українська', 'English'];
  return `<div class="content"><h1 class="h-title" tabindex="-1" data-focus="1">Мова інтерфейсу</h1>
    ${group(opts.map((n, i) => {
      const sel = store.language === n;
      const lab = n + (i === 0 ? ', зараз українська' : '') + (sel ? ', вибрано' : '') + `. ${i + 1} з 3`;
      return (i ? sep() : '') + `<button type="button" class="opt" data-act="setLang" data-arg="${esc(n)}" data-k="lang-${i}" aria-label="${esc(lab)}"${n === 'English' ? ' lang="en"' : ''}><span>${esc(n)}</span>${sel ? icon('tick', 18, 'blue') : ''}</button>`;
    }).join(''))}
    ${p('Мова змінюється одразу. «Як на телефоні» — мова пристрою.', true)}</div>`;
}

// ---------- D · Підготовка до сеансу (sheet) ----------
export function prep() {
  const startsHall = !!store.prep.target;
  let mic;
  if (store.mic === 'notAsked') mic = btn('Дозволити мікрофон', { style: 'primary', act: 'prepMic', k: 'mic' });
  else if (store.mic === 'granted') mic = status('Мікрофон дозволено');
  else mic = status('Мікрофон заборонено. Його можна увімкнути в Налаштуваннях телефону');
  const sc = ui.soundCheck;
  let result = '';
  if (sc === 'asking') result = `<div class="stack">${heading('Ви почули голос у навушнику?', { level: 3, focus: true })}${btn('Так, чую', { act: 'soundYes', k: 'yes' })}${btn('Ні, не чую', { style: 'secondary', act: 'soundNo', k: 'no' })}</div>`;
  else if (sc === 'heard') result = status('Звук у навушниках перевірено');
  else if (sc === 'notHeard') result = `<div class="stack">${heading('Не чуєте голос? Спробуйте по черзі', { level: 3, focus: true })}
    ${step('1', 'Збільште гучність бічними кнопками телефону.')}${step('2', 'Вставте навушник до кінця. Бездротові — вимкніть і ввімкніть, і перевірте, що вони підключені до цього телефону.')}
    ${step('3', 'Спробуйте інший навушник або інші навушники.')}${p('Поки голос у навушнику не звучить, звукоопис ви не почуєте.', true)}
    ${btn('Перевірити звук ще раз', { style: 'secondary', act: 'soundAgain', k: 'again' })}</div>`;
  return `<div class="sheet-body"><div class="content stack">
    ${heading('Підготовка до сеансу')}
    ${p('Щоб звукоопис звучав у потрібному місці, потрібна синхронізація: після «Увімкнути звукоопис» телефон кілька секунд слухає фільм через мікрофон. Мікрофон працює лише під час синхронізації.')}
    ${mic}
    ${store.headphones ? player('prep') + result : status('Щоб перевірити звук, підключіть навушники. Підійде й один')}
    </div></div>
    <div class="sheet-foot">${btn(startsHall ? 'Почати синхронізацію' : 'Готово', { style: store.mic === 'notAsked' ? 'tinted' : 'primary', act: 'finishPrep', arg: startsHall ? '1' : '0', k: 'prep-done' })}</div>`;
}
