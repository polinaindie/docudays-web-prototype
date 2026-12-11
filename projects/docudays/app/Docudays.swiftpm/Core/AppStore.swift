import SwiftUI

// MARK: - Навігація

enum Tab: Hashable { case catalog, myFilms, settings }

/// Що дивимось у залі: фільм або добірка (з індексу фільму).
enum HallTarget: Hashable, Codable {
    case film(String)
    case collection(String, start: Int)

    /// Той самий фільм / та сама добірка (без огляду на стартовий індекс).
    func sameContent(_ o: HallTarget) -> Bool {
        switch (self, o) {
        case (.film(let a), .film(let b)): a == b
        case (.collection(let a, _), .collection(let b, _)): a == b
        default: false
        }
    }
}

/// Екрани, що пушаться в NavigationStack поточного табу.
enum Route: Hashable {
    case film(String)              // C · Профіль фільму (самостійний: з «Усі фільми», пошуку, «Завантажені»)
    case collectionFilm(String, String)   // C · Профіль фільму з добірки (фільм, добірка): завантажувати лише всю добірку
    case collection(String)        // B · Профіль добірки
    case howItWorks                // A · Як це працює (US-15)
    case language                  // A · Мова інтерфейсу
}

// MARK: - Зал (Синхронізація / Перегляд)

enum SyncStatus: Equatable {
    case listening          // Старт: «Слухаю фільм…»
    case syncError          // Помилка синхронізації: за ≈20 с збігу немає (напр. фільм ще не почався, телефон надто низько) — слухання зупинено
    case tooNoisy           // За стандартний час (≈10 с) збігу не було: ще ≈10 с слухаємо, далі успіх або помилка
    case noConnection       // TBD
    case noHeadphones       // навушник випав під час синхронізації: слухання на паузі, лише вібрація
    case found
}

/// Сценарій для тестування синхронізації (обирається в Тест-панелі).
enum SyncScenario: String, CaseIterable, Identifiable {
    case found = "Фільм знайдено"
    case syncError = "Помилка синхронізації"
    case tooNoisy = "Надто шумно"
    case noConnection = "Немає зв'язку (TBD)"
    var id: String { rawValue }
}

enum HallPhase: Equatable { case sync, playing, finished }

/// Що заглушило звукоопис під час перегляду. Це не пауза: звукоопис «йде», але без звуку, час фільму рахується далі.
/// Причина зникла → звук повертається сам; якщо не повернувся — «Звук не повернувся сам» і кнопка «Увімкнути звук».
/// Порядок кейсів = пріоритет причини на екрані (навушники важливіші за дзвінок: без них звук не повернути).
enum Interruption: String, CaseIterable, Hashable {
    case headphones, call, siri, alarm, otherApp
    case user   // людина сама вимкнула звук: сам не повертається, лише кнопка

    /// «Без звуку: …»
    var title: String {
        switch self {
        case .headphones: "навушники від'єднано"
        case .call: "дзвінок"
        case .siri: "Siri"
        case .alarm: "будильник або таймер"
        case .otherApp: "звук іншого застосунку"
        case .user: "звук вимкнено вами"
        }
    }
    /// «Звук повернеться сам, коли …»
    var endsWhen: String {
        switch self {
        case .headphones: "підключите навушники"
        case .call: "дзвінок завершиться"
        case .siri: "Siri закінчить"
        case .alarm: "будильник або таймер вимкнеться"
        case .otherApp: "інший застосунок віддасть звук"
        case .user: "ви увімкнете звук"
        }
    }
}

struct HallSession: Identifiable, Equatable {
    let id = UUID()
    var target: HallTarget
    var phase: HallPhase = .sync
    var syncStatus: SyncStatus = .listening
    var filmIndex: Int = 0            // для добірки
    var position: Int = 0             // секунд від початку поточного фільму
    var isPaused = false              // користувач поставив паузу («Пауза» / кнопка навушника); переривання сюди не пишемо — вони «без звуку»
    var muteCauses: Set<Interruption> = []   // що заглушило звукоопис зараз; час фільму йде далі
    var unmuteFailed = false          // причину знято, а звук сам не повернувся: потрібна дія людини
    var isMuted: Bool { !muteCauses.isEmpty }
    var mutedBy: Interruption? { Interruption.allCases.first(where: muteCauses.contains) }
    var needsUnmute: Bool { isMuted || unmuteFailed }
    var filmEnded = false             // US-13: фільм добірки завершено; наступний вмикається кнопкою або сам через `autoNextSeconds`
    var nextCountdown: Int? = nil     // секунд до автоматичного переходу на наступний фільм добірки (таймер на кнопці)
    var pausedFor = 0                 // скільки секунд стоїть пауза (фільм у залі йде далі)
    var endedEarly = false            // «Завершити сеанс» до кінця фільму → «Сеанс завершено»
}

/// Що вмикали нещодавно (US-12). Місце у фільмі не зберігаємо: синхронізація знаходить його за звуком.
/// `items` — «f:<id>» / «c:<id>», нові спереду (для порядку в «Завантажених»);
/// `collectionFilm` — з якого фільму добірки почати синхронізацію (тихо, без банерів).
struct Recent: Equatable, Codable {
    var items: [String] = []
    var collectionFilm: [String: Int] = [:]

