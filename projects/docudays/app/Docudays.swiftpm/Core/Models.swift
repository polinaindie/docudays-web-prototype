import Foundation

struct Film: Identifiable, Hashable {
    let id: String          // = назва (унікальна в моках)
    let title: String
    let kind: String        // «Повний метр» / «Короткий метр»
    let minutes: Int
    let mb: Int
    let director: String
    let country: String
    let year: Int
    let language: String
    let version: String
    let credits: String     // «Звукоопис: …»
    var summary: String
    var versions: [String] = []   // US-04 TBD: кілька версій фільму

    var isShort: Bool { kind == "Короткий метр" }
}

/// Рядок титрів: «Режисерська робота: Мстислав Чернов».
struct Credit: Hashable {
    let role: String
    let names: String
    init(_ role: String, _ names: String) { self.role = role; self.names = names }
}

/// Поля сторінки фільму на docudays.ua/catalogue/films (еталон від Docudays). Дані — `Core/FilmSite.swift` (генерується).
struct FilmSite {
    let pageID: Int            // docudays.ua/catalogue/films/<pageID>/
    let tags: [String]         // теми без «#»: «війна», «права людини»
    let logline: String        // короткий опис (виділений абзац)
    let synopsis: [String]     // повний опис, абзаци
    let team: [Credit]         // творча команда
    let production: [String]   // «Виробництво», «Копродукція: …»
    let distribution: [String]
    let festivals: String
    let web: String?           // «Веб-сторінка фільму»
}

extension Film {
    var site: FilmSite? { FilmSite.byFilmID[id] }
    /// Ім'я зображення в Posters.xcassets — перший кадр сторінки фільму на сайті.
    var poster: String? { site.map { "poster-\($0.pageID)" } }

    /// Команда звукоопису (МОК): студія і голос — з `credits`, решта ролей — за студією.
    var adTeam: [Credit] {
        let studio = credits.split(separator: "«").dropFirst().first?.split(separator: "»").first.map(String.init) ?? "Чути кіно"
        let voice = credits.range(of: "голос ").map { String(credits[$0.upperBound...]) }
        let m = Mock.adStudios[studio] ?? Mock.adStudios["Чути кіно"]!
        return [Credit("Студія", "«\(studio)»"), Credit("Сценарій звукоопису", m.script),
                Credit("Голос", voice ?? m.voice), Credit("Консультування", m.consultant),
                Credit("Звукорежисура", m.sound)]
    }
}

struct FilmCollection: Identifiable, Hashable {
    let id: String
    let title: String
    var filmIDs: [String]
    let durationText: String   // «1 год 10 хв»
    let durationVoice: String  // «1 година 10 хвилин»
    let mb: Int
}

/// Стан звукоопису фільму на телефоні.
enum DownloadState: Equatable {
    case notDownloaded
    case downloading(Double)          // 0…1
    case failed(Double)               // збій (зокрема зник інтернет) — потрібна дія «Спробувати ще раз»
    case noSpace                      // не вистачає пам'яті
    case downloaded
    case updateAvailable(mb: Int)     // US-16
    case updating(Double)
    case unavailable                  // US-04 TBD: фільм більше недоступний

    var isReady: Bool {
        switch self { case .downloaded, .updateAvailable, .updating: true; default: false }
    }
    var isActive: Bool {
        switch self { case .downloading, .updating: true; default: false }
    }
    var progress: Double? {
        switch self { case .downloading(let p), .failed(let p), .updating(let p): p; default: nil }
    }
}

