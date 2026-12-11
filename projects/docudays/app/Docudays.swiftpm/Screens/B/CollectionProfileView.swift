import SwiftUI

/// US-06 · Профіль добірки. Стан виводиться зі станів фільмів добірки в `store`.
struct CollectionProfileView: View {
    @EnvironmentObject var store: AppStore
    let collectionID: String

    private enum Phase: Equatable { case none, downloading, full, failed, noSpace, updated }

    private var c: FilmCollection { store.collection(collectionID) }
    private var films: [Film] { store.filmsOf(c) }
    private var total: Int { c.filmIDs.count }
    private var ready: Int { store.readyCount(c) }   // лише для визначення стану (повністю / оновлення), не для показу

    private var phase: Phase {
        let sts = c.filmIDs.map { store.state($0) }
        if sts.contains(where: { if case .noSpace = $0 { true } else { false } }) { return .noSpace }
        if sts.contains(where: { if case .failed = $0 { true } else { false } }) { return .failed }
        if sts.contains(where: { $0.isActive }) { return .downloading }
        if store.collectionUpdated.contains(collectionID) && ready < total { return .updated }
        if ready == total { return .full }
        return .none
    }

    private var newFilmID: String? {
        c.filmIDs.contains(Mock.newCollectionFilm) ? Mock.newCollectionFilm : c.filmIDs.last { !store.state($0).isReady }
    }
    private var overallProgress: Double {
        guard total > 0 else { return 0 }
        let sum = c.filmIDs.reduce(0.0) { acc, id in
            let st = store.state(id)
            return acc + (st.isReady ? 1 : (st.progress ?? 0))
        }
        return sum / Double(total)
    }

    // Підсумок: «5 фільмів, 1 год 10 хв. Завантажено». Частково завантажених добірок не буває.
    private var base: String { "\(Fmt.films(total)), \(c.durationText)" }
    private var baseVoice: String { "\(Fmt.films(total)), \(c.durationVoice)" }

    var body: some View {
        DDScreen {
            DDHeading(c.title)
            header
            B_SectionHeader("Фільми в порядку показу")
            VStack(spacing: 0) {
                ForEach(Array(films.enumerated()), id: \.element.id) { i, f in
                    B_CollectionFilmRow(film: f, position: i + 1, total: total, collectionID: collectionID)
                    B_Divider(show: i < films.count - 1)
                }
            }
        }
        .navigationTitle("")   // у навбарі лише «Назад»; заголовок екрана — у контенті
        .ddInlineTitle()
        .onAppear {
            if phase == .updated { announce("Добірку оновлено: додано 1 фільм") }
            else if phase == .failed { announce("Не вдалося завантажити. Перевірте інтернет і спробуйте ще раз") }
            else if phase == .noSpace { announce("Немає місця. Видаліть переглянуті фільми") }
        }
        .onChange(of: phase) { old, new in phaseChanged(old, new) }
    }

    // MARK: Шапка за станом

    @ViewBuilder private var header: some View {
        switch phase {
        case .none:
            summary("Не завантажено", voice: "Не завантажено")
            DDButton("Завантажити всі \(total) \(Fmt.plural(total, "фільм", "фільми", "фільмів")), \(c.mb) МБ") {
                store.downloadAll(c)
            }
        case .downloading:
            summary("Завантажується", voice: "Завантажується")
            // Добірку вмикають, лише коли завантажено всю: поки докачується — кнопки «Увімкнути звукоопис» немає.
            DDButton("Скасувати завантаження, \(Fmt.percent(overallProgress))", style: .secondary) {
                for id in c.filmIDs { if case .downloading = store.state(id) { store.cancelDownload(id) } }
            }
        case .full:
            summary("Завантажено", voice: "Завантажено")
            prepareButton
        case .failed:
            B_Banner(kind: .problem, title: "Не вдалося завантажити", message: "Перевірте інтернет і спробуйте ще раз",
                     summary: "\(base). Не завантажено", summaryVoice: baseVoice,
                     buttonTitle: "Спробувати ще раз") {
                for id in c.filmIDs { if case .failed = store.state(id) { store.retry(id) } }
            }
        case .noSpace:
            B_Banner(kind: .problem, title: "Немає місця", message: "Видаліть переглянуті фільми",
                     summary: "\(base). Не завантажено", summaryVoice: baseVoice,
                     buttonTitle: "Відкрити завантажені") {
                store.tab = .myFilms
            }
        case .updated:
            let id = newFilmID
            let mb = id.map { store.film($0).mb } ?? 0
            B_Banner(kind: .info, title: "Добірку оновлено", message: "Додано 1 фільм",
                     summary: "\(base). Завантажено, є оновлення", summaryVoice: "\(baseVoice). Завантажено, є оновлення",
                     voiceMessage: "Добірку оновлено: додано 1 фільм",
                     buttonTitle: "Завантажити новий фільм, \(mb) МБ") {
                guard let id else { return }
                store.collectionUpdated.remove(collectionID)
                store.download(id)
            }
        }
    }

