import SwiftUI

/// Профіль фільму (US-04, US-05, US-16): один екран, що перемикається за `store.state(filmID)`.
/// Поля — як на сторінці фільму docudays.ua/catalogue/films (еталон від Docudays) + команда звукоопису.
/// Фокус: 1 заголовок → 2 статус/повідомлення → 3 головна кнопка → (друга кнопка) → короткий опис → факти →
/// розділи «Опис», «Команда звукоопису», «Творча команда», «Виробництво і фестивалі» (заголовки — для ротора) → «Видалити звукоопис».
/// Постер VoiceOver пропускає: він для слабозрячих і зрячих супутників.
struct FilmProfileView: View {
    let filmID: String
    /// Є, коли профіль відкрито з добірки: окремий фільм із добірки не завантажуємо, лише всю добірку
    /// (самостійно його можна завантажити лише з «Усі фільми»).
    var collectionID: String? = nil
    @EnvironmentObject var store: AppStore

    @State private var netError = false          // US-04: спроба завантажити без інтернету
    @State private var confirmDelete = false     // US-04: підтвердження видалення
    @State private var versionIndex = 0          // US-04 TBD: кілька версій
    @State private var lastBucket = 0            // кроки прогресу 25/50/75

    private var film: Film { store.film(filmID) }
    private var state: DownloadState { store.state(filmID) }

    var body: some View {
        DDScreen {
            DDPoster(name: film.poster)
            DDFilmTitle(film.title)
            // Фільм із добірки — просто фільм, який можна завантажити; «частина добірки» не пишемо. Шлях до добірки — лише кнопкою нижче.
            let inCol = store.collectionsWith(filmID).first
            stateBlock
            if let c = inCol, collectionID == nil {
                DDButton("Відкрити добірку: \(c.title)", style: .secondary) { store.push(.collection(c.id)) }
            }
            Text(film.site?.logline ?? film.summary)
                .font(.body).foregroundStyle(DD.label)
                .lineSpacing(4)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
            C_Facts(film: film, versionIndex: versionIndex)
            if film.versions.count > 1 { versionPicker }
            if let paragraphs = film.site?.synopsis, !paragraphs.isEmpty {
                C_Section("Опис")
                ForEach(paragraphs, id: \.self) { DDText($0) }
            }
            C_Section("Команда звукоопису")
            C_InfoList(rows: film.adTeam.map { ($0.role, $0.names) })
            if let team = film.site?.team, !team.isEmpty {
                C_Section("Творча команда")
                C_InfoList(rows: team.map { ($0.role, $0.names) })
            }
            if let site = film.site, !productionRows(site).isEmpty {
                C_Section("Виробництво і фестивалі")
                C_InfoList(rows: productionRows(site))
            }
            if let web = film.site?.web, let url = URL(string: web) {
                Link(destination: url) {
                    Text("Веб-сторінка фільму")
                        .font(.body)
                        .foregroundStyle(DD.blue)
                        .fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
                }
            }
            if showsDeleteAtBottom {
                DDButton("Видалити звукоопис", style: .destructive) { confirmDelete = true }
            }
        }
        .navigationTitle("")   // назва вже є в заголовку екрана — VoiceOver не читає її двічі
        .ddInlineTitle()
        .ddConfirm($confirmDelete, title: "Видалити звукоопис?",
                   message: "Звільнить \(film.mb) МБ. Завантажити можна знову.",
                   destructive: "Видалити звукоопис") { _ = store.delete(filmID) }
        .onAppear { announceCurrent() }
        .onChange(of: state) { old, new in handleChange(old, new) }
    }

    // MARK: Блок станів (статус + головна кнопка)

    private var showsDeleteAtBottom: Bool {
        switch state { case .downloaded, .updateAvailable: true; default: false }
    }

