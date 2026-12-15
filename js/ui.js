// Спільний UI-стан (локальний для екранів) і навігація.
import { store } from './store.js';
import * as F from './format.js';

export const ui = {
  route: { name: 'catalog', params: {} },
  query: { catalog: '', downloaded: '' },
  section: { catalog: 'Усі фільми', downloaded: 'Усі фільми' },
  catalog: { phase: 'idle', gen: 0 },
  netError: false,
  versionIndex: 0,
  player: null,              // { key, playing, elapsed }
  soundCheck: 'idle',        // idle | asking | heard | notHeard
  deleted: false, freedMB: 0, // «Перегляд завершено»
  hint: null,
};

export const nav = { go: () => {}, back: () => {}, replace: () => {} };
export const go = (h) => nav.go(h);

export const filmHash = (id, cid) => `#/film/${encodeURIComponent(id)}${cid ? `?c=${encodeURIComponent(cid)}` : ''}`;
export const collectionHash = (cid) => `#/collection/${encodeURIComponent(cid)}`;

// Підтвердження видалення (S3)
export function confirmDeleteFilm(id, long = false) {
  const f = store.film(id);
  store.openDialog({
    title: long ? `Видалити звукоопис «${f.title}»?` : 'Видалити звукоопис?',
    message: long ? `Звільнить ${f.mb} МБ. Завантажити можна знову, коли буде інтернет` : `Звільнить ${f.mb} МБ. Завантажити можна знову`,
    buttons: [{ label: 'Видалити звукоопис', destructive: true, fn: () => store.delete(id) }, { label: 'Скасувати', cancel: true }],
  });
}
export function confirmDeleteCollection(cid, long = false) {
  const c = store.collection(cid);
  const mb = store.filmsOf(c).filter((f) => ['downloaded', 'updateAvailable', 'updating'].includes(store.state(f.id).t)).reduce((a, f) => a + f.mb, 0);
  store.openDialog({
    title: long ? `Видалити звукоописи добірки «${c.title}»?` : 'Видалити звукоописи добірки?',
    message: long ? `Звільнить ${mb} МБ. Завантажити можна знову, коли буде інтернет` : `Звільнить ${mb} МБ. Завантажити можна знову`,
    buttons: [{ label: 'Видалити звукоописи добірки', destructive: true, fn: () => store.deleteCollection(c) }, { label: 'Скасувати', cancel: true }],
  });
}

// Дії рядків (ротор «Дії» у SwiftUI → контекстне меню / довге натискання у вебі)
export function filmRowActions(id, longConfirm = true) {
  const s = store.state(id), a = [];
  if (['downloaded', 'updateAvailable', 'updating'].includes(s.t)) {
    a.push({ name: 'Увімкнути звукоопис', fn: () => store.requestSync({ type: 'film', id }) });
    a.push({ name: 'Видалити звукоопис', fn: () => confirmDeleteFilm(id, longConfirm) });
  } else if (!['downloading', 'updating'].includes(s.t) && s.t !== 'unavailable') {
    a.push({ name: 'Завантажити звукоопис', fn: () => store.download(id) });
  }
  return a;
}
export function collectionRowActions(cid, longConfirm = true) {
  const c = store.collection(cid), n = store.readyCount(c), a = [];
  if (n > 0) a.push({ name: 'Увімкнути звукоопис', fn: () => store.requestSync(store.collectionStartTarget(cid)) });
  if (n < c.filmIDs.length) a.push({ name: 'Завантажити всі фільми добірки', fn: () => store.downloadAll(c) });
  if (n > 0) a.push({ name: 'Видалити звукоописи добірки', fn: () => confirmDeleteCollection(cid, longConfirm) });
  return a;
}
export function collectionFilmRowActions(fid, cid) {
  const s = store.state(fid);
  if (['downloaded', 'updateAvailable', 'updating'].includes(s.t)) return [{ name: 'Видалити звукоопис', fn: () => confirmDeleteFilm(fid, true) }];
  if (['downloading', 'updating'].includes(s.t)) return [];
  return [{ name: 'Завантажити всю добірку', fn: () => store.downloadAll(store.collection(cid)) }];
}
export const _F = F;
