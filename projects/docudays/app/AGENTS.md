# Бриф для агента-розробника: SwiftUI-прототип Docudays

Ти пишеш екрани iOS-застосунку (SwiftUI, iOS 17) для незрячих/слабозрячих глядачів (звукоопис фільмів у кінозалі). Логіка — МОК (уже є в ядрі). Мова UI — українська. Мета — щоб тестувальник з VoiceOver пройшов УСІ стани з макетів своєї секції.

## Де що
- `APP=/Users/ppetri/figmosha2/projects/docudays/app`
- Специфікація з Figma твоєї секції: `$APP/spec/<X>.md`. Кожен `## US-xx · Екран · Стан` = один стан. `-- Screen` — тексти екрана зверху вниз (`[Button · Лейбл]` = кнопка, `[NAV: …]` = навбар, `[TabBar]` = таб-бар). `-- VoiceOver annotation` — ПОРЯДОК ФОКУСУ і що каже VoiceOver, ОГОЛОШЕННЯ, СИГНАЛИ, CUSTOM ACTIONS, TBD. Тексти бери ДОСЛІВНО.
- Ядро (НЕ редагуй, лише читай за потреби): `$APP/Docudays.swiftpm/Core/*.swift`, `App/*.swift`.
- Твої файли: ТІЛЬКИ `$APP/Docudays.swiftpm/Screens/<X>/*.swift`. Імена допоміжних типів префіксуй літерою команди (напр. `B_SearchResultRow`), щоб не конфліктувати з іншими командами.
- Перевірка компіляції (на macOS, Xcode немає): `bash $APP/check_team.sh <X>` — має вивести лише `check <X> done`. Запускай після кожного файлу. iOS-only API (fullScreenCover, navigationBarTitleDisplayMode, keyboardType, UIKit…) — тільки через шими з `Core/Platform.swift` або в `#if os(iOS)`.

## API ядра (коротко)
- `@EnvironmentObject var store: AppStore` (ObservableObject, @MainActor).
  - Дані: `store.films`, `store.collections`, `store.film(id)`, `store.collection(id)`, `store.filmsOf(c)`, `store.state(id) -> DownloadState` (`.notDownloaded/.downloading(p)/.paused(p)/.failed(p)/.noSpace/.downloaded/.updateAvailable(mb:)/.updating(p)/.unavailable`; `.isReady`, `.isActive`, `.progress`), `store.readyCount(c)`, `store.downloadedFilms`, `store.downloadedCollections`, `store.usedMB`, `store.freeSpaceMB`, `store.catalogIndex(id)`, `Mock.total` (=40), `store.collectionUpdated: Set<String>`, `store.unfinished: Set<String>` (недодивлені фільми).
  - Тексти S1: `store.statusVoice(id)`, `store.collectionStatusVoice(c)`, `store.filmVoiceLabel(id, index:, of:)`, `store.collectionVoiceLabel(c, index:, of:)`. Формат: `Fmt.short(min)` «1 год 32 хв», `Fmt.voice(min)` «1 година 32 хвилини», `Fmt.films(n)`, `Fmt.percent(p)`, `Fmt.clock(sec)`, `Fmt.plural`.
  - Дії: `download(id)`, `downloadAll(c)`, `cancelDownload(id)`, `update(id)`, `delete(id)` (сам оголошує S3), `deleteCollection(c)`, `deleteAll()`, `retry(id)`, `simulateCollectionUpdate(cid)`.
  - Середовище (керує Тест-панель, ти лише читаєш/змінюєш, де це дія користувача): `online`, `mic: MicPermission (.notAsked/.granted/.denied)`, `headphones`, `hallNeedsInternet`, `catalogLoadSeconds`, `language`, `onboarded`.
  - Навігація: `store.tab` (`.catalog/.myFilms/.settings`), `store.push(Route)`, шляхи `catalogPath/myFilmsPath/settingsPath`. `Route`: `.film(id) .collection(id) .search .readiness(HallTarget) .qr .howItWorks .language .collectionPicker(cid)`. Пуш = стандартний «Назад» навбару.
  - Зал: `HallTarget` = `.film(id)` | `.collection(cid, start: Int)`. `store.requestSync(target)` (S8: короткий шлях), `store.startHall(target)` → fullScreen Синхронізація. `store.hall: HallSession?` (`target, phase .sync/.playing/.finished, syncStatus, filmIndex, position, isPaused, syncLoss .none/.recovering/.failed, waitingNext, otherFilmIndex`). `store.currentFilm(hall)`, `retrySync()`, `togglePause()`, `jumpToCollectionFilm(i)`, `endViewing()` (→ «Перегляд завершено»), `closeHall()`, `pausedSession: PausedSession?`, `resumePausedSession()`, `endPausedSession()`, `targetReady(t)`, `targetTitle(t)`.
  - Сигнали ядро вже грає саме для подій, що генерує (завантаження, синхронізація, втрата синхр., кінець фільму). Ти граєш `Signal.success/.problem/...play()` лише для подій, які сталися у твоєму екрані і яких ядро не грає. Оголошення: `announce("…")` (глобальна функція) або `.announceOnAppear("…")`.