    @ViewBuilder private var stateBlock: some View {
        switch state {
        case .notDownloaded:
            if netError {
                DDBanner(title: "Немає інтернету", message: "Підключіться до інтернету і спробуйте ще раз",
                         buttonTitle: "Спробувати ще раз") { tapDownload() }
            } else {
                DDStatus("Звукоопис не завантажено · \(film.mb) МБ",
                         voice: "Звукоопис не завантажено, \(film.mb) МБ")
                DDButton("Завантажити звукоопис") { tapDownload() }
            }
        case .downloading(let p):
            C_ProgressStatus(text: "Завантажується, \(Fmt.percent(p))", extra: nil, value: p)
            DDButton("Скасувати завантаження, \(Fmt.percent(p))", style: .secondary) { store.cancelDownload(filmID) }
        case .failed:
            DDBanner(title: "Не вдалося завантажити", message: "Перевірте інтернет і спробуйте ще раз",
                     buttonTitle: "Спробувати ще раз") { store.retry(filmID) }
        case .noSpace:
            DDBanner(title: "Немає місця", message: "Видаліть переглянуті фільми",
                     buttonTitle: "Відкрити завантажені") { store.tab = .myFilms }
        case .downloaded:
            Label { Text("Звукоопис завантажено. Фільм доступний офлайн").font(.body.weight(.semibold)) } icon: { Image(systemName: "checkmark.circle.fill") }
                .foregroundStyle(DD.green)
                .frame(maxWidth: .infinity, alignment: .leading)
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("Звукоопис завантажено. Фільм доступний офлайн")
            DDButton("Увімкнути звукоопис") { store.requestSync(.film(filmID)) }
            if !store.hallPrepSeen {
                DDButton("Підготуватися до перегляду", style: .secondary) { store.prep = PrepRequest(target: nil) }
            }
            // Мікрофон заборонено — кажемо вдома, а не біля залу (тест персон): після головної кнопки, щоб не зсувати її з 3-го місця.
            if store.mic == .denied {
                DDBanner(title: "Мікрофон заборонено", message: "Без мікрофона телефон не почує фільм. Дозвольте його в Налаштуваннях телефону",
                         buttonTitle: "Відкрити Налаштування") { MicAccess.openSettings() }
            }
        case .updateAvailable(let mb):
            C_InfoBanner(title: "Є нова версія звукопису", message: "Оновіть до показу")
            DDButton("Оновити звукоопис, \(mb) МБ") { store.update(filmID) }
        case .updating(let p):
            C_ProgressStatus(text: "Оновлюється, \(Fmt.percent(p))",
                             extra: "Стару версію можна запустити з вкладки «Завантажені»", value: p)
            DDButton("Скасувати оновлення, \(Fmt.percent(p))", style: .secondary) { store.cancelDownload(filmID) }
        case .unavailable:
            C_InfoBanner(title: "Фільм більше недоступний",
                         message: "Звукоопис можна видалити, щоб звільнити \(film.mb) МБ")
            DDButton("Видалити звукоопис", style: .destructive) { confirmDelete = true }
        }
    }

    /// «Виробництво», «Копродукція», «Дистриб'юція», «Фестивалі» — як на сайті.
    private func productionRows(_ site: FilmSite) -> [(String, String)] {
        var r: [(String, String)] = site.production.map { p in
            p.hasPrefix("Копродукція: ") ? ("Копродукція", String(p.dropFirst("Копродукція: ".count))) : ("Виробництво", p)
        }
        if !site.distribution.isEmpty { r.append(("Дистриб'юція", site.distribution.joined(separator: ", "))) }
        if !site.festivals.isEmpty { r.append(("Фестивалі", site.festivals)) }
        return r
    }

    // MARK: Версії (TBD)

    private var versionPicker: some View {
        Menu {
            ForEach(Array(film.versions.enumerated()), id: \.offset) { i, v in
                Button(v) { versionIndex = i; announce("Версія для синхронізації: \(v)") }
            }
        } label: {
            Text("Змінити версію для синхронізації")
                .font(.body)
                .foregroundStyle(DD.blue)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
        }
        .accessibilityLabel("Змінити версію для синхронізації")
        .accessibilityValue(film.versions[min(versionIndex, film.versions.count - 1)])
    }

    // MARK: Дії та оголошення

    private func tapDownload() {
        if store.online {
            netError = false
            store.download(filmID)
        } else {
            netError = true
            Signal.problem.play()
            announce("Немає інтернету. Підключіться до інтернету і спробуйте ще раз")
        }
    }

    private func tapDownloadOffline() {
        Signal.problem.play()
        announce("Немає інтернету. Підключіться до інтернету і спробуйте ще раз")
    }

    private func announceCurrent() {
        switch state {
        case .failed: announce("Не вдалося завантажити. Перевірте інтернет і спробуйте ще раз")
        case .noSpace: announce("Немає місця. Видаліть переглянуті фільми")
        case .updateAvailable: announce("Є нова версія звукопису. Оновіть до показу")
        case .unavailable: announce("Фільм більше недоступний")
        default: break
        }
        lastBucket = Int((state.progress ?? 0) * 4)
    }