    static func key(_ t: HallTarget) -> String {
        switch t { case .film(let id): "f:" + id; case .collection(let cid, _): "c:" + cid }
    }
    private static let storeKey = "recent"
    static func load() -> Recent {
        UserDefaults.standard.data(forKey: storeKey).flatMap { try? JSONDecoder().decode(Recent.self, from: $0) } ?? Recent()
    }
    static func save(_ r: Recent) {
        if let d = try? JSONEncoder().encode(r) { UserDefaults.standard.set(d, forKey: storeKey) }
    }
}

enum MicPermission { case notAsked, granted, denied }

/// Короткі системні alert-и замість екрана «Готовність»: лише коли справді чогось бракує.
/// Сюди ж — підтвердження видалення з ротора рядка (каталог, пошук, добірка).
enum HallAlert: Identifiable {
    case notDownloaded(HallTarget)
    case headphones(HallTarget)
    case micDenied
    case deleteFilm(String)
    case deleteCollection(String)
    var id: String {
        switch self {
        case .notDownloaded: "nd"; case .headphones: "hp"; case .micDenied: "mic"
        case .deleteFilm(let id): "df-\(id)"; case .deleteCollection(let id): "dc-\(id)"
        }
    }
}

/// Картка «Підготовка до сеансу»: одноразово перед першим запитом мікрофона або з профілю фільму.
struct PrepRequest: Identifiable {
    let id = UUID()
    var target: HallTarget?     // є — після картки одразу синхронізація
}

// MARK: - Store

@MainActor
final class AppStore: ObservableObject {
    // Дані
    let films = Mock.films
    @Published var collections = Mock.collections
    @Published var states: [String: DownloadState] = [:]
    @Published var collectionUpdated: Set<String> = []     // US-06 «Добірку оновлено»
    @Published var downloadedOrder: [String] = []          // порядок у «Завантажених» (нові зверху)

    // Навігація
    @Published var onboarded = UserDefaults.standard.bool(forKey: "onboarded") { didSet { UserDefaults.standard.set(onboarded, forKey: "onboarded") } }
    @Published var tab: Tab = .catalog
    @Published var catalogPath: [Route] = []
    @Published var myFilmsPath: [Route] = []
    @Published var settingsPath: [Route] = []
    @Published var hall: HallSession? {
        didSet {
            updateSpeakerGuard()
            // Добірка: пам'ятаємо (тихо), який фільм звучав, — з нього почнеться наступна синхронізація.
            // Фільм завершено — наступного разу з наступного фільму, а не з уже дограного.
            if let h = hall, h.phase != .finished, case .collection(let cid, _) = h.target {
                let i = h.filmEnded ? min(h.filmIndex + 1, collection(cid).filmIDs.count - 1) : h.filmIndex
                if recent.collectionFilm[cid] != i { recent.collectionFilm[cid] = i }
            }
        }
    }
    @Published var recent = Recent.load() { didSet { Recent.save(recent) } }
    @Published var showTestPanel = false
    @Published var hallAlert: HallAlert?
    /// Добірка завантажена не вся: вмикати її не можна, поки не завантажено все — пропонуємо («Завантажити решту» / «Скасувати»).
    /// Окремо від `hallAlert`: у цього alert-а три кнопки, а старий `Alert` має лише дві.
    @Published var partialPrompt: HallTarget?
    @Published var prep: PrepRequest?
    @Published var hallPrepSeen = UserDefaults.standard.bool(forKey: "hallPrepSeen") { didSet { UserDefaults.standard.set(hallPrepSeen, forKey: "hallPrepSeen") } }
    /// Підказку «Звукоопис грає в навушнику…» озвучуємо лише першого разу (далі — лише текст на екрані), щоб не перебивати звукоопис.
    @Published var playingHintHeard = UserDefaults.standard.bool(forKey: "playingHintHeard") { didSet { UserDefaults.standard.set(playingHintHeard, forKey: "playingHintHeard") } }
    /// Добірки, які людина свідомо вмикає неповними (цей запуск застосунку) — не питаємо знову.

    // Середовище (керується з Тест-панелі)
    @Published var online = true { didSet { if !online && oldValue { failActive() } } }
    @Published var freeSpaceMB = 2048
    @Published var mic: MicPermission = .notAsked
    @Published var headphones = true {
        didSet {
            updateSpeakerGuard()
            if !headphones && oldValue { headphonesUnplugged() }
            else if headphones && !oldValue { headphonesPluggedBack() }
        }
    }
    private var pausedByHeadphones = false         // лише фаза синхронізації: перегляд навушники не ставлять на паузу, а глушать
    /// Тест: автоматичне повернення звуку «не спрацює» (iOS не відновила аудіо) → запасний стан «Звук не повернувся сам».
    @Published var unmuteWillFail = false
    @Published var hallNeedsInternet = false       // US-07 TBD
    @Published var failNextDownload = false        // US-05 «збій завантаження»
    @Published var catalogLoadSeconds = 1.5        // US-02 «Завантаження списку»
    @Published var syncScenario: SyncScenario = .found
    static let autoNextSeconds = 10                // US-13: скільки чекаємо, перш ніж сам перейти на наступний фільм добірки
    @Published var language = "Українська"         // US-15
    @Published var testButtonVisible = true

    /// Фільми поточної «пачки» завантажень: від першого старту до моменту, коли нічого не вантажиться.
    /// Потрібна, щоб загальний прогрес не стрибав назад, коли готові фільми зникають із активних.
    @Published private var batchIDs: Set<String> = []

