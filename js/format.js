// Форматування — порт Fmt (Models.swift) і B_Search (B_Search.swift).
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function plural(n, one, few, many) {
  const n10 = n % 10, n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && !(n100 >= 12 && n100 <= 14)) return few;
  return many;
}
export const short = (m) => (m >= 60 ? `${Math.floor(m / 60)} год ${m % 60} хв` : `${m} хв`);
export function voice(m) {
  const h = Math.floor(m / 60), mm = m % 60, parts = [];
  if (h > 0) parts.push(`${h} ${plural(h, 'година', 'години', 'годин')}`);
  if (mm > 0 || h === 0) parts.push(`${mm} ${plural(mm, 'хвилина', 'хвилини', 'хвилин')}`);
  return parts.join(' ');
}
// «12 хвилин 36 секунд» для голосу (секунди округлено до цілих)
export function voiceSec(sec) {
  sec = Math.round(sec);
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), x = sec % 60, parts = [];
  if (h) parts.push(`${h} ${plural(h, 'година', 'години', 'годин')}`);
  if (m) parts.push(`${m} ${plural(m, 'хвилина', 'хвилини', 'хвилин')}`);
  if (x || !parts.length) parts.push(`${x} ${plural(x, 'секунда', 'секунди', 'секунд')}`);
  return parts.join(' ');
}
export const films = (n) => `${n} ${plural(n, 'фільм', 'фільми', 'фільмів')}`;
export const percent = (p) => `${Math.round(p * 100)}%`;
export function clock(sec) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const p = (x) => String(x).padStart(2, '0');
  return h > 0 ? `${h}:${p(m)}:${p(s)}` : `${m}:${p(s)}`;
}
export const gb = (mb) => (mb >= 1024 ? `${Math.floor((mb + 511) / 1024)} ГБ` : `${mb} МБ`);

export const uk = new Intl.Collator('uk');

// Пошук: без регістру й апострофів; кожне слово запиту — частина якогось слова назви.
const APOS = new Set(["'", '’', 'ʼ', '‘', '`', '´']);
export function normalize(s) {
  let out = '';
  for (const ch of s.toLowerCase()) {
    if (APOS.has(ch)) continue;
    out += /[\p{L}\p{N}]/u.test(ch) ? ch : ' ';
  }
  return out;
}
const words = (s) => normalize(s).split(' ').filter(Boolean);
export function matches(query, title) {
  const qw = words(query);
  if (!qw.length) return true;
  const tw = words(title);
  return qw.every((q) => tw.some((t) => t.includes(q)));
}
export const isSearching = (q) => normalize(q).trim().length > 0;
