// Стан застосунку — порт AppStore.swift. Мок-логіка: завантаження, зал, синхронізація, переривання.
import { FILMS } from './data.js';
import * as F from './format.js';
import { playSignal, speak } from './audio.js';

const ls = {
  get: (k) => { try { return localStorage.getItem('dd.' + k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem('dd.' + k, v); } catch { /* приватний режим */ } },
  del: (k) => { try { localStorage.removeItem('dd.' + k); } catch { /* ігноруємо */ } },
};

// Пробний фільм: завжди доступний онлайн, звукоопис до нього людина завантажує сама. Назва й посилання — заглушка.
export const DEMO_ID = 'Пробний фільм';
export const DEMO_FILM = {
  id: DEMO_ID, title: 'Пробний фільм', kind: 'Короткий метр', director: '—', country: 'Україна', language: 'українська', version: 'оригінальна',
  credits: "Звукоопис: команда «Чути кіно», голос Ірина Лук'яненко",
  summary: 'Опис фільму з’явиться, коли оберемо пробний фільм.',
  minutes: 10, mb: 5, year: 2025, versions: [], site: null, demo: true,
  // коротка адреса, яку легко сказати й набрати на комп'ютері (заглушка)
  shortUrl: 'docudays.ua/probny', shortUrlVoice: 'docudays крапка ua, скісна риска, probny',
};
export const ALL_FILMS = [...FILMS, DEMO_FILM].sort((a, b) => F.uk.compare(a.title, b.title));
export const TOTAL = ALL_FILMS.length;
export const NEW_COLLECTION_FILM = 'Розстріляний: історія чоловіка, який проривався додому';
export const AUTO_NEXT = 10;

const COLLECTIONS = () => [
  { id: 'Короткий метр, блок 2', title: 'Короткий метр, блок 2', filmIDs: ['Бій', 'В очікуванні', 'Паром Пливе', 'По батькові', 'Нескорені: Голоси ветеранів та їхніх партнерок'], durationText: '1 год 33 хв', durationVoice: '1 година 33 хвилини', mb: 46 },
  { id: 'Докуклуб: Свідчення', title: 'Докуклуб: Свідчення', filmIDs: ['Буча. Яблунська', 'Коли вода кричить', 'Тиша лиманів'], durationText: '3 год 17 хв', durationVoice: '3 години 17 хвилин', mb: 97 },
];

export const INTERRUPTIONS = ['headphones', 'call', 'siri', 'alarm', 'otherApp', 'user'];
export const INT_TITLE = { headphones: "навушники від'єднано", call: 'дзвінок', siri: 'Siri', alarm: 'будильник або таймер', otherApp: 'звук іншого застосунку', user: 'звук вимкнено вами' };

export const SYNC_SCENARIOS = ['Фільм знайдено', 'Помилка синхронізації', 'Надто шумно', "Немає зв'язку (TBD)"];

const isReady = (s) => s.t === 'downloaded' || s.t === 'updateAvailable' || s.t === 'updating';
const isActive = (s) => s.t === 'downloading' || s.t === 'updating';
export const st = {
  notDownloaded: () => ({ t: 'notDownloaded' }),
  downloading: (p) => ({ t: 'downloading', p }),
  failed: (p) => ({ t: 'failed', p }),
  noSpace: () => ({ t: 'noSpace' }),
  downloaded: () => ({ t: 'downloaded' }),
  updateAvailable: (mb) => ({ t: 'updateAvailable', mb }),
  updating: (p) => ({ t: 'updating', p }),
  unavailable: () => ({ t: 'unavailable' }),
};
export { isReady, isActive };
const progressOf = (s) => (['downloading', 'failed', 'updating'].includes(s.t) ? s.p : null);
export { progressOf };

class Store {
  constructor() {
    this.listeners = new Set();
    this.films = ALL_FILMS;
    this.collections = COLLECTIONS();
    this.states = {};
    this.collectionUpdated = new Set();
    this.downloadedOrder = [];
    this.onboarded = ls.get('onboarded') === '1';
    this.hallPrepSeen = ls.get('hallPrepSeen') === '1';
    this.playingHintHeard = ls.get('playingHintHeard') === '1';
    this.recent = { items: [], collectionFilm: {} };
    try { const r = JSON.parse(ls.get('recent') || 'null'); if (r) this.recent = r; } catch { /* ігноруємо */ }
    this.hall = null;
    this.dialog = null;        // системний alert: {id,title,message,buttons}
    this.prep = null;          // картка «Підготовка до сеансу»: {target}
    this.showTestPanel = false;
    this.focusDownloadsTop = false;
    this.hallReturn = '#/downloaded';
    // середовище (Тест-панель)
    this._online = true;
    this.freeSpaceMB = 2048;
    this.mic = 'notAsked';
    this._headphones = true;
    this.unmuteWillFail = false;
    this.hallNeedsInternet = false;
    this.failNextDownload = false;
    this.catalogLoadSeconds = 1.5;
    this.syncScenario = SYNC_SCENARIOS[0];
    this.language = 'Українська';
    this.speak = true;
    this.testButtonVisible = true;
    this.batchIDs = new Set();
    this.collectionDownloads = new Set();
    this.log = [];
    this.viewFilm = null; this.lastBucket = 0;
    this.hallSecondAcc = 0;
    this.hallTask = { cancelled: true };
    this.pulseTask = { cancelled: true };
    // стартові дані
    // добірка «Короткий метр, блок 2» завантажена цілком
    for (const id of ['2000 метрів до Андріївки', 'Бій', 'В очікуванні', 'Паром Пливе', 'По батькові', 'Нескорені: Голоси ветеранів та їхніх партнерок']) { this.states[id] = st.downloaded(); this.downloadedOrder.push(id); }
    this.states['Стрічка часу'] = st.updateAvailable(12);
    this.downloadedOrder.push('Стрічка часу');
    this.announcer = () => {};
    setInterval(() => this.tick(), 300);
  }

  // --- підписка ---
  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { this.listeners.forEach((f) => f()); }
  persist() {
    ls.set('onboarded', this.onboarded ? '1' : '0');
    ls.set('hallPrepSeen', this.hallPrepSeen ? '1' : '0');
    ls.set('playingHintHeard', this.playingHintHeard ? '1' : '0');
    ls.set('recent', JSON.stringify(this.recent));
  }

  // --- журнал, оголошення, сигнали ---
  pushLog(line) {
    const t = new Date().toLocaleTimeString('uk-UA');
    this.log.unshift(`${t}  ${line}`);
    if (this.log.length > 60) this.log.pop();
  }
  announce(text) { this.pushLog(`🗣 «${text}»`); this.announcer(text); speak(text); }
  signal(name) { playSignal(name, this.hall != null && !this.headphones, (l) => this.pushLog(l)); }

  // --- доступ до даних ---
  film(id) { return this.films.find((f) => f.id === id) || this.films[0]; }
  collection(id) { return this.collections.find((c) => c.id === id) || this.collections[0]; }
  state(id) { return this.states[id] || st.notDownloaded(); }
  filmsOf(c) { return c.filmIDs.map((i) => this.film(i)); }
  readyCount(c) { return c.filmIDs.filter((i) => isReady(this.state(i))).length; }
  get downloadedFilms() { return this.downloadedOrder.filter((id) => isReady(this.state(id)) || this.state(id).t === 'unavailable').map((i) => this.film(i)); }
  get downloadedCollections() { return this.collections.filter((c) => this.readyCount(c) > 0); }
  get usedMB() { return this.films.filter((f) => isReady(this.state(f.id))).reduce((a, f) => a + f.mb, 0); }
  catalogIndex(id) { return this.films.findIndex((f) => f.id === id) + 1; }
  collectionsWith(fid) { return this.collections.filter((c) => c.filmIDs.includes(fid)); }

  statusVoice(id) {
    const s = this.state(id);
    switch (s.t) {
      case 'notDownloaded': return 'не завантажено';
      case 'downloading': return `завантажується, ${F.percent(s.p)}`;
      case 'failed': return 'не вдалося завантажити';
      case 'noSpace': return 'немає місця';
      case 'downloaded': return 'завантажено';
      case 'updateAvailable': return 'доступне оновлення';
      case 'updating': return `оновлюється, ${F.percent(s.p)}`;
      default: return 'більше недоступний';
    }
  }
  collectionStatusVoice(c) {
    const n = this.readyCount(c), total = c.filmIDs.length;
    if (c.filmIDs.some((i) => isActive(this.state(i)))) return `завантажується, ${n} з ${total}`;
    if (n === 0) return 'не завантажено';
    if (n === total) return 'завантажено';
    return `завантажено ${n} з ${total}`;
  }
  filmVoiceLabel(id, index, total) {
    const f = this.film(id), s = this.state(id);
    const status = (s.t === 'updateAvailable' || s.t === 'unavailable') ? this.statusVoice(id) : 'звукоопис ' + this.statusVoice(id);
    let r = `${f.title}, ${f.kind.toLowerCase()}, ${F.voice(f.minutes)}, ${status}`;
    if (index != null && total != null) r += `, ${index} з ${total}`;
    return r;
  }
  collectionVoiceLabel(c, index, total) {
    let r = `Добірка, ${c.title}, ${F.films(c.filmIDs.length)}, ${c.durationVoice}, ${this.collectionStatusVoice(c)}`;
    if (index != null && total != null) r += `, ${index} з ${total}`;
    return r;
  }

  // --- середовище ---
  get online() { return this._online; }
  set online(v) { const old = this._online; this._online = v; if (!v && old) this.failActive(); this.emit(); }
  get headphones() { return this._headphones; }
  set headphones(v) {
    const old = this._headphones; this._headphones = v;
    if (!v && old) this.headphonesUnplugged();
    else if (v && !old) this.headphonesPluggedBack();
    this.emit();
  }

  // --- завантаження ---
  download(id, announceStart = true) {
    const f = this.film(id), s = this.state(id);
    if (['downloading', 'updating', 'downloaded'].includes(s.t)) return;
    if (this.freeSpaceMB < f.mb) { this.states[id] = st.noSpace(); this.signal('problem'); this.announce('Немає місця. Видаліть переглянуті фільми'); this.emit(); return; }
    const start = progressOf(s) ?? 0;
    if (!this.online) { this.states[id] = st.failed(start); this.signal('problem'); this.emit(); return; }
    this.states[id] = st.downloading(start);
    this.batchIDs.add(id);
    if (!this.downloadedOrder.includes(id)) this.downloadedOrder.unshift(id);
    if (announceStart) this.announce(`Завантаження почалося, ${f.mb} МБ`);
    this.emit();
  }
  downloadAll(c) {
    const need = this.filmsOf(c).filter((f) => !isReady(this.state(f.id))).reduce((a, f) => a + f.mb, 0);
    if (this.freeSpaceMB < need) {
      for (const f of this.filmsOf(c)) if (!isReady(this.state(f.id))) this.states[f.id] = st.noSpace();
      this.signal('problem'); this.announce('Немає місця. Видаліть переглянуті фільми'); this.emit(); return;
    }
    this.collectionDownloads.add(c.id);
    if (this.readyCount(c) === 0) this.announce(`Завантажую добірку. 0 з ${c.filmIDs.length}`);
    for (const f of this.filmsOf(c)) if (!isReady(this.state(f.id))) this.download(f.id, false);
  }
  downloadTarget(t) { if (t.type === 'film') this.download(t.id); else this.downloadAll(this.collection(t.id)); }
  cancelDownload(id) {
    if (this.state(id).t === 'updating') { this.states[id] = st.updateAvailable(12); this.emit(); return; }
    this.states[id] = st.notDownloaded();
    this.downloadedOrder = this.downloadedOrder.filter((x) => x !== id);
    this.collectionDownloads = new Set([...this.collectionDownloads].filter((cid) => this.collection(cid).filmIDs.some((i) => isActive(this.state(i)))));
    this.emit();
  }
  update(id) { if (this.state(id).t !== 'updateAvailable') return; this.states[id] = st.updating(0); this.batchIDs.add(id); this.emit(); }
  delete(id) {
    const mb = this.film(id).mb;
    this.states[id] = st.notDownloaded();
    this.downloadedOrder = this.downloadedOrder.filter((x) => x !== id);
    this.freeSpaceMB += mb;
    this.announce(`Звукоопис видалено. Звільнено ${mb} МБ`);
    this.emit();
    return mb;
  }
  deleteCollection(c) {
    let mb = 0;
    for (const f of this.filmsOf(c)) if (isReady(this.state(f.id))) { mb += f.mb; this.states[f.id] = st.notDownloaded(); this.downloadedOrder = this.downloadedOrder.filter((x) => x !== f.id); }
    this.freeSpaceMB += mb;
    this.announce(`Звукоописи добірки видалено. Звільнено ${mb} МБ`);
    this.emit();
  }
  deleteAll() {
    const mb = this.usedMB;
    for (const f of this.films) { const s = this.state(f.id); if (isReady(s) || progressOf(s) != null) this.states[f.id] = st.notDownloaded(); }
    this.downloadedOrder = [];
    this.freeSpaceMB += mb;
    this.announce(`Усі завантаження видалено. Звільнено ${mb} МБ`);
    this.emit();
  }
  retry(id) { if (this.state(id).t === 'noSpace') this.states[id] = st.notDownloaded(); this.download(id); }

  get downloadSummary() {
    let total = 0, done = 0, pending = 0, sum = 0;
    for (const id of this.batchIDs) {
      const s = this.state(id);
      if (s.t === 'downloading' || s.t === 'updating') { total++; pending++; sum += s.p; }
      else if (s.t === 'downloaded') { total++; done++; sum += 1; }
    }
    return pending > 0 ? { total, done, progress: sum / total } : null;
  }

  tick() {
    let changed = false;
    for (const [id, s] of Object.entries(this.states)) {
      if (s.t === 'downloading') {
        changed = true;
        if (this.failNextDownload && s.p >= 0.4) { this.failNextDownload = false; this.states[id] = st.failed(s.p); this.signal('problem'); this.announce('Не вдалося завантажити. Перевірте інтернет і спробуйте ще раз'); continue; }
        const np = Math.min(1, s.p + 0.05);
        if (np >= 1) this.finishDownload(id); else { this.states[id] = st.downloading(np); this.progressAnnounce(id, np, 'Завантажується'); }
      } else if (s.t === 'updating') {
        changed = true;
        const np = Math.min(1, s.p + 0.07);
        if (np >= 1) { this.states[id] = st.downloaded(); this.signal('success'); this.announce('Звукоопис оновлено. Фільм доступний офлайн'); }
        else { this.states[id] = st.updating(np); this.progressAnnounce(id, np, 'Оновлюється'); }
      }
    }
    if (this.batchIDs.size && !this.downloadSummary) { this.batchIDs = new Set(); changed = true; }
    const h = this.hall;
    if (h && h.phase === 'playing' && !h.filmEnded && !h.techError) {
      this.hallSecondAcc += 0.3;
      if (this.hallSecondAcc >= 1) {
        this.hallSecondAcc -= 1;
        if (h.isPaused) h.pausedFor++;
        else if (h.position < this.currentFilm(h).minutes * 60) h.position++;
        changed = true;
      }
    }
    if (changed) this.emit();
  }
  progressAnnounce(id, p, word) {
    if (this.viewFilm !== id) return;
    const b = Math.floor(p * 4);
    if (b > this.lastBucket && b >= 1 && b <= 3) this.announce(`${word}, ${b * 25}%`);
    this.lastBucket = b;
  }
  finishDownload(id) {
    this.states[id] = st.downloaded();
    this.freeSpaceMB -= this.film(id).mb;
    const cid = [...this.collectionDownloads].find((c) => this.collection(c).filmIDs.includes(id));
    if (cid) {
      const c = this.collection(cid), n = this.readyCount(c), total = c.filmIDs.length;
      if (n === 1) this.signal('success');
            if (n === total) { this.collectionDownloads.delete(cid); this.announce('Добірку завантажено'); this.snacker?.('Добірку завантажено'); this.offerPrepAfterDownload(); }
      return;
    }
    this.signal('success');
    this.announce('Звукоопис завантажено. Фільм доступний офлайн');
    this.snacker?.('Звукоопис завантажено');
    this.offerPrepAfterDownload();
  }
  offerPrepAfterDownload() {
    if (this.hallPrepSeen || this.prep) return;
    setTimeout(() => {
      if (this.hallPrepSeen || this.prep || this.hall || this.showTestPanel || this.dialog) return;
      this.prep = { target: null }; this.emit();
    }, 3000);
  }
  failActive() {
    let any = false;
    for (const [id, s] of Object.entries(this.states)) if (s.t === 'downloading') { this.states[id] = st.failed(s.p); any = true; }
    if (any) { this.signal('problem'); this.announce('Не вдалося завантажити. Перевірте інтернет і спробуйте ще раз'); }
  }
  simulateCollectionUpdate(cid) {
    const c = this.collection(cid);
    if (!c.filmIDs.includes(NEW_COLLECTION_FILM)) c.filmIDs.push(NEW_COLLECTION_FILM);
    this.collectionUpdated.add(cid);
    this.emit();
  }

  // --- запуск залу ---
  targetReady(t) { return t.type === 'film' ? isReady(this.state(t.id)) : this.readyCount(this.collection(t.id)) > 0; }
  targetMB(t) {
    if (t.type === 'film') return this.film(t.id).mb;
    return this.filmsOf(this.collection(t.id)).filter((f) => !isReady(this.state(f.id))).reduce((a, f) => a + f.mb, 0);
  }
  targetTitle(t) { return t.type === 'film' ? this.film(t.id).title : this.collection(t.id).title; }
  collectionStartTarget(cid) {
    const n = this.collection(cid).filmIDs.length, r = this.recent.collectionFilm[cid];
    return { type: 'collection', id: cid, start: r != null ? Math.min(r, n - 1) : 0 };
  }

  openDialog(d) { this.dialog = { id: Math.random().toString(36).slice(2), ...d }; this.emit(); }
  closeDialog() { this.dialog = null; this.emit(); }

  requestSync(target) {
    const T = target;
    if (!this.targetReady(T)) {
      this.openDialog({ title: 'Спершу завантажте звукоопис', message: `Розмір: ${this.targetMB(T)} МБ`, buttons: [
        { label: 'Завантажити', fn: () => this.downloadTarget(T) }, { label: 'Скасувати', cancel: true }] });
      return;
    }
    if (T.type === 'collection' && this.readyCount(this.collection(T.id)) < this.collection(T.id).filmIDs.length) {
      const c = this.collection(T.id);
      this.openDialog({ title: `Завантажено ${this.readyCount(c)} з ${c.filmIDs.length} фільмів добірки`,
        message: `Звукоопис вмикається, коли завантажено всю добірку. Завантажити решту: ${this.targetMB(T)} МБ`,
        buttons: [{ label: 'Завантажити решту', fn: () => this.downloadTarget(T) }, { label: 'Скасувати', cancel: true }] });
      return;
    }
    if (!this.hallPrepSeen && this.mic === 'notAsked') { this.prep = { target: T }; this.emit(); return; }
    if (!this.headphones) {
      this.openDialog({ title: 'Підключіть навушники', message: 'Голос звучить лише в навушнику, щоб не заважати іншим', buttons: [
        { label: 'Підключено', fn: () => this.requestSync(T) }, { label: 'Скасувати', cancel: true }] });
      return;
    }
    if (this.mic === 'granted') { this.startHall(T); return; }
    if (this.mic === 'denied') { this.micDeniedDialog(); return; }
    // Мок системного запиту мікрофона (у вебі реального мікрофона немає)
    this.openDialog({ title: '«Docudays» хоче використовувати мікрофон', message: 'Мікрофон потрібен лише для синхронізації зі звуком фільму. (Прототип: мікрофон не використовується.)', buttons: [
      { label: 'Дозволити', fn: () => { this.mic = 'granted'; this.startHall(T); } },
      { label: 'Не дозволяти', cancel: true, fn: () => { this.mic = 'denied'; this.micDeniedDialog(); } }] });
  }
  micDeniedDialog() {
    this.openDialog({ title: 'Мікрофон вимкнено', message: 'Увімкніть його в Налаштуваннях, щоб телефон почув фільм', buttons: [
      { label: 'Відкрити Налаштування', fn: () => { this.mic = 'notAsked'; this.announce('У прототипі налаштування телефону не відкриваються. Мікрофон можна змінити в Тест-панелі'); } },
      { label: 'Скасувати', cancel: true }] });
  }
  finishPrep(start) {
    const t = this.prep?.target;
    this.hallPrepSeen = true; this.persist();
    this.prep = null; this.emit();
    if (start && t) setTimeout(() => this.requestSync(t), 400);
  }

  markRecent(t) {
    const k = (t.type === 'film' ? 'f:' : 'c:') + t.id;
    this.recent.items = this.recent.items.filter((x) => x !== k);
    this.recent.items.unshift(k);
    this.persist();
  }

  // --- зал ---
  currentFilm(h) {
    if (h.target.type === 'film') return this.film(h.target.id);
    const ids = this.collection(h.target.id).filmIDs;
    return this.film(ids[Math.min(h.filmIndex, ids.length - 1)]);
  }
  currentFilmReady(h) { return isReady(this.state(this.currentFilm(h).id)); }
  positionText(pos, h) { const tot = this.currentFilm(h).minutes * 60; return `минуло ${F.clock(pos)}, лишилося ${F.clock(Math.max(0, tot - pos))}`; }
  positionParts(pos, h) { const tot = this.currentFilm(h).minutes * 60; return { past: F.clock(pos), left: F.clock(Math.max(0, tot - pos)), pct: Math.max(0, Math.min(100, (pos / tot) * 100)) }; }
  positionVoice(pos, h) {
    const tot = this.currentFilm(h).minutes * 60, left = Math.max(0, tot - pos);
    const span = (sec, up) => { // хвилини: минуле округлюємо вниз, лишок — вгору; секунди лише в останню хвилину
      if (sec < 60) return `${Math.round(sec)} ${F.plural(Math.round(sec), 'секунда', 'секунди', 'секунд')}`;
      return F.voice(up ? Math.ceil(sec / 60) : Math.floor(sec / 60));
    };
    if (pos < 60) return `щойно почалось, лишилося ${span(left, true)}`;
    return `минуло ${span(pos, false)}, лишилося ${span(left, true)}`;
  }
  isMuted(h = this.hall) { return h.muteCauses.length > 0; }
  mutedBy(h = this.hall) { return INTERRUPTIONS.find((c) => h.muteCauses.includes(c)) || null; }
  needsUnmute(h = this.hall) { return this.isMuted(h) || h.unmuteFailed; }

  setHall(h) {
    this.hall = h;
    this.hallChanged();
    this.emit();
  }
  hallChanged() {
    const h = this.hall;
    if (h && h.phase !== 'finished' && h.target.type === 'collection') {
      const cid = h.target.id;
      const i = h.filmEnded ? Math.min(h.filmIndex + 1, this.collection(cid).filmIDs.length - 1) : h.filmIndex;
      if (this.recent.collectionFilm[cid] !== i) { this.recent.collectionFilm[cid] = i; this.persist(); }
    }
  }

  startHall(target) {
    const s = { target, phase: 'sync', syncStatus: 'listening', filmIndex: target.type === 'collection' ? (target.start || 0) : 0,
      position: 0, isPaused: false, muteCauses: [], unmuteFailed: false, filmEnded: false, nextCountdown: null, pausedFor: 0, endedEarly: false };
    if (target.type === 'film') s.position = Math.min(11 * 60, this.film(target.id).minutes * 20);
    s.position = Math.min(s.position, this.currentFilm(s).minutes * 60 - 60);
    this.hall = s;
    this.markRecent(target);
    this.hallChanged();
    this.hallStarted?.();
    this.emit();
    this.runSync(this.syncScenario);
  }

  cancelHallTask() { this.hallTask.cancelled = true; }
  newHallTask() { this.cancelHallTask(); this.hallTask = { cancelled: false }; return this.hallTask; }
  wait(sec, tok) { return new Promise((r) => setTimeout(() => r(!tok.cancelled), sec * 1000)); }

  async runSync(scenario) {
    const tok = this.newHallTask();
    this.startPulse();
    if (!(await this.wait(3, tok))) return;
    const h = this.hall; if (!h) return;
    switch (scenario) {
      case SYNC_SCENARIOS[0]: await this.syncFound(tok); return;
      case SYNC_SCENARIOS[1]: h.syncStatus = 'syncError'; this.stopPulse(); this.signal('problem'); this.emit(); return;
      case SYNC_SCENARIOS[2]: h.syncStatus = 'tooNoisy'; this.emit(); break;
      default: h.syncStatus = 'noConnection'; this.emit();
    }
    if (!(await this.wait(10, tok))) return;
    await this.syncFound(tok);
  }
  async syncFound(tok) {
    if (!this.hall) return;
    this.hall.syncStatus = 'found';
    this.stopPulse();
    this.signal('success');
    this.emit();
    if (!(await this.wait(2.5, tok)) || !this.hall) return;
    const h = this.hall;
    if (h.pausedFor > 0) { h.position = Math.min(h.position + h.pausedFor, this.currentFilm(h).minutes * 60 - 60); h.pausedFor = 0; }
    h.phase = 'playing';
    this.hallChanged();
    this.emit();
    // Голос лише після ручної синхронізації: людина чекає відповіді. Коротко, щоб не відсувати звукоопис; час — на екрані
    if (h.manualSync) { h.manualSync = false; setTimeout(() => this.announce('Синхронізовано'), 400); }
  }
  startPulse() {
    this.pulseTask.cancelled = true;
    const tok = { cancelled: false }; this.pulseTask = tok;
    const loop = async () => {
      while (!tok.cancelled) {
        if (!(await this.wait(30, tok))) return;
        const h = this.hall;
        if (!h || h.phase !== 'sync' || h.syncStatus === 'found') return;
        this.signal('pulse');
      }
    };
    loop();
  }
  stopPulse() { this.pulseTask.cancelled = true; }

  pause() {
    const h = this.hall;
    if (!h || h.phase !== 'playing' || h.isPaused) return;
    this.cancelHallTask();
    h.nextCountdown = null; h.isPaused = true;
    this.clearMute();
    this.emit();
  }
  resume() {
    const h = this.hall;
    if (!h || h.phase !== 'playing' || !h.isPaused) return;
    h.speaker = !this.headphones;
    h.isPaused = false; h.pausedFor = 0; this.emit();
  }
  mute(cause) {
    const h = this.hall;
    if (!h || h.phase !== 'playing' || h.isPaused || h.filmEnded) return;
    if (!h.muteCauses.includes(cause)) h.muteCauses.push(cause);
    h.unmuteFailed = false;
    this.pushLog(`🔇 Без звуку: ${INT_TITLE[cause]}`);
    if (cause === 'headphones') this.signal('vibrate');
    this.emit();
  }
  interruptionEnded(cause) {
    const h = this.hall;
    if (!h || !h.muteCauses.includes(cause)) return;
    h.muteCauses = h.muteCauses.filter((c) => c !== cause);
    if (!h.muteCauses.length) this.attemptUnmute();
    this.emit();
  }
  attemptUnmute() {
    if (this.unmuteWillFail) this.failUnmute();
    else { this.hall.unmuteFailed = false; this.pushLog('🔊 Звук повернувся сам'); this.signal('successQuiet'); }
  }
  failUnmute() {
    this.hall.unmuteFailed = true;
    this.pushLog('🔇 Звук не повернувся сам');
    this.signal('problem');
    this.announce('Звук не повернувся. Натисніть «Увімкнути звук»');
  }
  unmute() {
    const h = this.hall;
    if (!h || h.phase !== 'playing' || !this.needsUnmute(h)) return;
    // без навушників звук іде з динаміка телефону (людина сама так вирішила)
    h.speaker = !this.headphones;
    h.muteCauses = []; h.unmuteFailed = false;
    this.pushLog('🔊 Звук увімкнено вручну');
    this.signal('successQuiet');
    this.emit();
  }
  endInterruptions() {
    const h = this.hall;
    if (!h || !this.isMuted(h)) return;
    const others = h.muteCauses.filter((c) => c !== 'headphones');
    if (!others.length) return;
    h.muteCauses = h.muteCauses.filter((c) => c === 'headphones');
    if (!h.muteCauses.length) this.attemptUnmute();
    this.emit();
  }
  interruptionEndedSilently() {
    const h = this.hall;
    if (!h || !this.isMuted(h)) return;
    h.muteCauses = h.muteCauses.filter((c) => c === 'headphones');
    if (!h.muteCauses.length) this.failUnmute();
    this.emit();
  }
  clearMute() { if (this.hall) { this.hall.muteCauses = []; this.hall.unmuteFailed = false; } }

  // Технічна помилка під час перегляду: звукоопис зупинено, час не йде
  hallTechError() {
    const h = this.hall;
    if (!h || h.phase !== 'playing') return;
    this.cancelHallTask(); h.techError = true; h.isPaused = false;
    this.signal('problem'); this.announce('Сталася технічна помилка. Звукоопис зупинено');
    this.emit();
  }
  resyncInPlace() {
    const h = this.hall;
    if (!h || h.phase !== 'playing' || !this.headphones) return;
    h.techError = false;
    this.cancelHallTask();
    h.nextCountdown = null; h.isPaused = false;
    h.muteCauses = h.muteCauses.filter((c) => c !== 'user');
    h.unmuteFailed = false;
    h.phase = 'sync'; h.syncStatus = 'listening'; h.manualSync = true;
    this.emit();
    this.runSync(this.syncScenario);
  }
  restartSync() {
    const h = this.hall;
    if (!h || h.phase !== 'sync' || !(h.syncStatus === 'syncError' || h.syncStatus === 'noHeadphones') || !this.headphones) return;
    h.syncStatus = 'listening'; h.manualSync = true; this.emit();
    this.runSync(SYNC_SCENARIOS[0]);
  }
  headphonesUnplugged() {
    const h = this.hall;
    if (h?.phase === 'sync') {
      this.cancelHallTask(); this.stopPulse();
      h.syncStatus = 'noHeadphones';
      this.signal('vibrate');
      return;
    }
    if (!h || h.phase !== 'playing') return;
    if (h.isPaused) { this.signal('vibrate'); return; }
    this.mute('headphones');
  }
  headphonesPluggedBack() {
    const h = this.hall;
    if (h) h.speaker = false;
    if (h?.phase === 'sync') {
      if (h.syncStatus === 'noHeadphones') this.announce('Навушники підключено. Щоб почати, натисніть «Синхронізувати знову»');
      return;
    }
    if (h?.phase === 'playing' && h.isPaused) this.announce('Навушники підключено. Щоб продовжити, натисніть «Продовжити»');
    this.interruptionEnded('headphones');
  }

  finishCurrentFilm() {
    const h = this.hall; if (!h) return;
    this.clearMute();
    if (h.target.type === 'collection') {
      const c = this.collection(h.target.id);
      if (h.filmIndex + 1 < c.filmIDs.length) {
        h.filmEnded = true;
        this.signal('finish');
        const next = this.film(c.filmIDs[h.filmIndex + 1]).title;
        this.announce(`Фільм ${h.filmIndex + 1} з ${c.filmIDs.length} завершено. Через ${AUTO_NEXT} секунд сам почнеться «${next}». Щоб перейти зараз, натисніть «Наступний фільм»`);
        this.startAutoNext();
        this.hallChanged(); this.emit();
        return;
      }
    }
    h.phase = 'finished';
    if (h.target.type === 'collection') delete this.recent.collectionFilm[h.target.id];
    this.signal('finish');
    this.persist();
    this.emit();
  }
  async startAutoNext() {
    const tok = this.newHallTask();
    this.hall.nextCountdown = AUTO_NEXT;
    while (true) {
      if (!(await this.wait(1, tok))) return;
      const h = this.hall;
      if (!h || h.nextCountdown == null) return;
      if (h.nextCountdown <= 1) { this.jumpToCollectionFilm(h.filmIndex + 1); return; }
      h.nextCountdown--; this.emit();
    }
  }
  cancelAutoNext() { if (this.hall) this.hall.nextCountdown = null; this.cancelHallTask(); this.emit(); }
  jumpToCollectionFilm(i) {
    const h = this.hall;
    if (!h || h.target.type !== 'collection') return;
    const c = this.collection(h.target.id);
    if (i < 0 || i >= c.filmIDs.length) return;
    h.filmIndex = i; h.filmEnded = false; h.nextCountdown = null; h.position = 0;
    this.clearMute();
    h.phase = 'sync'; h.syncStatus = 'listening';
    this.hallChanged();
    const f = this.film(c.filmIDs[i]);
    this.announce(`Фільм «${f.title}» ${i + 1} з ${c.filmIDs.length} в добірці${isReady(this.state(f.id)) ? '' : '. Звукопису немає: фільм не завантажено'}`);
    this.emit();
    this.runSync(SYNC_SCENARIOS[0]);
  }
  interruptSession() { this.leaveHall("Мікрофон вимкнено. Щоб продовжити, увімкніть звукоопис: фільм — першим у «Завантажених»"); }
  leaveHall(reason) {
    if (!this.hall) return;
    this.closeHall();
    this.showDownloads?.();
    this.announce(reason);
  }
  closeHall() {
    this.cancelHallTask(); this.stopPulse();
    this.hall = null;
    this.hallClosed?.();
    this.emit();
  }
  endSession() {
    const h = this.hall; if (!h) return;
    this.cancelHallTask(); this.stopPulse();
    h.endedEarly = h.phase !== 'finished';
    h.phase = 'finished'; h.isPaused = false;
    this.clearMute();
    this.emit();
  }

  resetAll() {
    this.closeHall();
    this.states = {}; this.downloadedOrder = []; this.batchIDs = new Set(); this.collections = COLLECTIONS();
    this.collectionUpdated = new Set(); this.recent = { items: [], collectionFilm: {} };
    this._online = true; this.freeSpaceMB = 2048; this.mic = 'notAsked'; this._headphones = true;
    this.testButtonVisible = true; this.collectionDownloads = new Set();
    this.onboarded = false; this.hallPrepSeen = false; this.playingHintHeard = false;
    this.persist();
    this.emit();
  }
}

export const store = new Store();