    private var collectionDownloads: Set<String> = []
    private var hallSecondAcc = 0.0   // тікер іде кожні 0,3 с, а позиція фільму — раз на реальну секунду
    private var hallTask: Task<Void, Never>?
    private var pulseTask: Task<Void, Never>?
    private var tickTask: Task<Void, Never>?

    init() {
        // Стартові дані: кілька фільмів уже на телефоні, щоб «Завантажені» не були порожні.
        for id in ["2000 метрів до Андріївки", "Бій", "В очікуванні", "Паром Пливе"] { states[id] = .downloaded; downloadedOrder.append(id) }
        states["Стрічка часу"] = .updateAvailable(mb: 12)
        downloadedOrder.append("Стрічка часу")
        // Хто вже має звукоописи — застосунок відкривається на «Завантажених» (короткий шлях ≤ 3 дії).
        if onboarded && !downloadedOrder.isEmpty { tab = .myFilms }
        startTicker()
    }

    // MARK: Доступ до даних

    func film(_ id: String) -> Film { films.first { $0.id == id } ?? films[0] }
    func collection(_ id: String) -> FilmCollection { collections.first { $0.id == id } ?? collections[0] }
    func state(_ id: String) -> DownloadState { states[id] ?? .notDownloaded }
    func filmsOf(_ c: FilmCollection) -> [Film] { c.filmIDs.map(film) }
    func readyCount(_ c: FilmCollection) -> Int { c.filmIDs.filter { state($0).isReady }.count }
    var downloadedFilms: [Film] { downloadedOrder.filter { state($0).isReady || state($0) == .unavailable }.map(film) }
    var downloadedCollections: [FilmCollection] { collections.filter { readyCount($0) > 0 } }
    var usedMB: Int { films.filter { state($0.id).isReady }.reduce(0) { $0 + $1.mb } }

    /// Позиція фільму в каталозі (1-based) для «N з 40».
    func catalogIndex(_ id: String) -> Int { (films.firstIndex { $0.id == id } ?? 0) + 1 }

    // MARK: Тексти статусів (S1)

    /// Статус для VoiceOver: «не завантажено», «завантажується, 40%», «не вдалося завантажити», «завантажено», «доступне оновлення».
    func statusVoice(_ id: String) -> String {
        switch state(id) {
        case .notDownloaded: "не завантажено"
        case .downloading(let p): "завантажується, \(Fmt.percent(p))"
        case .failed: "не вдалося завантажити"
        case .noSpace: "немає місця"
        case .downloaded: "завантажено"
        case .updateAvailable: "доступне оновлення"
        case .updating(let p): "оновлюється, \(Fmt.percent(p))"
        case .unavailable: "більше недоступний"
        }
    }
    func collectionStatusVoice(_ c: FilmCollection) -> String {
        let n = readyCount(c), total = c.filmIDs.count
        if c.filmIDs.contains(where: { state($0).isActive }) { return "завантажується, \(n) з \(total)" }
        if n == 0 { return "не завантажено" }
        if n == total { return "завантажено" }
        return "завантажено \(n) з \(total)"
    }
    /// S1: «Береги світло, повний метр, 1 година 32 хвилини, завантажено, 3 з 40»
    func filmVoiceLabel(_ id: String, index: Int? = nil, of total: Int? = nil) -> String {
        let f = film(id)
        // «звукоопис завантажено», а не просто «завантажено»: інакше «не завантажено» можна прочитати як «звукопису немає» (тест персон).
        let status: String = {
            switch state(id) {
            case .updateAvailable, .unavailable: return statusVoice(id)
            default: return "звукоопис " + statusVoice(id)
            }
        }()
        var s = "\(f.title), \(f.kind.lowercased()), \(Fmt.voice(f.minutes)), \(status)"
        if let index, let total { s += ", \(index) з \(total)" }
        return s
    }
    /// S1: «Добірка, Короткий метр, блок 2, 5 фільмів, 1 година 10 хвилин, завантажено 2 з 5»
    func collectionVoiceLabel(_ c: FilmCollection, index: Int? = nil, of total: Int? = nil) -> String {
        var s = "Добірка, \(c.title), \(Fmt.films(c.filmIDs.count)), \(c.durationVoice), \(collectionStatusVoice(c))"
        if let index, let total { s += ", \(index) з \(total)" }
        return s
    }

    // MARK: Завантаження (US-05, 06, 16)

    func download(_ id: String, announceStart: Bool = true) {
        let f = film(id)
        switch state(id) {
        case .downloading, .updating, .downloaded: return
        default: break
        }
        if freeSpaceMB < f.mb { states[id] = .noSpace; Signal.problem.play(); return }
        let start = state(id).progress ?? 0
        if !online { states[id] = .failed(start); Signal.problem.play(); return }   // без інтернету — помилка, не пауза
        states[id] = .downloading(start)
        batchIDs.insert(id)
        if !downloadedOrder.contains(id) { downloadedOrder.insert(id, at: 0) }
        if announceStart && online { announce("Завантаження почалося, \(f.mb) МБ") }
    }

