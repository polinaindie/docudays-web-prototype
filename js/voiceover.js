// Імітація VoiceOver у браузері: водіння пальцем (або мишею з натиснутою кнопкою) читає елемент під пальцем,
// свайп вліво/вправо — наступний/попередній, подвійний дотик будь-де — активувати, три пальці — прокрутка, два пальці — тап/подвійний тап/свайп вгору/зиґзаґ «Z».
import { speak, stopSpeech, unlockAudio } from './audio.js';

const INTERACTIVE = 'button, a[href], select, textarea, input:not([type=hidden]), label:has(input), [role=button], [role=tab], [role=switch], [role=link], [data-act]';
const HEADING = 'h1, h2, h3, h4, [role=heading]';

export const vo = {
  on: (() => { try { const q = new URLSearchParams(location.search).get('vo'); if (q != null) return q !== '0'; return localStorage.getItem('dd.vo') !== '0'; } catch { return true; } })(),
  el: null,
  magicTap: null,   // () => void, призначає main.js
};

let cursor = null;
const root = () => document.getElementById('phone');
const scope = () => {
  const modals = document.querySelectorAll('#modal [data-modal]');
  if (modals.length) return modals[modals.length - 1].closest('.overlay') || modals[modals.length - 1];
  return document.getElementById('phone-inner');
};

function hidden(el) {
  for (let e = el; e && e !== document.body; e = e.parentElement) {
    if (e.getAttribute('aria-hidden') === 'true' || e.hasAttribute('inert') || e.hidden) return true;
  }
  const r = el.getBoundingClientRect();
  if (!r.width && !r.height) return true;
  const cs = getComputedStyle(el);
  return cs.visibility === 'hidden' || cs.display === 'none';
}
const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).filter(Boolean).join(' ');
const isItem = (el) => el.matches(INTERACTIVE) || el.matches(HEADING) || !!ownText(el);