enum Fmt {
    /// Вік паузи: «з 19:52» / «з учора, 19:52» / «з 7 жовтня, 19:52».
    static func pausedSince(_ d: Date) -> String {
        let cal = Calendar.current
        let time = d.formatted(.dateTime.hour(.twoDigits(amPM: .omitted)).minute(.twoDigits))
        if cal.isDateInToday(d) { return "з \(time)" }
        if cal.isDateInYesterday(d) { return "з учора, \(time)" }
        let day = d.formatted(.dateTime.day().month(.wide).locale(Locale(identifier: "uk_UA")))
        return "з \(day), \(time)"
    }
    /// «1 год 32 хв» / «18 хв»
    static func short(_ m: Int) -> String { m >= 60 ? "\(m / 60) год \(m % 60) хв" : "\(m) хв" }
    /// «1 година 32 хвилини»
    static func voice(_ m: Int) -> String {
        let h = m / 60, mm = m % 60
        var parts: [String] = []
        if h > 0 { parts.append("\(h) \(plural(h, "година", "години", "годин"))") }
        if mm > 0 || h == 0 { parts.append("\(mm) \(plural(mm, "хвилина", "хвилини", "хвилин"))") }
        return parts.joined(separator: " ")
    }
    static func plural(_ n: Int, _ one: String, _ few: String, _ many: String) -> String {
        let n10 = n % 10, n100 = n % 100
        if n10 == 1 && n100 != 11 { return one }
        if (2...4).contains(n10) && !(12...14).contains(n100) { return few }
        return many
    }
    static func films(_ n: Int) -> String { "\(n) \(plural(n, "фільм", "фільми", "фільмів"))" }
    static func percent(_ p: Double) -> String { "\(Int((p * 100).rounded()))%" }
    /// «1:02:15» для позиції перегляду
    static func clock(_ sec: Int) -> String {
        let h = sec / 3600, m = (sec % 3600) / 60, s = sec % 60
        return h > 0 ? String(format: "%d:%02d:%02d", h, m, s) : String(format: "%d:%02d", m, s)
    }
    /// «1 година 2 хвилини» для VO-позиції
    static func clockVoice(_ sec: Int) -> String { voice(max(sec / 60, 0)) }
}