    func downloadAll(_ c: FilmCollection) {
        let need = filmsOf(c).filter { !state($0.id).isReady }.reduce(0) { $0 + $1.mb }
        if freeSpaceMB < need {
            for f in filmsOf(c) where !state(f.id).isReady { states[f.id] = .noSpace }
            Signal.problem.play(); return
        }
        collectionDownloads.insert(c.id)
        if readyCount(c) == 0 { announce("Завантажую добірку") }
        for f in filmsOf(c) where !state(f.id).isReady { download(f.id, announceStart: false) }
    }

    func cancelDownload(_ id: String) {
        if case .updating = state(id) { states[id] = .updateAvailable(mb: 12); return }
        states[id] = .notDownloaded
        downloadedOrder.removeAll { $0 == id }
        collectionDownloads = collectionDownloads.filter { cid in collection(cid).filmIDs.contains { state($0).isActive } }
    }

    func update(_ id: String) {
        guard case .updateAvailable = state(id) else { return }
        states[id] = .updating(0)
        batchIDs.insert(id)
    }

    /// Видалити звукоопис; повертає звільнені МБ. Оголошення S3 — без сигналу.
    @discardableResult
    func delete(_ id: String) -> Int {
        let mb = film(id).mb
        states[id] = .notDownloaded
        downloadedOrder.removeAll { $0 == id }
        freeSpaceMB += mb
        announce("Звукоопис видалено. Звільнено \(mb) МБ")
        return mb
    }

    func deleteCollection(_ c: FilmCollection) {
        var mb = 0
        for f in filmsOf(c) where state(f.id).isReady { mb += f.mb; states[f.id] = .notDownloaded; downloadedOrder.removeAll { $0 == f.id } }
        freeSpaceMB += mb
        announce("Звукоописи добірки видалено. Звільнено \(mb) МБ")
    }

    func deleteAll() {
        let mb = usedMB
        for f in films where state(f.id).isReady || state(f.id).progress != nil { states[f.id] = .notDownloaded }
        downloadedOrder.removeAll()
        freeSpaceMB += mb
        announce("Усі завантаження видалено. Звільнено \(mb) МБ")
    }

    func retry(_ id: String) { if case .noSpace = state(id) { states[id] = .notDownloaded }; download(id) }

    // MARK: Загальний індикатор завантажень

    /// Підсумок усіх завантажень і оновлень, що йдуть (`nil`, коли нічого немає).
    struct DownloadSummary: Equatable {
        var total: Int        // фільмів у пачці (без скасованих)
        var done: Int         // уже готових
        var progress: Double  // 0…1 по всій пачці
        var remaining: Int { total - done }
    }

    var downloadSummary: DownloadSummary? {
        var total = 0, done = 0, pending = 0, running = 0
        var sum = 0.0
        for id in batchIDs {
            switch state(id) {
            case .downloading(let p), .updating(let p): total += 1; pending += 1; running += 1; sum += p
            case .downloaded: total += 1; done += 1; sum += 1
            default: break   // скасовано, збій, немає місця — у підсумок не входять
            }
        }
        guard pending > 0 else { return nil }
        return DownloadSummary(total: total, done: done, progress: sum / Double(total))
    }

    private func startTicker() {
        tickTask = Task { [weak self] in
            while !Task.isCancelled {
                try? await Task.sleep(nanoseconds: 300_000_000)
                self?.tick()
            }
        }
    }

    private func tick() {
        for (id, st) in states {
            switch st {
            case .downloading(let p):
                if failNextDownload && p >= 0.4 { failNextDownload = false; states[id] = .failed(p); Signal.problem.play(); continue }
                let np = min(1, p + 0.05)
                if np >= 1 { finishDownload(id) } else { states[id] = .downloading(np) }
            case .updating(let p):
                let np = min(1, p + 0.07)
                if np >= 1 { states[id] = .downloaded; Signal.success.play(); announce("Звукоопис оновлено. Фільм доступний офлайн") }
                else { states[id] = .updating(np) }
            default: break
            }
        }
        // Нічого не вантажиться й не чекає — пачка закінчилась.
        if !batchIDs.isEmpty, downloadSummary == nil { batchIDs = [] }
        if let h = hall, h.phase == .playing, !h.filmEnded {
            hallSecondAcc += 0.3
            guard hallSecondAcc >= 1 else { return }
            hallSecondAcc -= 1
            if h.isPaused { hall?.pausedFor += 1 }
            else if h.position < currentFilm(h).minutes * 60 {
                hall?.position += 1
            }
        }
    }

    private func finishDownload(_ id: String) {
        states[id] = .downloaded
        freeSpaceMB -= film(id).mb
        if let cid = collectionDownloads.first(where: { collection($0).filmIDs.contains(id) }) {
            let c = collection(cid)
            let n = readyCount(c), total = c.filmIDs.count
            if n == 1 { Signal.success.play() }
            if n == total { collectionDownloads.remove(cid); announce("Добірку завантажено"); offerPrepAfterDownload() }
            return
        }
        Signal.success.play()
        announce("Звукоопис завантажено. Фільм доступний офлайн")
        offerPrepAfterDownload()
    }

    /// Перший завантажений звукопис → картка «Підготовка до сеансу» ще вдома, щоб у залі першого разу не було зайвих кроків.
    /// Чекаємо, поки дозвучить «Звукоопис завантажено…»; не показуємо поверх залу, Тест-панелі чи alert-а.
    private func offerPrepAfterDownload() {
        guard !hallPrepSeen, prep == nil else { return }
        Task { @MainActor [weak self] in
            try? await Task.sleep(nanoseconds: 3_000_000_000)
            guard let self, !self.hallPrepSeen, self.prep == nil, self.hall == nil, !self.showTestPanel, self.hallAlert == nil else { return }
            self.prep = PrepRequest(target: nil)
        }
    }