/** Усі елементи VoiceOver у порядку DOM у поточній області (модалка перекриває решту). */
function items() {
  const sc = scope(); if (!sc) return [];
  const out = [];
  const walk = (el) => {
    if (el.nodeType !== 1) return;
    if (el.getAttribute('aria-hidden') === 'true' || el.hasAttribute('inert') || el.hidden || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
    if (el.matches('input') && el.closest('label')) return;       // читається разом із підписом
    if (el.matches(INTERACTIVE) || el.matches(HEADING)) { if (!hidden(el)) out.push(el); return; }
    if (ownText(el) && !hidden(el)) out.push(el);
    for (const c of el.children) walk(c);
  };
  walk(sc);
  return out;
}

function itemAt(x, y) {
  const t = document.elementFromPoint(x, y);
  if (!t || !root().contains(t)) return null;
  const sc = scope();
  if (!sc.contains(t)) return null;
  if (document.querySelector('#modal [data-modal]') && !t.closest('#modal')) return null;
  let e = t.closest(INTERACTIVE) || t.closest(HEADING);
  if (e) return e;
  for (e = t; e && e !== sc; e = e.parentElement) if (ownText(e)) return e;
  return null;
}

function nameOf(el) {
  const al = el.getAttribute('aria-label'); if (al) return al;
  const lb = el.getAttribute('aria-labelledby');
  if (lb) { const t = lb.split(/\s+/).map((i) => document.getElementById(i)?.textContent.trim()).filter(Boolean).join(' '); if (t) return t; }
  if (el.matches('img')) return el.alt || '';
  const clone = el.cloneNode(true);
  clone.querySelectorAll('[aria-hidden="true"], svg, input, select, option').forEach((n) => n.remove());
  return (clone.textContent || '').replace(/\s+/g, ' ').trim() || el.title || '';
}

export function describe(el) {
  const inp = el.matches('label') ? el.querySelector('input, select') : (el.matches('input, select, textarea') ? el : null);
  const parts = [nameOf(el)];
  const tail = [];
  const role = el.getAttribute('role');
  if (inp && inp.matches('input[type=checkbox]')) {
    tail.push(inp.getAttribute('role') === 'switch' ? 'перемикач' : 'прапорець', inp.checked ? 'увімкнено' : 'вимкнено');
  } else if (inp && inp.matches('input[type=radio]')) { tail.push('радіокнопка', inp.checked ? 'вибрано' : ''); }
  else if (inp && inp.matches('input, textarea')) { tail.push(inp.type === 'search' ? 'поле пошуку' : 'текстове поле'); if (inp.value) parts.push(inp.value); }
  else if (el.matches('label') && el.querySelector('select') || el.matches('select')) { const s = inp || el; tail.push('випадний список', s.selectedOptions?.[0]?.textContent || ''); }
  else if (el.matches(HEADING)) tail.push('заголовок');
  else if (role === 'tab') {
    const tabs = [...(el.closest('[role=tablist]')?.querySelectorAll('[role=tab]') || [])];
    tail.push('вкладка', el.getAttribute('aria-selected') === 'true' ? 'вибрано' : '', tabs.length ? `${tabs.indexOf(el) + 1} з ${tabs.length}` : '');
  } else if (el.matches('a[href], [role=link]')) tail.push('посилання');
  else if (el.matches('button, [role=button], [data-act]')) tail.push('кнопка');
  if (el.getAttribute('aria-pressed') === 'true') tail.push('натиснуто');
  if (el.getAttribute('aria-expanded')) tail.push(el.getAttribute('aria-expanded') === 'true' ? 'розгорнуто' : 'згорнуто');
  if (el.getAttribute('aria-current') && el.getAttribute('aria-current') !== 'false') tail.push('поточний');
  if (el.disabled || el.getAttribute('aria-disabled') === 'true' || inp?.disabled) tail.push('недоступно');
  const d = el.getAttribute('aria-describedby');
  const hint = d ? d.split(/\s+/).map((i) => document.getElementById(i)?.textContent.trim()).filter(Boolean).join(' ') : '';
  return [parts.filter(Boolean).join(', '), ...tail.filter(Boolean), hint].filter(Boolean).join(', ');
}

function ensureCursor() {
  if (cursor) return cursor;
  cursor = document.createElement('div');
  cursor.className = 'vo-cursor'; cursor.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cursor);
  return cursor;
}
function drawCursor() {
  const c = ensureCursor();
  if (!vo.on || !vo.el || !vo.el.isConnected) { c.style.display = 'none'; return; }
  const r = vo.el.getBoundingClientRect();
  if (!r.width && !r.height) { c.style.display = 'none'; return; }
  c.style.display = 'block';
  c.style.left = `${r.left - 3}px`; c.style.top = `${r.top - 3}px`; c.style.width = `${r.width + 6}px`; c.style.height = `${r.height + 6}px`;
}
function loop() { drawCursor(); requestAnimationFrame(loop); }

export function focusItem(el, say = true, scroll = true) {
  if (!el) return;
  vo.el = el;
  if (scroll) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (say) speak(describe(el), true);
}
function move(dir) {
  const list = items();
  if (!list.length) return;
  let i = list.indexOf(vo.el);
  if (i < 0 && vo.el?.isConnected) { i = list.findIndex((e) => vo.el.contains(e) || e.contains(vo.el)); }
  if (i < 0) i = dir > 0 ? -1 : list.length;
  const n = i + dir;
  if (n < 0 || n >= list.length) { speak(dir > 0 ? 'Кінець' : 'Початок', true); return; }
  focusItem(list[n]);
}
function activate() {
  const el = vo.el;
  if (!el || !el.isConnected) return;
  const inp = el.matches('label') ? el.querySelector('input, select') : null;
  const target = inp || el;
  if (target.matches('input[type=text], input[type=search], textarea')) { target.focus(); speak('Редагування тексту', true); return; }
  if (target.matches('select')) { target.focus(); try { target.showPicker?.(); } catch { /* ігноруємо */ } return; }
  target.click();   // detail=0: пропускається повз блокування «справжніх» дотиків
}