- Компоненти (`Core/Components.swift`): `DDScreen { }` (прокручуваний екран), `DDHallScreen { }` (екран у залі), `DDHeading("…")` (заголовок = 1-й фокус), `DDStatus("…", voice:)`, `DDText`, `DDButton("…", style: .primary/.tinted/.secondary/.destructive, disabled:, disabledHint:) { }`, `DDBanner(title:, message:, buttonTitle:, action:)`, `DDProgress(value:)`, `DDIcon(name:)`, `DDPoster(name: film.poster, width:)`, `DDRow(title:subtitle:voice:icon:poster:actions:onTap:)`, `RowAction("Назва") { }`, `FilmRow(filmID:, index:, total:)`, `CollectionRow(collectionID:, index:, total:)` (вже з custom actions S2), `.ddConfirm($flag, title:, message:, destructive:) { }` (Alert S3), шими `.ddInlineTitle() .ddLargeTitle() .ddInsetGrouped() .ddSearchField() .ddHideNavBar()`. Кольори `DD.label/label2/blue/green/orange/red/bg/bg2`.

## Правила (з макетів, обов'язково)
1. Тема темна IC, текст лише `DD.label`/`DD.label2`. Dynamic Type: без фіксованих розмірів шрифтів, без обрізання (`fixedSize(horizontal:false, vertical:true)`).
2. Порядок фокусу як в анотації: 1 заголовок стану (`DDHeading`), 2 статус, 3 головна кнопка (S6 — завжди 3-й слот, змінюється лише лейбл). Групуй елементи (`.accessibilityElement(children: .combine/.ignore)` + `accessibilityLabel`), щоб фокусів було рівно стільки, скільки в анотації. Декоративне — `.accessibilityHidden(true)`.
3. Стан — текстом. Помилки — `DDBanner` (висить до зміни стану, без тостів/таймаутів). Підтвердження — `.ddConfirm`.
4. Custom actions — як в анотації (через `DDRow(actions:)` або `.accessibilityAction(named:)`).
5. Стани на одному екрані — це ОДИН View, що перемикається за станом `store` (а не окремі екрани на кожен блок). Стани, що в моках не виникають самі (TBD), вмикаються з Тест-панелі через `store` або локально кнопкою/умовою — не додавай нових полів у ядро; якщо дуже треба — локальний `@State`.
6. Без анімацій у залі. Без нових жестів.
7. Не дублюй тап custom action-ом «Відкрити…».

## Здача
Коротко (≤10 рядків): створені файли, які блоки покрито, що не вдалося/що потрібно змінити в ядрі (якщо щось — опиши, не редагуй ядро). Не переказуй код.