    /// Зник інтернет: активні завантаження стають помилкою («Не вдалося завантажити» + «Спробувати ще раз»), без автопродовження.
    private func failActive() {
        var any = false
        for (id, st) in states { if case .downloading(let p) = st { states[id] = .failed(p); any = true } }
        if any { Signal.problem.play(); announce("Не вдалося завантажити. Перевірте інтернет і спробуйте ще раз") }
    }

    // MARK: Колекції (US-06)

    func simulateCollectionUpdate(_ cid: String) {
        guard let i = collections.firstIndex(where: { $0.id == cid }) else { return }
        if !collections[i].filmIDs.contains(Mock.newCollectionFilm) { collections[i].filmIDs.append(Mock.newCollectionFilm) }
        collectionUpdated.insert(cid)
    }

    // MARK: Навігація

    func push(_ r: Route) {
        switch tab {
        case .catalog: catalogPath.append(r)
        case .myFilms: myFilmsPath.append(r)
        case .settings: settingsPath.append(r)
        }
    }

    /// «Увімкнути звукоопис» → одразу Синхронізація. Без проміжного екрана:
    /// немає звукопису / навушників — короткий alert; мікрофон ще не питали — стандартний системний запит iOS.
    func requestSync(_ target: HallTarget) {
        guard targetReady(target) else { hallAlert = .notDownloaded(target); return }
        // Добірку вмикають, лише коли завантажено всі фільми: інакше пропонуємо докачати решту.
        if case .collection(let cid, _) = target, readyCount(collection(cid)) < collection(cid).filmIDs.count {
            partialPrompt = target; return
        }
        // Перший раз — картка «Підготовка до сеансу» (навіщо мікрофон, «Не турбувати», перевірка звуку).
        if !hallPrepSeen && mic == .notAsked { prep = PrepRequest(target: target); return }
        guard headphones else { hallAlert = .headphones(target); return }
        switch mic {
        case .granted: startHall(target)
        case .denied: hallAlert = .micDenied
        case .notAsked:
            MicAccess.request { [weak self] ok in
                guard let self else { return }
                self.mic = ok ? .granted : .denied
                if ok { self.startHall(target) } else { self.hallAlert = .micDenied }
            }
        }
    }

    /// Завантажити звукоопис цілі (з alert-а «Спершу завантажте звукоопис»).
    /// Кінець картки «Підготовка до сеансу»: більше не показуємо; якщо картку відкрила «Увімкнути звукоопис» — продовжуємо.
    func finishPrep(start: Bool) {
        let t = prep?.target
        hallPrepSeen = true
        prep = nil
        // Після закриття картки: alert-и й зал не можна показувати, поки sheet ще зникає.
        if start, let t {
            Task { @MainActor [weak self] in
                try? await Task.sleep(nanoseconds: 600_000_000)
                self?.requestSync(t)
            }
        }
    }

    /// Ціль «Увімкнути звукоопис» для добірки: синхронізація починає з фільму, що звучав минулого разу, інакше з першого.
    func collectionStartTarget(_ cid: String) -> HallTarget {
        let n = collection(cid).filmIDs.count
        return .collection(cid, start: recent.collectionFilm[cid].map { min($0, n - 1) } ?? 0)
    }

    /// Добірки, до яких входить фільм (US-13): фільм із добірки краще вмикати як добірку.
    func collectionsWith(_ filmID: String) -> [FilmCollection] { collections.filter { $0.filmIDs.contains(filmID) } }

    /// Увімкнений фільм / добірка — нагору «Завантажених».
    private func markRecent(_ t: HallTarget) {
        let k = Recent.key(t)
        recent.items.removeAll { $0 == k }
        recent.items.insert(k, at: 0)
    }

    /// Чи є звукоопис для фільму, що зараз у залі (добірку можуть дивитися неповною).
    func currentFilmReady(_ h: HallSession) -> Bool { state(currentFilm(h).id).isReady }

    func download(_ t: HallTarget) {
        switch t {
        case .film(let id): download(id)
        case .collection(let cid, _): downloadAll(collection(cid))
        }
    }

    func targetMB(_ t: HallTarget) -> Int {
        switch t {
        case .film(let id): film(id).mb
        case .collection(let cid, _): filmsOf(collection(cid)).filter { !state($0.id).isReady }.reduce(0) { $0 + $1.mb }
        }
    }

    func targetReady(_ t: HallTarget) -> Bool {
        switch t {
        case .film(let id): state(id).isReady
        case .collection(let cid, _): readyCount(collection(cid)) > 0
        }
    }

    func targetTitle(_ t: HallTarget) -> String {
        switch t {
        case .film(let id): film(id).title
        case .collection(let cid, _): collection(cid).title
        }
    }

    /// Час, що йде щосекунди: «12:34 з 1:46:00» (на екрані перегляду).
    func positionText(_ pos: Int, _ h: HallSession) -> String { "\(Fmt.clock(pos)) з \(Fmt.clock(currentFilm(h).minutes * 60))" }
    /// Те саме для VoiceOver, без «хв» і двокрапок: «минуло 12 хвилин із 106».
    func positionVoice(_ pos: Int, _ h: HallSession) -> String {
        let m = pos / 60
        let total = Fmt.voice(currentFilm(h).minutes)   // так само, як у профілі фільму: «1 година 46 хвилин»
        if m == 0 { return "щойно почалось, тривалість \(total)" }
        return "минуло \(m) \(Fmt.plural(m, "хвилина", "хвилини", "хвилин")), тривалість \(total)"
    }

