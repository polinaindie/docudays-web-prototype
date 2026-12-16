// Тест-панель (TestPanel.swift): перемикачі середовища і тест-події.
import { store, SYNC_SCENARIOS, INT_TITLE } from './store.js';
import { esc } from './format.js';
import { audioPrefs } from './audio.js';
import { ui } from './ui.js';
import { vo } from './voiceover.js';
import { btn } from './components.js';

const sw = (name, label, on) => `<label class="toggle-row"><span>${esc(label)}</span><input type="checkbox" role="switch" data-change="${name}" data-k="t-${name}" ${on ? 'checked' : ''}></label>`;
const sel = (name, label, opts, cur) => `<label class="select-row"><span>${esc(label)}</span><select data-change="${name}" data-k="t-${name}">${opts.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const tbtn = (label, act, arg, disabled) => `<button type="button" class="t-btn" data-act="${act}"${arg != null ? ` data-arg="${esc(arg)}"` : ''} data-k="t-${act}${esc(arg ?? '')}"${disabled ? ' disabled' : ''}>${esc(label)}</button>`;
const section = (title, inner, foot) => `<section class="t-sec"><h2 class="t-h">${esc(title)}</h2><div class="t-card">${inner}</div>${foot ? `<p class="t-foot">${esc(foot)}</p>` : ''}</section>`;

export function testPanel() {
  const h = store.hall, playing = h?.phase === 'playing' && !h.isPaused;
  const mem = [[2048, '2 ГБ'], [30, '30 МБ (замало)']];
  if (![2048, 30].includes(store.freeSpaceMB)) mem.push([store.freeSpaceMB, `${store.freeSpaceMB} МБ`]);
  const c0 = store.collections[0];
  const ready = store.downloadedFilms.find((f) => ['downloaded', 'updateAvailable', 'updating'].includes(store.state(f.id).t));
  const fid = ui.testFilm || store.films[0].id;
  return `<div class="sheet-head"><h1 class="sheet-title" tabindex="-1" data-focus="1">Тест-панель</h1>${btn('Готово', { style: 'secondary', act: 'closeTest', k: 't-done', cls: 'inline' })}</div>
  <div class="sheet-body"><div class="content stack">
  ${section('Середовище', [
    sw('online', 'Інтернет', store.online),
    sw('maintenance', 'Заплановані технічні роботи', store.maintenance),
    sel('mic', 'Мікрофон', [['notAsked', 'Не питали'], ['granted', 'Дозволено'], ['denied', 'Заборонено']], store.mic),
    sw('headphones', 'Навушники підключено', store.headphones),
    sw('hallNeedsInternet', 'Інтернет під час перегляду знадобиться (TBD)', store.hallNeedsInternet),
    sel('freeSpace', "Вільна пам'ять", mem, store.freeSpaceMB),
  ].join(''))}
  ${section('Завантаження', [
    sw('failNext', 'Наступне завантаження зірветься на 40%', store.failNextDownload),
    sel('catalogLoad', 'Завантаження каталогу', [[0, 'Швидко'], [1.5, '1,5 с'], [6, '6 с']], store.catalogLoadSeconds),
  ].join(''))}
  ${section('Фільм для тест-даних', [
    sel('testFilm', 'Фільм', store.films.map((f) => [f.id, f.title]), fid),
    tbtn('Позначити «Доступне оновлення»', 'tUpdate', fid),
    tbtn('Позначити «Фільм більше недоступний» (TBD)', 'tUnavailable', fid),
    tbtn(`Додати фільм у добірку «${c0.title}»`, 'tCollUpdate', c0.id),
  ].join(''))}
  ${section('Синхронізація (US-09)', sel('syncScenario', 'Сценарій синхронізації', SYNC_SCENARIOS.map((s) => [s, s]), store.syncScenario))}
  ${section('Перегляд (US-10, 11, 13)', [
    !h ? tbtn(`Почати перегляд: ${c0.title}`, 'tStartCollection', c0.id) : '',
    !h && ready ? tbtn(`Почати перегляд: ${ready.title}`, 'tStartFilm', ready.id) : '',
    tbtn("Від'єднати навушники", 'tUnplug', null, !h),
    tbtn('Фільм дійшов до кінця', 'tFilmEnd', null, !h),
    tbtn('iOS вивантажила застосунок (US-12)', 'tInterrupt', null, !h),
    tbtn('Технічна помилка під час перегляду', 'tTechError', null, !playing),
  ].join(''), !h ? 'Події доступні лише під час перегляду. Почніть перегляд кнопкою вище або «Увімкнути звукоопис» на фільмі, тоді знову відкрийте «Тест».' : '')}
  ${section('Звукоопис без звуку', [
    tbtn('Почався дзвінок', 'tMute', 'call', !playing), tbtn('Siri заговорила', 'tMute', 'siri', !playing),
    tbtn('Спрацював будильник / таймер', 'tMute', 'alarm', !playing), tbtn('Інший застосунок забрав звук', 'tMute', 'otherApp', !playing),
    tbtn('Переривання закінчилось', 'tEndInt', null, !playing), tbtn('Закінчилось, але iOS не повідомила', 'tEndSilent', null, !playing),
    sw('unmuteFails', 'Звук не повернеться сам', store.unmuteWillFail),
  ].join(''), "Кнопки діють на екрані перегляду без паузи. Навушники — перемикач «Навушники підключено» вище. Поки звук заглушено, час фільму йде далі. Якщо «Звук не повернеться сам» увімкнено, після кінця переривання з'являється запасний стан.")}
  ${section('Скидання', [
    tbtn('Показати Привітання знову', 'tWelcome'), tbtn('Показати «Підготовка до сеансу» знову', 'tPrepAgain'),
    `<button type="button" class="t-btn danger" data-act="tResetAll" data-k="t-reset">Скинути все</button>`,
    sw('testBtn', 'Показувати кнопку «Тест»', store.testButtonVisible),
  ].join(''))}
  ${section('Веб-прототип', sw('vo', 'Імітація VoiceOver (водіння пальцем, подвійний дотик)', vo.on) + sw('sounds', 'Звукові сигнали (WebAudio, тихі)', audioPrefs.sounds) + sw('toasts', 'Показувати оголошення на екрані', audioPrefs.toasts))}
  <section class="t-sec"><h2 class="t-h">Журнал сигналів і оголошень</h2><div class="t-card log">${store.log.length ? store.log.map((l) => `<div class="log-line">${esc(l)}</div>`).join('') : '<div class="log-line sec">Порожньо</div>'}</div></section>
  </div></div>`;
}
export { INT_TITLE };