enum Mock {
    // Назви, режисери, країни, роки, мови й тривалість — з каталогу docudays.ua/catalogue/films (завершені фільми).
    // `summary` — переказ, запасний опис (основний — з сайту, `Film.site`); розмір файлу, мовна версія і автори звукопису — моки.
    static let films: [Film] = ([
        Film(id: "2000 метрів до Андріївки", title: "2000 метрів до Андріївки", kind: "Повний метр", minutes: 106, mb: 53, director: "Мстислав Чернов", country: "Україна, США", year: 2025, language: "українська", version: "оригінальна", credits: "Звукоопис: команда «Чути кіно», голос Ірина Лук'яненко", summary: "Новий фільм Мстислава Чернова, автора «20 днів у Маріуполі», про штурмову групу, що пробивається до окупованого села."),
        Film(id: "Блаженні", title: "Блаженні", kind: "Повний метр", minutes: 95, mb: 47, director: "Андрій Лисецький", country: "Україна, Німеччина, Латвія", year: 2026, language: "українська, російська", version: "субтитри українською", credits: "Звукоопис: студія «Тифлокадр», голос Тарас Гнатюк", summary: "Українські митці у війні шукають відповідь, що може зробити митець, коли світ палає."),
        Film(id: "Буча. Яблунська", title: "Буча. Яблунська", kind: "Повний метр", minutes: 65, mb: 32, director: "Дмитро Джулай", country: "Україна", year: 2025, language: "українська", version: "оригінальна", credits: "Звукоопис: команда «Чути кіно»", summary: "Радіо Свобода поминутно відтворює три березневі дні 2022 року на вулиці Яблунській у Бучі."),
        Film(id: "Бій", title: "Бій", kind: "Короткий метр", minutes: 11, mb: 5, director: "Ольга Самолевська", country: "Україна", year: 2025, language: "без діалогу", version: "оригінальна", credits: "Звукоопис: студія «Тифлокадр», голос Ольга Сидоренко", summary: "Експериментальна відеопоезія без слів про витривалість і внутрішню силу."),
        Film(id: "В очікуванні", title: "В очікуванні", kind: "Короткий метр", minutes: 11, mb: 5, director: "Галина Лаврінець", country: "Україна", year: 2025, language: "українська", version: "оригінальна", credits: "Звукоопис: команда «Чути кіно», голос Ірина Лук'яненко", summary: "Під час обміну полоненими родичі чекають біля лікарні, хто ж повернувся."),
        Film(id: "В повітрі", title: "В повітрі", kind: "Повний метр", minutes: 93, mb: 46, director: "Оксана Коклонська", country: "Чехія, Україна, Литва", year: 2025, language: "українська", version: "оригінальна", credits: "Звукоопис: студія «Тифлокадр», голос Тарас Гнатюк", summary: "Мрії 9-річного циркового акробата перериває повномасштабне вторгнення."),
        Film(id: "Голос мами", title: "Голос мами", kind: "Повний метр", minutes: 86, mb: 43, director: "Ганна Яровенко", country: "Україна, Польща, Канада", year: 2025, language: "українська, польська", version: "субтитри українською", credits: "Звукоопис: команда «Чути кіно»", summary: "Жінка з дітьми рятується в Польщі, а її батько лишається в окупованому селі під Києвом."),
        Film(id: "З любов’ю з фронту", title: "З любов’ю з фронту", kind: "Повний метр", minutes: 98, mb: 49, director: "Аліса Коваленко", country: "Чехія, Україна, Польща", year: 2025, language: "українська", version: "оригінальна", credits: "Звукоопис: студія «Тифлокадр», голос Ольга Сидоренко", summary: "Листи матері до сина, який колись виросте, переплетені з щоденником фронтового життя."),
        Film(id: "Закарбовано в пам'яті", title: "Закарбовано в пам'яті", kind: "Повний метр", minutes: 94, mb: 47, director: "Христина Пащин", country: "Катар, Україна, Великобританія", year: 2026, language: "кримськотатарська, українська, англійська", version: "субтитри українською", credits: "Звукоопис: команда «Чути кіно», голос Ірина Лук'яненко", summary: "Кримськотатарська родина ризикує всім заради батьківщини і рідних, які мусили виїхати.", versions: ["субтитри українською", "англійська версія"]),
        Film(id: "Коли вода кричить", title: "Коли вода кричить", kind: "Повний метр", minutes: 62, mb: 31, director: "Олеся Біда", country: "Україна", year: 2025, language: "українська", version: "оригінальна", credits: "Звукоопис: студія «Тифлокадр», голос Тарас Гнатюк", summary: "Розслідування про те, як окупанти зірвали евакуацію після підриву Каховської греблі."),
        Film(id: "Королеви радості", title: "Королеви радості", kind: "Повний метр", minutes: 90, mb: 45, director: "Ольга Гібелінда", country: "Чехія, Франція, Україна", year: 2025, language: "українська, російська", version: "субтитри українською", credits: "Звукоопис: команда «Чути кіно»", summary: "Три квір-персони говорять про силу, надію і права ЛГБТК+ людей під час війни."),
        Film(id: "Мілітантропос", title: "Мілітантропос", kind: "Повний метр", minutes: 111, mb: 55, director: "Семен Мозговий", country: "Україна", year: 2025, language: "українська", version: "оригінальна", credits: "Звукоопис: студія «Тифлокадр», голос Ольга Сидоренко", summary: "Про те, як змінюється людина, коли входить у стан війни."),
        Film(id: "Нескорені: Голоси ветеранів та їхніх партнерок", title: "Нескорені: Голоси ветеранів та їхніх партнерок", kind: "Короткий метр", minutes: 31, mb: 15, director: "Максим Чужа", country: "Україна", year: 2025, language: "українська", version: "оригінальна", credits: "Звукоопис: команда «Чути кіно», голос Ірина Лук'яненко", summary: "Понад двадцять ветеранів і їхніх партнерок розповідають свої історії окремо, а потім зустрічаються разом."),
        Film(id: "Паром Пливе", title: "Паром Пливе", kind: "Короткий метр", minutes: 18, mb: 9, director: "Жора Папоян", country: "Україна", year: 2026, language: "українська", version: "оригінальна", credits: "Звукоопис: студія «Тифлокадр», голос Тарас Гнатюк", summary: "Учитель музики із Заліщиків грає на похоронах військових і готує дітей до весняного концерту."),
        Film(id: "По батькові", title: "По батькові", kind: "Короткий метр", minutes: 22, mb: 11, director: "Марія Пономарьова", country: "Україна, Нідерланди", year: 2026, language: "українська, англійська", version: "субтитри українською", credits: "Звукоопис: команда «Чути кіно»", summary: "Режисерка шукає частину свого імені, яка без її відома зникла з закордонних документів."),
        Film(id: "Розстріляний: історія чоловіка, який проривався додому", title: "Розстріляний: історія чоловіка, який проривався додому", kind: "Короткий метр", minutes: 40, mb: 20, director: "Тарас Федоренко", country: "Україна", year: 2025, language: "українська", version: "оригінальна", credits: "Звукоопис: студія «Тифлокадр», голос Ольга Сидоренко", summary: "Чоловік у 2022 році намагається виїхати з Київщини Житомирською трасою під обстрілами."),
        Film(id: "Сліди", title: "Сліди", kind: "Повний метр", minutes: 82, mb: 41, director: "Марися Нікітюк", country: "Україна, Польща", year: 2026, language: "українська", version: "оригінальна", credits: "Звукоопис: команда «Чути кіно», голос Ірина Лук'яненко", summary: "Українки, які пережили сексуальне насильство і катування, говорять про пережите і ламають мовчання."),
        Film(id: "Стрічка часу", title: "Стрічка часу", kind: "Повний метр", minutes: 125, mb: 62, director: "Катерина Горностай", country: "Україна, Нідерланди, Франція, Люксембург", year: 2025, language: "українська", version: "оригінальна", credits: "Звукоопис: студія «Тифлокадр», голос Тарас Гнатюк", summary: "Школа в Україні працює попри війну: учні й учителі вчаться під постійною загрозою."),
        Film(id: "Тиха Повінь", title: "Тиха Повінь", kind: "Повний метр", minutes: 90, mb: 45, director: "Дмитро Сухолиткий-Собчук", country: "Україна, Німеччина", year: 2025, language: "українська", version: "оригінальна", credits: "Звукоопис: команда «Чути кіно»", summary: "Мирне життя пацифістської релігійної громади на заході України руйнують повінь і війна."),
        Film(id: "Тиша лиманів", title: "Тиша лиманів", kind: "Повний метр", minutes: 70, mb: 35, director: "Володимир Бакум", country: "Україна", year: 2026, language: "українська", version: "оригінальна", credits: "Звукоопис: студія «Тифлокадр», голос Ольга Сидоренко", summary: "Медитативний фільм про Тузлівські лимани і людей, які бережуть природу під час війни."),
    ]).sorted { $0.title.compare($1.title, locale: Locale(identifier: "uk_UA")) == .orderedAscending }   // за українським алфавітом
    static let total = films.count   // розмір каталогу для «N з …»