    /// Поточний фільм сеансу в залі.
    func currentFilm(_ h: HallSession) -> Film {
        switch h.target {
        case .film(let id): return film(id)
        case .collection(let cid, _):
            let ids = collection(cid).filmIDs
            return film(ids[min(h.filmIndex, ids.count - 1)])
        }
    }

    // MARK: Зал: Синхронізація (US-09)

    func startHall(_ target: HallTarget) {
        var s = HallSession(target: target)
        if case .collection(_, let start) = target { s.filmIndex = start }
        // Мок: окремий фільм у залі вже йде — синхронізація «знаходить» 12-ту хвилину (і так само показує перегляд).
        if case .film(let id) = target { s.position = min(11 * 60, film(id).minutes * 20) }   // короткий фільм — з третини
        s.position = min(s.position, currentFilm(s).minutes * 60 - 60)   // мок: не далі кінця фільму
        hall = s
        markRecent(target)
        runSync(scenario: syncScenario)
    }

    private func runSync(scenario: SyncScenario) {
        hallTask?.cancel()
        startPulse()
        hallTask = Task { [weak self] in
            func wait(_ s: Double) async -> Bool { try? await Task.sleep(nanoseconds: UInt64(s * 1e9)); return !Task.isCancelled }
            guard await wait(3), let self else { return }
            switch scenario {
            case .found: await self.syncFound()
            // AC14/S5: «Проблема» лише там, де потрібна дія людини. Трейлери, шум і зв'язок — без сигналу: застосунок слухає далі сам.
            // Помилка синхронізації (≈20 с без збігу): фільм, найімовірніше, ще не почався. Слухання зупинено, потрібна дія людини
            // (закрити зал і запустити синхронізацію знову, коли фільм почнеться) — тому сигнал «Проблема».
            case .syncError: self.hall?.syncStatus = .syncError; self.stopPulse(); Signal.problem.play()
            case .tooNoisy: self.hall?.syncStatus = .tooNoisy
            case .noConnection: self.hall?.syncStatus = .noConnection
            }
            // «Надто шумно» / «Немає зв'язку»: застосунок слухає ще ~10 с і знаходить фільм (щоб пройти флоу далі).
            if scenario != .found && scenario != .syncError {
                guard await wait(10) else { return }
                await self.syncFound()
            }
        }
    }

    private func syncFound() async {
        hall?.syncStatus = .found
        stopPulse()
        Signal.success.play()
        try? await Task.sleep(nanoseconds: 2_500_000_000)
        guard !Task.isCancelled, hall != nil else { return }
        // Повторна синхронізація після паузи: фільм у залі за цей час пішов далі (мок: на стільки ж), але не далі кінця фільму.
        if let h = hall, h.pausedFor > 0 {
            hall?.position = min(h.position + h.pausedFor, currentFilm(h).minutes * 60 - 60)
            hall?.pausedFor = 0
        }
        hall?.phase = .playing
    }

    private func startPulse() {
        pulseTask?.cancel()
        pulseTask = Task { [weak self] in
            while !Task.isCancelled {
                try? await Task.sleep(nanoseconds: 30_000_000_000)
                guard !Task.isCancelled, let self, let h = self.hall, h.phase == .sync, h.syncStatus != .found else { return }
                Signal.pulse.play()
            }
        }
    }
    private func stopPulse() { pulseTask?.cancel() }

    // MARK: Зал: Перегляд (US-10, 11, 13, 14)

    /// «Пауза» (укриття, перерва): звукоопис на паузі. «Продовжити» (`resume`) — з того місця, де зупинили, без синхронізації;
    /// якщо фільм у залі пішов далі — «Синхронізувати знову» (`resyncInPlace`).
    func pause() {
        guard hall?.phase == .playing, hall?.isPaused == false else { return }
        hallTask?.cancel()
        hall?.nextCountdown = nil   // пауза скасовує автоперехід на наступний фільм
        hall?.isPaused = true
        clearMute()                 // пауза людини сильніша за переривання: після нього саме нічого не вмикається
    }

    /// «Продовжити» після паузи: просто далі з того місця, де зупинили (фільм не слухаємо, місце не шукаємо).
    func resume() {
        guard let h = hall, h.phase == .playing, h.isPaused, headphones else { return }
        hall?.isPaused = false
        hall?.pausedFor = 0
    }

    // MARK: Зал: «Без звуку» (переривання під час перегляду)

    /// Переривання заглушило звукоопис (дзвінок, навушник, Siri, будильник, чужий застосунок). Це не пауза: час фільму йде далі,
    /// тож звук повертається з поточного місця. На паузі людини, під час синхронізації й після кінця фільму не діє.
    func mute(_ cause: Interruption) {
        guard let h = hall, h.phase == .playing, !h.isPaused, !h.filmEnded else { return }
        hall?.muteCauses.insert(cause)
        hall?.unmuteFailed = false
        SignalLog.shared.push("🔇 Без звуку: \(cause.title)")
        // AC8: голосом не кажемо (динамік, дзвінок). Навушник — лише вібрація, решту покаже екран і iOS.
        if cause == .headphones { Signal.vibrate.play() }
    }