    private func summary(_ status: String, voice: String) -> some View {
        DDStatus("\(base). \(status)", voice: "\(baseVoice). \(voice)")
    }

    private var prepareButton: some View {
        DDButton("Увімкнути звукоопис") { store.requestSync(store.collectionStartTarget(collectionID)) }
    }

    // MARK: Оголошення при зміні стану

    private func phaseChanged(_ old: Phase, _ new: Phase) {
        switch new {
        case .failed: announce("Не вдалося завантажити. Перевірте інтернет і спробуйте ще раз")   // сигнал грає ядро
        case .noSpace: announce("Немає місця. Видаліть переглянуті фільми")      // сигнал грає ядро
        case .updated: announce("Добірку оновлено: додано 1 фільм")                              // без сигналу
        default: break  // збій через зникнення інтернету і завершення добірки — оголошує ядро
        }
    }
}

// MARK: - Рядок фільму добірки (S1: «[№]. [Назва], [12 хвилин], [статус]. N з M»)

private struct B_CollectionFilmRow: View {
    @EnvironmentObject var store: AppStore
    let film: Film
    let position: Int
    let total: Int
    let collectionID: String

    var body: some View {
        let st = store.state(film.id)
        let status = store.statusVoice(film.id)
        DDRow(
            title: "\(position). \(film.title)",
            subtitle: "\(Fmt.short(film.minutes)) · \(status)",
            voice: "\(position). \(film.title), \(Fmt.voice(film.minutes)), \(status). \(position) з \(total)",
            poster: film.poster,
            // Окремий фільм із добірки не завантажуємо: лише вся добірка (самостійно — з «Усі фільми»).
            actions: st.isReady
                ? [RowAction("Видалити звукоопис") { store.hallAlert = .deleteFilm(film.id) }]
                : (st.isActive ? [] : [RowAction("Завантажити всю добірку") { store.downloadAll(store.collection(collectionID)) }]),
            onTap: { store.push(.collectionFilm(film.id, collectionID)) }
        )
    }
}

// MARK: - Банер у шапці добірки (S4): повідомлення + підсумок = один елемент, кнопка — 3-й фокус

private struct B_Banner: View {
    enum Kind { case info, problem }
    let kind: Kind
    let title: String
    let message: String
    let summary: String
    let summaryVoice: String
    var voiceMessage: String? = nil
    let buttonTitle: String
    let action: () -> Void

    private var tint: Color { kind == .problem ? DD.orange : DD.blue }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top, spacing: 10) {
                DDIcon(name: kind == .problem ? "exclamationmark.triangle.fill" : "info.circle.fill", color: tint, size: 20)
                VStack(alignment: .leading, spacing: 4) {
                    Text(title).font(.headline).foregroundStyle(DD.label)
                    Text(message).font(.body).foregroundStyle(DD.label).fixedSize(horizontal: false, vertical: true)
                    Text(summary).font(.body).foregroundStyle(DD.label2).fixedSize(horizontal: false, vertical: true)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\(voiceMessage ?? "\(title). \(message)"). \(summaryVoice)")

            DDButton(buttonTitle, style: .secondary, action: action)
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(DD.blue, lineWidth: 1))
        }
        .padding(DD.pad)
        .background(Color.black, in: RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(tint, lineWidth: 2))
    }
}