    private func handleChange(_ old: DownloadState, _ new: DownloadState) {
        if new != .notDownloaded { netError = false }
        switch new {
        case .failed:
            Signal.problem.play()
            announce("Не вдалося завантажити. Перевірте інтернет і спробуйте ще раз")
        case .noSpace: announce("Немає місця. Видаліть переглянуті фільми")
        case .updateAvailable:
            if case .updating = old {} else { announce("Є нова версія звукопису. Оновіть до показу") }
        case .unavailable: announce("Фільм більше недоступний")
        case .downloading(let p), .updating(let p):
            let b = Int(p * 4)
            if b != lastBucket {
                if b > lastBucket, (1...3).contains(b) {
                    let word = { if case .updating = new { return "Оновлюється" } else { return "Завантажується" } }()
                    announce("\(word), \(b * 25)%")
                }
                lastBucket = b
            }
        default: break
        }
        if case .downloading = new {} else if case .updating = new {} else { lastBucket = 0 }
    }
}

// MARK: - Допоміжні типи (префікс C_)

/// Статус + смуга прогресу = один фокус-елемент.
struct C_ProgressStatus: View {
    let text: String
    let extra: String?
    let value: Double
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(text).font(.body).foregroundStyle(DD.label2)
                .fixedSize(horizontal: false, vertical: true)
            DDProgress(value: value)
            if let extra {
                Text(extra).font(.body).foregroundStyle(DD.label2)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(extra.map { "\(text). \($0)" } ?? text)
    }
}

/// Інформаційний банер (блакитна рамка): повідомлення одним елементом + необов'язкова кнопка.
struct C_InfoBanner: View {
    let title: String
    let message: String
    var buttonTitle: String? = nil
    var action: (() -> Void)? = nil
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top, spacing: 10) {
                DDIcon(name: "info.circle.fill", color: DD.blue, size: 20)
                VStack(alignment: .leading, spacing: 4) {
                    Text(title).font(.headline).foregroundStyle(DD.label)
                    Text(message).font(.body).foregroundStyle(DD.label)
                        .fixedSize(horizontal: false, vertical: true)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\(title). \(message)")
            if let buttonTitle, let action {
                DDButton(buttonTitle, style: .secondary, action: action)
                    .overlay(RoundedRectangle(cornerRadius: 12).stroke(DD.blue, lineWidth: 1))
            }
        }
        .padding(DD.pad)
        .background(Color.black, in: RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(DD.blue, lineWidth: 2))
    }
}

/// Факти з шапки сторінки фільму на сайті — один елемент VoiceOver з окремим голосовим текстом.
struct C_Facts: View {
    let film: Film
    let versionIndex: Int

    private var syncVersion: String? {
        film.versions.count > 1 ? film.versions[min(versionIndex, film.versions.count - 1)] : nil
    }
    private var countryLabel: String { film.country.contains(",") ? "Країни" : "Країна" }
    private var tags: String { film.site?.tags.joined(separator: ", ") ?? "" }
    private var rows: [(String, String)] {
        var r = [("Рік релізу", String(film.year)), (countryLabel, film.country),
                 ("Мова діалогів", film.language), ("Тривалість", Fmt.short(film.minutes)),
                 ("Мовна версія", film.version)]
        if let v = syncVersion { r.append(("Версія для синхронізації", v)) }
        if !tags.isEmpty { r.append(("Теми", tags)) }
        return r
    }
    private var voice: String {
        rows.map { $0.0 == "Тривалість" ? "Тривалість: \(Fmt.voice(film.minutes))" : "\($0.0): \($0.1)" }
            .joined(separator: ". ")
    }
    var body: some View { C_InfoList(rows: rows, voice: voice) }
}

/// Список «Назва поля: значення» — один елемент VoiceOver.
struct C_InfoList: View {
    let rows: [(String, String)]
    var voice: String? = nil
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(Array(rows.enumerated()), id: \.offset) { i, row in
                if i > 0 { Rectangle().fill(DD.separator.opacity(0.5)).frame(height: 1).padding(.horizontal, DD.pad) }
                VStack(alignment: .leading, spacing: 2) {
                    Text(row.0).font(.footnote).foregroundStyle(DD.label2)
                    Text(row.1).font(.body).foregroundStyle(DD.label)
                }
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, DD.pad).padding(.vertical, 10)
            }
        }
        .background(DD.bg2, in: RoundedRectangle(cornerRadius: 14))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(voice ?? rows.map { "\($0.0): \($0.1)" }.joined(separator: ". "))
    }
}

/// Заголовок розділу профілю — щоб ротор «Заголовки» стрибав між розділами.
struct C_Section: View {
    let title: String
    init(_ title: String) { self.title = title }
    var body: some View { DDHeading(title, size: .title3.bold()).padding(.top, 14) }
}