    /// Причина зникла (навушник повернули, дзвінок завершився). Коли причин не лишилось — пробуємо повернути звук сам.
    func interruptionEnded(_ cause: Interruption) {
        guard hall?.muteCauses.contains(cause) == true else { return }
        hall?.muteCauses.remove(cause)
        if hall?.muteCauses.isEmpty == true { attemptUnmute() }
    }

    /// Автоповернення звуку. Мок: Тест-панель може зробити так, що iOS звук не повернула (`unmuteWillFail`).
    private func attemptUnmute() {
        if unmuteWillFail {
            failUnmute()
        } else {
            hall?.unmuteFailed = false
            SignalLog.shared.push("🔊 Звук повернувся сам")
            Signal.successQuiet.play()   // тихий успіх, без голосу: під час фільму тиша
        }
    }

    /// Запасний стан: причини немає, а звуку немає. Потрібна дія людини — «Проблема» + голос; банер висить до зміни стану.
    private func failUnmute() {
        hall?.unmuteFailed = true
        SignalLog.shared.push("🔇 Звук не повернувся сам")
        Signal.problem.play()
        announce("Звук не повернувся. Натисніть «Увімкнути звук»")
    }

    /// «Увімкнути звук» (кнопка, Magic Tap, кнопка навушника, екран блокування): людина повертає звук сама з поточного місця.
    /// Поки навушники від'єднано — недоступно (звук пішов би в зал).
    func unmute() {
        guard let h = hall, h.phase == .playing, h.needsUnmute else { return }
        guard headphones || !h.muteCauses.contains(.headphones) else { return }
        hall?.muteCauses = []
        hall?.unmuteFailed = false
        SignalLog.shared.push("🔊 Звук увімкнено вручну")
        Signal.successQuiet.play()
    }

    /// Тест: усі переривання, крім навушників (їх знімає підключення), закінчились — iOS про це повідомила.
    func endInterruptions() {
        guard let h = hall, h.isMuted else { return }
        let others = h.muteCauses.filter { $0 != .headphones }
        guard !others.isEmpty else { return }
        hall?.muteCauses.subtract(others)
        if hall?.muteCauses.isEmpty == true { attemptUnmute() }
    }

    /// Тест: переривання закінчилось, але iOS не повідомила (немає події «кінець»). Застосунок помічає це, коли повертається на передній
    /// план, а причини вже немає, — одразу запасний стан.
    func interruptionEndedSilently() {
        guard let h = hall, h.isMuted else { return }
        hall?.muteCauses.subtract(h.muteCauses.filter { $0 != .headphones })
        if hall?.muteCauses.isEmpty == true { failUnmute() }
    }

    private func clearMute() {
        hall?.muteCauses = []
        hall?.unmuteFailed = false
    }

    /// Повторна синхронізація («Синхронізувати знову», Magic Tap, навушники підключили знову, звукоопис дозавантажився):
    /// той самий стандартний екран «Слухаю фільм», що й на початку сеансу; знайшли → «Фільм знайдено» → перегляд.
    /// Окремого стану «Шукаю місце» / «Не чую фільму» на екрані перегляду немає: застосунок не слухає постійно.
    func resyncInPlace() {
        guard let h = hall, h.phase == .playing, headphones else { return }
        hallTask?.cancel()
        hall?.nextCountdown = nil
        hall?.isPaused = false
        // «Синхронізувати знову» — запасний шлях, якщо «Увімкнути звук» не допомогло. Знімає лише вимкнення людини
        // і збій повернення; дзвінок, Siri, будильник чи інший застосунок, поки вони тривають, звук не відпускають.
        hall?.muteCauses.remove(.user)
        hall?.unmuteFailed = false
        hall?.phase = .sync
        hall?.syncStatus = .listening
        runSync(scenario: syncScenario)
    }

    /// «Запустити синхронізацію» на екрані помилки: слухання зупинилось саме (≈20 с без збігу) — слухаємо знову, зал не закриваємо.
    /// Мок: цього разу фільм уже йде — знаходимо його.
    func restartSync() {
        guard let h = hall, h.phase == .sync, h.syncStatus == .syncError || h.syncStatus == .noHeadphones, headphones else { return }
        hall?.syncStatus = .listening
        runSync(scenario: .found)
    }

    private func headphonesUnplugged() {
        if hall?.phase == .sync {
            // Синхронізація (і 2,5 с після «Фільм знайдено»): перестаємо слухати й не переходимо в перегляд, поки навушник не повернуть.
            hallTask?.cancel(); hallTask = nil
            stopPulse()
            pausedByHeadphones = true
            hall?.syncStatus = .noHeadphones
            Signal.vibrate.play()
            return
        }
        guard hall?.phase == .playing else { return }
        // AC8: без навушників — лише вібрація. Голосом не оголошуємо: VoiceOver тепер звучить у динамік, у зал.
        if hall?.isPaused == true { Signal.vibrate.play(); return }   // пауза людини лишається паузою
        mute(.headphones)   // не пауза: звук заглушено, час фільму йде далі; повернуть навушник — звук повернеться сам
    }

