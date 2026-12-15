// Компоненти — порт Components.swift (DDButton, DDHeading, DDRow, DDBanner …) у HTML-рядки.
import { esc } from './format.js';
import { icon } from './icons.js';
import { store } from './store.js';
import * as F from './format.js';

const a = (name, v) => (v == null || v === false ? '' : ` ${name}="${esc(v)}"`);

export function btn(title, o = {}) {
  const { style = 'primary', disabled = false, hint, act, arg, k, cls = '', ico, outline = false } = o;
  const label = disabled && hint ? `${title}. ${hint}` : title;
  return `<button type="button" class="dd-btn ${style}${disabled ? ' is-disabled' : ''}${outline ? ' outline' : ''} ${cls}" data-act="${act}"${a('data-arg', arg)} data-k="${esc(k || act + (arg ?? ''))}"${disabled ? ' aria-disabled="true"' : ''}${label !== title ? a('aria-label', label) : ''}>${ico ? icon(ico, 20) : ''}<span>${esc(title)}</span></button>`;
}
export const heading = (text, o = {}) => {
  const { level = 1, cls = '', focus = level === 1 } = o;
  return `<h${level} class="h-${level === 1 ? 'title' : level === 2 ? 'title2' : 'title3'} ${cls}"${focus ? ' tabindex="-1" data-focus="1"' : ''}>${esc(text)}</h${level}>`;
};
export const filmTitle = (text) => `<h1 class="film-title" tabindex="-1" data-focus="1">${esc(text)}</h1>`;
export const p = (text, secondary = false) => `<p class="body${secondary ? ' sec' : ''}">${esc(text)}</p>`;
// Статус з часом: стан (мала підпис) і два числа «Минуло» / «Лишилося» (великі, цифри однакової ширини)
export const timeStatus = (label, parts, o = {}) => `<p class="status emph pos${o.warn ? ' warn' : ''}${o.bad ? ' bad' : ''}"${a('aria-label', o.voice)}${a('aria-describedby', o.describedby)}><span class="pos-state${o.ico ? ' has-ico' : ''}">${o.ico ? icon(o.ico, 16) : ''}${esc(label)}</span><span class="pos-bar" aria-hidden="true"><span style="width:${(parts.pct ?? 0).toFixed(1)}%"></span></span><span class="pos-times" aria-hidden="true"><span class="pos-t"><span class="pos-v">${esc(parts.past)}</span></span><span class="pos-t"><span class="pos-v">${esc(parts.left)}</span></span></span></p>`;
export const status = (text, o = {}) => `<p class="status${o.emph ? ' emph' : ''}"${a('aria-label', o.voice)}${a('aria-describedby', o.describedby)}>${esc(text).replace(/\n/g, '<br>')}</p>`;
export const bar = (v) => `<div class="bar" aria-hidden="true"><i style="width:${Math.round(v * 100)}%"></i></div>`;
export const sectionHeader = (t) => `<h2 class="h-title3">${esc(t)}</h2>`;
export const group = (inner) => `<div class="group">${inner}</div>`;
export const sep = () => '<hr class="sep" aria-hidden="true">';

export function poster(name, big = false) {
  const inner = name ? `<img src="assets/posters/${esc(name)}.jpg" alt="" loading="lazy" draggable="false">` : `<span class="ph">${icon('film', big ? 40 : 18)}</span>`;
  return `<div class="poster${big ? ' big' : ''}" aria-hidden="true">${inner}</div>`;
}
export function collage(names) {
  const n = names.slice(0, 4);
  if (!n.length) return `<div class="poster" aria-hidden="true"><span class="ph">${icon('stack', 18)}</span></div>`;
  const tiles = (row) => `<div class="crow">${row.map((x) => `<img src="assets/posters/${esc(x)}.jpg" alt="" loading="lazy" draggable="false">`).join('')}</div>`;
  return `<div class="poster collage" aria-hidden="true">${tiles(n.slice(0, 2))}${n.length > 2 ? tiles(n.slice(2)) : ''}</div>`;
}

const TINT_ICON = { green: 'check', orange: 'sync', blue: 'downFill', gray: 'dashed' };
export const stateTint = (s) => ({ downloaded: 'green', updateAvailable: 'orange', downloading: 'blue', updating: 'blue' }[s.t] || 'gray');