// Тест-кнопка й Тест-панель працюють як звичайно (щоб на презентації можна було вимкнути VoiceOver мишею)
const isTestUI = (t) => !!(t instanceof Element && (t.closest('.test-btn') || t.closest('.sheet, .overlay')?.querySelector('[data-k="t-done"]')));

// ----- блокуємо справжні кліки мишею/пальцем: у VoiceOver дотик лише читає -----
document.addEventListener('click', (e) => {
  if (!vo.on || e.detail === 0 || !e.isTrusted) return;
  if (!root().contains(e.target) || isTestUI(e.target)) return;
  e.stopPropagation(); e.preventDefault();
}, true);
document.addEventListener('contextmenu', (e) => { if (vo.on && root().contains(e.target)) { e.stopPropagation(); } }, true);

// ----- жести -----
let g = null, lastTap = 0, explored = false, expTimer = 0;
function explore(x, y) {
  const el = itemAt(x, y);
  explored = true;
  if (el && el !== vo.el) focusItem(el, true, false);
  else if (el === vo.el) { /* той самий — не повторюємо */ }
}
document.addEventListener('pointerdown', (e) => {
  if (!vo.on || !root().contains(e.target) || isTestUI(e.target) || e.pointerType === 'touch' && e.isPrimary === false) return;
  unlockAudio();
  g = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, id: e.pointerId };
  explored = false;
  clearTimeout(expTimer);
  expTimer = setTimeout(() => { if (g) explore(g.x, g.y); }, 110);
}, true);
document.addEventListener('pointermove', (e) => {
  if (!g || e.pointerId !== g.id) return;
  g.moved = Math.max(g.moved, Math.hypot(e.clientX - g.x, e.clientY - g.y));
  if (g.moved > 14 && performance.now() - g.t > 140) { clearTimeout(expTimer); explore(e.clientX, e.clientY); }
}, true);
document.addEventListener('pointerup', (e) => {
  if (!g || e.pointerId !== g.id) return;
  clearTimeout(expTimer);
  const dx = e.clientX - g.x, dy = e.clientY - g.y, dt = performance.now() - g.t;
  const flick = dt < 380 && Math.abs(dx) > 40 && Math.abs(dx) > 1.6 * Math.abs(dy) && !explored;
  const tap = g.moved < 14 && dt < 420;
  g = null;
  if (flick) { move(dx > 0 ? 1 : -1); return; }
  if (tap) {
    const now = performance.now();
    if (now - lastTap < 450) { lastTap = 0; activate(); return; }
    lastTap = now;
    if (!explored) explore(e.clientX, e.clientY);
  }
}, true);
document.addEventListener('pointercancel', () => { g = null; clearTimeout(expTimer); }, true);