    private func headphonesPluggedBack() {
        pausedByHeadphones = false
        if hall?.phase == .sync {
            // Синхронізація сама НЕ продовжується: лишається екран «Навушник від'єднано» (текст стає «підключено»),
            // людина сама натискає «Синхронізувати знову».
            return
        }
        // Перегляд: навушник повернули → знімаємо причину «навушники»; коли інших причин немає — звук повертається сам
        // з поточного місця (час ішов). Не повернувся — запасний стан «Звук не повернувся сам».
        interruptionEnded(.headphones)
    }

    /// Поки триває сеанс без навушників — жодного звуку сигналів у динамік (лише вібрація).
    private func updateSpeakerGuard() { Signal.speakerMuted = hall != nil && !headphones }

    /// Тест-подія: поточний фільм дійшов до кінця.
    func finishCurrentFilm() {
        guard let h = hall else { return }
        clearMute()
        if case .collection(let cid, _) = h.target {
            let c = collection(cid)
            if h.filmIndex + 1 < c.filmIDs.count {
                hall?.filmEnded = true
                Signal.finish.play()
                startAutoNext()
                return
            }
        }
        hall?.phase = .finished
        if case .collection(let cid, _) = h.target { recent.collectionFilm[cid] = nil }   // добірку додивились — наступного разу з першого
        Signal.finish.play()
    }

    /// Автоперехід: кнопка «Наступний фільм» з таймером. Людина нічого не натиснула за `autoNextSeconds` — наступний фільм вмикається сам.
    /// Будь-яка дія (пауза, «Синхронізувати знову», список фільмів, «Завершити сеанс») таймер скасовує.
    private func startAutoNext() {
        hallTask?.cancel()
        hall?.nextCountdown = Self.autoNextSeconds
        hallTask = Task { [weak self] in
            while true {
                try? await Task.sleep(nanoseconds: 1_000_000_000)
                guard !Task.isCancelled, let self, let h = self.hall, let left = h.nextCountdown else { return }
                if left <= 1 { self.jumpToCollectionFilm(h.filmIndex + 1); return }
                self.hall?.nextCountdown = left - 1
            }
        }
    }

    /// Людина відкрила список фільмів чи інакше втрутилась: автоперехід скасовано.
    func cancelAutoNext() { hall?.nextCountdown = nil; hallTask?.cancel() }

    /// Перейти на фільм добірки (кнопки «Попередній» / «Наступний», ротор, список) або автоперехід після таймера.
    func jumpToCollectionFilm(_ index: Int) {
        guard let h = hall, case .collection(let cid, _) = h.target else { return }
        let count = collection(cid).filmIDs.count
        guard (0..<count).contains(index) else { return }
        hall?.filmIndex = index
        hall?.filmEnded = false
        hall?.nextCountdown = nil
        hall?.position = 0
        clearMute()
        // Без фальшивого «Успіху»: новий фільм треба почути в залі → знову Синхронізація.
        hall?.phase = .sync
        hall?.syncStatus = .listening
        runSync(scenario: .found)
    }

    /// Тест-подія: iOS вивантажила застосунок (US-12) → мікрофон вимкнено, людина в «Завантажених». Без звуку.
    func interruptSession() { leaveHall(reason: "Мікрофон вимкнено. Щоб продовжити, увімкніть звукоопис: фільм — першим у «Завантажених»") }

    /// Вимкнути мікрофон і повернутися в «Завантажені», де цей фільм / добірка — першим рядком.
    /// Місце не зберігаємо: увімкнувши знову, потрібно знову синхронізуватися.
    func leaveHall(reason: String) {
        guard hall != nil else { return }
        closeHall()
        showDownloads()
        announce(reason)
    }

    /// Фокус на першому рядку «Завантажених» (там — щойно увімкнений фільм).
    @Published var focusDownloadsTop: UUID?

    /// Відкрити «Завантажені» з фокусом на першому рядку.
    func showDownloads() {
        myFilmsPath = []
        tab = .myFilms
        focusDownloadsTop = UUID()
    }

    /// Закрити зал.
    func closeHall() {
        hallTask?.cancel(); stopPulse()
        hall = nil
    }

    /// «Завершити сеанс» на екрані перегляду: мікрофон і звукоопис вимикаються.
    /// До кінця фільму → «Сеанс завершено», після кінця → «Перегляд завершено».
    func endSession() {
        guard let h = hall else { return }
        hallTask?.cancel(); stopPulse()
        hall?.endedEarly = h.phase != .finished
        hall?.phase = .finished
        hall?.isPaused = false
        clearMute()
    }

    // MARK: Скидання

    func resetAll() {
        closeHall()
        states = [:]; downloadedOrder = []; batchIDs = []; collections = Mock.collections
        collectionUpdated = []; recent = Recent()
        catalogPath = []; myFilmsPath = []; settingsPath = []
        online = true; freeSpaceMB = 2048; mic = .notAsked; headphones = true
        collectionDownloads = []; partialPrompt = nil; prep = nil; hallAlert = nil; testButtonVisible = true
        onboarded = false; hallPrepSeen = false; playingHintHeard = false; tab = .catalog
    }

    /// «Перейти до фільмів» на Привітанні: чистий стан (нічого не завантажено, мікрофон не питали, прапорці першого запуску скинуто).
    /// Демо-дані лишаються лише тоді, коли Привітання пропущено.
    func finishWelcome() {
        resetAll()
        onboarded = true
        tab = .catalog
    }
}