/** DDRow: один елемент для скрінрідера (aria-label = voice). */
export function row(o) {
  const { k, title, subtitle, voice, thumb = '', act, arg, status: st, tint = 'gray', suffix = '', rowKey, link = false, cls = '' } = o;
  return `<button type="button" class="row${cls ? ' ' + cls : ''}" data-act="${act}"${a('data-arg', arg)} data-k="${esc(k)}"${a('data-row', rowKey)} aria-label="${esc(voice)}"${link ? ' data-link="1"' : ''}>
    ${thumb}
    <span class="row-text"><span class="row-title">${esc(title)}</span>${subtitle ? `<span class="row-sub">${esc(subtitle)}</span>` : ''}${st ? `<span class="row-status t-${tint}">${icon(TINT_ICON[tint], 15)}<b>${esc(st)}</b></span>` : ''}${suffix ? `<span class="row-suffix">${esc(suffix)}</span>` : ''}</span>
    <span class="row-chev">${icon('chevron', 14)}</span></button>`;
}

export function banner({ title, message, kind = 'problem', btnTitle, act, arg, k, summary, voice }) {
  const tint = kind === 'problem' ? 'orange' : 'blue';
  return `<section class="banner ${tint}" role="group" aria-label="${esc(title)}">
    <div class="banner-body"><span class="banner-ic">${icon(kind === 'problem' ? 'warn' : 'info', 20)}</span>
      <div><div class="banner-title">${esc(title)}</div><div class="banner-msg">${esc(message)}</div>${summary ? `<div class="banner-sum">${esc(summary)}</div>` : ''}</div></div>
    ${btnTitle ? btn(btnTitle, { style: 'secondary', outline: true, act, arg, k }) : ''}</section>`;
}

export function seg(label, options, current, act) {
  return `<div class="seg" role="group" aria-label="${esc(label)}">${options.map((o) => `<button type="button" class="seg-b" aria-pressed="${o === current}" data-act="${act}" data-arg="${esc(o)}" data-k="seg-${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
}

export function searchField(prompt, name, value) {
  return `<div class="search">${icon('search', 17)}<input type="search" class="search-in" data-input="${name}" data-k="search-${name}" aria-label="${esc(prompt)}" placeholder="${esc(prompt)}" value="${esc(value)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">${value ? `<button type="button" class="search-clear" data-act="clearSearch" data-arg="${name}" data-k="clear-${name}" aria-label="Очистити пошук">${icon('clear', 17)}</button>` : ''}</div>`;
}

export function infoList(rows) {
  return `<dl class="info">${rows.map(([t, v]) => `<div class="info-row"><dt>${esc(t)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
}

export function filmRow(id, { index, total, showCollection = false } = {}) {
  const f = store.film(id), s = store.state(id);
  const inCol = showCollection ? store.collectionsWith(id)[0] : null;
  const shortStatus = s.t === 'downloading' ? `завантажується, ${F.percent(s.p)}` : s.t === 'downloaded' ? 'завантажено' : store.statusVoice(id);
  return row({ k: `film:${id}`, rowKey: `film:${id}`, title: f.title, subtitle: `${f.kind} · ${F.short(f.minutes)}`,
    voice: store.filmVoiceLabel(id, index, total) + (inCol ? `, також у добірці ${inCol.title}` : ''),
    thumb: poster(posterName(f)), act: 'openFilm', arg: id, status: shortStatus, tint: stateTint(s), suffix: inCol ? `також у добірці «${inCol.title}»` : '' });
}
export function collectionRow(cid, { index, total, withStatus = false } = {}) {
  const c = store.collection(cid);
  const names = store.filmsOf(c).map(posterName).filter(Boolean);
  const col = c.filmIDs.some((i) => ['downloading', 'updating'].includes(store.state(i).t)) ? 'blue' : (store.readyCount(c) === c.filmIDs.length ? 'green' : 'gray');
  return row({ k: `col:${cid}`, rowKey: `col:${cid}`, title: c.title,
    cls: 'is-col', subtitle: withStatus ? `Добірка · ${F.films(c.filmIDs.length)} · ${c.durationText}` : `Добірка · ${F.films(c.filmIDs.length)} · ${c.durationText} · ${store.collectionStatusVoice(c)}`,
    voice: store.collectionVoiceLabel(c, index, total), thumb: collage(names), act: 'openCollection', arg: cid,
    status: withStatus ? store.collectionStatusVoice(c) : null, tint: col });
}
export const posterName = (f) => (f.site ? `poster-${f.site.pageID}` : null);