// ----- жести кількома пальцями (як у справжньому VoiceOver) -----
//  3 пальці вгору/вниз — прокрутка; 2 пальці: тап — зупинити мовлення, подвійний тап — Magic Tap,
//  свайп вгору — прочитати все з початку, «Z» (зиґзаґ) — назад/Escape
let ts = null, twoTap = 0, stopTimer = 0;
const scroller = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { if (e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; } return null; };
const mid = (e) => { const n = e.touches.length; let x = 0, y = 0; for (const t of e.touches) { x += t.clientX; y += t.clientY; } return { x: x / n, y: y / n }; };
export function readAll() {
  const list = items();
  if (!list.length) return;
  stopSpeech();
  focusItem(list[0], false, true);
  speak(list.map((el) => describe(el)).join('. '), true);
}
export function escapeGesture() { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }
document.addEventListener('touchstart', (e) => {
  if (!vo.on || !root().contains(e.target) || isTestUI(e.target)) return;
  const n = e.touches.length;
  if (n >= 2) {
    const m = mid(e);
    if (!ts) ts = { n, x: m.x, y: m.y, x0: m.x, y0: m.y, sc: scroller(e.target), t: performance.now(), d: 0, dir: 0, last: m.x, rev: 0, ext: 0 };
    else ts.n = Math.max(ts.n, n);
    g = null; clearTimeout(expTimer);
  }
}, { capture: true, passive: true });
document.addEventListener('touchmove', (e) => {
  if (!vo.on || !root().contains(e.target)) return;
  if (e.touches.length >= 2 && ts) {
    const m = mid(e);
    if (ts.n >= 3 && ts.sc) ts.sc.scrollTop -= m.y - ts.y;
    ts.d += Math.abs(m.y - ts.y) + Math.abs(m.x - ts.x); ts.y = m.y; ts.x = m.x;
    // зиґзаґ «Z»: щонайменше 2 розвороти по горизонталі з розмахом > 30 px
    if (ts.n === 2) {
      const dx = m.x - ts.last;
      if (Math.abs(dx) > 30) { const dir = Math.sign(dx); if (ts.dir && dir !== ts.dir) ts.rev++; ts.dir = dir; ts.last = m.x; }
    }
  }
  if (e.cancelable) e.preventDefault();
}, { capture: true, passive: false });
document.addEventListener('touchend', (e) => {
  if (ts && e.touches.length === 0) {
    const dy = ts.y - ts.y0, dx = ts.x - ts.x0, quick = performance.now() - ts.t < 400;
    if (ts.n === 2 && ts.rev >= 2) { stopSpeech(); escapeGesture(); }
    else if (ts.n === 2 && ts.d < 12 && quick) {
      const now = performance.now();
      if (now - twoTap < 500) { twoTap = 0; clearTimeout(stopTimer); vo.magicTap?.(); }
      else { twoTap = now; stopSpeech(); }
    } else if (ts.n === 2 && dy < -60 && Math.abs(dx) < 60) readAll();
    ts = null;
  }
}, { capture: true, passive: true });

// ----- клавіатура: ← → наступний/попередній, Enter/Space — активувати, M — Magic Tap -----
document.addEventListener('keydown', (e) => {
  if (!vo.on || e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target;
  if (t.matches?.('input[type=text], input[type=search], textarea, select')) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { if (t.closest?.('[role=tab]') && e.key === 'ArrowRight') return; e.preventDefault(); move(1); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { if (t.closest?.('[role=tab]') && e.key === 'ArrowLeft') return; e.preventDefault(); move(-1); }
  else if ((e.key === 'Enter' || e.key === ' ') && vo.el && !t.matches?.('button, a, [data-act]')) { e.preventDefault(); activate(); }
  else if (e.key === 'm' || e.key === 'M') { e.preventDefault(); vo.magicTap?.(); }
  else if (e.key === 'z' || e.key === 'Z') { e.preventDefault(); stopSpeech(); escapeGesture(); }
  else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); readAll(); }
  else if (e.key === 's' || e.key === 'S') { e.preventDefault(); stopSpeech(); }
});

// ----- VoiceOver іде за програмним фокусом (як справжній) -----
document.addEventListener('focusin', (e) => {
  if (!vo.on) return;
  const t = e.target;
  if (!(t instanceof Element) || !root().contains(t) || t.matches('input[type=text], input[type=search], textarea')) { return; }
  const el = t.closest(INTERACTIVE) || t.closest(HEADING) || (ownText(t) || t.getAttribute('aria-label') ? t : null);
  if (el && el !== vo.el) focusItem(el, true, false);
}, true);

export function setVO(on) {
  vo.on = on;
  try { localStorage.setItem('dd.vo', on ? '1' : '0'); } catch { /* ігноруємо */ }
  document.body.classList.toggle('vo-on', on);
  if (!on) { vo.el = null; stopSpeech(); } else { speak('VoiceOver увімкнено. Проведіть пальцем по екрану, двічі торкніться, щоб активувати', true); }
}
document.body.classList.toggle('vo-on', vo.on);
requestAnimationFrame(loop);

// Ctrl+Shift+V — увімкнути/вимкнути імітацію з клавіатури (працює завжди)
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && (e.key === 'V' || e.key === 'v')) { e.preventDefault(); setVO(!vo.on); const sw = document.querySelector('[data-change=vo]'); if (sw) sw.checked = vo.on; }
});