    static let collections: [FilmCollection] = [
        FilmCollection(id: "Короткий метр, блок 2", title: "Короткий метр, блок 2", filmIDs: ["Бій", "В очікуванні", "Паром Пливе", "По батькові", "Нескорені: Голоси ветеранів та їхніх партнерок"], durationText: "1 год 33 хв", durationVoice: "1 година 33 хвилини", mb: 46),
        FilmCollection(id: "Докуклуб: Свідчення", title: "Докуклуб: Свідчення", filmIDs: ["Буча. Яблунська", "Коли вода кричить", "Тиша лиманів"], durationText: "3 год 17 хв", durationVoice: "3 години 17 хвилин", mb: 97),
    ]

    /// Команди звукоопису (МОК, імена вигадані): сценарій, голос за замовчуванням, незряча консультантка/консультант, звукорежисура.
    static let adStudios: [String: (script: String, voice: String, consultant: String, sound: String)] = [
        "Чути кіно": ("Марта Гончаренко", "Ірина Лук'яненко", "Олег Кравець", "Денис Полтавець"),
        "Тифлокадр": ("Софія Левченко", "Тарас Гнатюк", "Наталія Бондар", "Артем Ковальчук"),
    ]

    /// Фільм, який додається в добірку при «Добірку оновлено» (US-06).
    static let newCollectionFilm = "Розстріляний: історія чоловіка, який проривався додому"
}
