import SwiftUI

/// US-08 · Завантажені (раніше «Мої фільми»): фільми й добірки / порожньо / підтвердження видалення.
/// Поділ як у каталозі «Фільми»: перемикач «Фільми» / «Добірки» (під час пошуку — розділи «Добірки» і «Фільми»).
/// У кожному списку спершу те, що вмикали нещодавно (US-12, найсвіжіше першим), далі — за абеткою.
/// Пошук — коли звукоописів 5 і більше; знаходить і фільми всередині добірок.
struct MyFilmsView: View {
    @EnvironmentObject var store: AppStore
    @AccessibilityFocusState private var headFocus: Bool
    @AccessibilityFocusState private var rowFocus: String?

    private enum Pending { case film(String), collection(String) }
    @State private var pending: Pending?
    @State private var showDelete = false
    @State private var query = ""
    @State private var announceTask: Task<Void, Never>?

    private enum Section: String, CaseIterable, Identifiable {
        case films = "Фільми", collections = "Добірки"
        var id: String { rawValue }
    }
    @State private var section: Section = .films

    private enum Item: Identifiable {
        case film(Film), collection(FilmCollection)
        var id: String { switch self { case .film(let f): "f:" + f.id; case .collection(let c): "c:" + c.id } }
        var title: String { switch self { case .film(let f): f.title; case .collection(let c): c.title } }
    }

    private static let uk = Locale(identifier: "uk_UA")
    private func sorted(_ items: [Item]) -> [Item] {
        items.sorted { $0.title.compare($1.title, locale: Self.uk) == .orderedAscending }
    }
    /// Нещодавно увімкнені — нагорі, решта за абеткою.
    private func ranked(_ all: [Item]) -> [Item] {
        let all = sorted(all)
        let rank = Dictionary(store.recent.items.enumerated().map { ($1, $0) }, uniquingKeysWith: { a, _ in a })
        return all.filter { rank[$0.id] != nil }.sorted { rank[$0.id]! < rank[$1.id]! } + all.filter { rank[$0.id] == nil }
    }
    private var filmItems: [Item] { ranked(store.downloadedFilms.map(Item.film)) }
    private var collectionItems: [Item] { ranked(store.downloadedCollections.map(Item.collection)) }
    /// Найсвіжіше з обох списків (фокус після сеансу): добірка, якщо фільм з неї; інакше фільм.
    private var topItem: Item? {
        let cols = collectionItems, films = filmItems
        let rank = Dictionary(store.recent.items.enumerated().map { ($1, $0) }, uniquingKeysWith: { a, _ in a })
        let all = (cols + films).filter { rank[$0.id] != nil }.sorted { rank[$0.id]! < rank[$1.id]! }
        return all.first ?? films.first ?? cols.first
    }
    private var searching: Bool { !B_Search.normalize(query).trimmingCharacters(in: .whitespaces).isEmpty }
    /// Пошук: будь-який завантажений фільм (і з добірки) + добірки за назвою або за фільмом усередині
    /// (знайшли «Бій» — поруч і його добірка, щоб не вмикати фільм окремо від добірки).
    private var found: [Item] {
        let m = B_Search.matcher(query: query, titles: store.downloadedFilms.map(\.title) + store.downloadedCollections.map(\.title))
        let films = store.downloadedFilms.filter { m($0.title) }
        let cols = store.downloadedCollections.filter { c in m(c.title) || store.filmsOf(c).contains { m($0.title) } }
        return sorted(films.map(Item.film) + cols.map(Item.collection))
    }
    private var resultText: String {
        let f = found.filter { if case .film = $0 { true } else { false } }.count, c = found.count - f
        if f + c == 0 { return "Нічого не знайдено. Перевірте назву" }
        var parts: [String] = []
        if f > 0 { parts.append(Fmt.films(f)) }
        if c > 0 { parts.append("\(c) \(Fmt.plural(c, "добірка", "добірки", "добірок"))") }
        return "Знайдено: " + parts.joined(separator: " і ")
    }
    private var showsSearch: Bool { store.downloadedFilms.count >= 5 || !query.isEmpty }

    var body: some View {
        let films = store.downloadedFilms
        let cols = store.downloadedCollections
        let empty = films.isEmpty && cols.isEmpty

        Group {
            if empty {
                A_BottomPinned {
                    heading
                    DDHeading("Тут будуть завантажені фільми", size: .title2.bold())
                    DDText("Завантажте звукоопис заздалегідь, де є інтернет, і він з'явиться тут. Він лишається на телефоні, поки ви його не видалите.", secondary: true)
                } bottom: {
                    DDButton("Перейти до фільмів") { store.tab = .catalog }
                }
                .announceOnAppear("Тут будуть завантажені фільми. Перейти до фільмів")
            } else {
                DDScreen {
                    heading
                    if showsSearch {
                        DDSearchField(prompt: "Пошук серед завантажених", text: $query)
                    }
                    if searching {
                        DDStatus(resultText)
                        let cs = found.filter { if case .collection = $0 { true } else { false } }
                        let fs = found.filter { if case .film = $0 { true } else { false } }
                        if !cs.isEmpty { B_SectionHeader("Добірки"); list(cs) }
                        if !fs.isEmpty { B_SectionHeader("Фільми"); list(fs) }
                    } else {
                        Picker("Розділ завантажених", selection: $section) {
                            ForEach(Section.allCases) { Text($0.rawValue).tag($0) }
                        }
                        .pickerStyle(.segmented)
                        .frame(minHeight: 44)
                        let rows = section == .films ? filmItems : collectionItems
                        if rows.isEmpty {
                            DDText(section == .films ? "Завантажених фільмів поки немає" : "Завантажених добірок поки немає", secondary: true)
                        } else { list(rows) }
                    }
                    if !empty {
                        Text(A_Mem.text(store))
                            .font(.footnote).foregroundStyle(DD.label2)
                            .fixedSize(horizontal: false, vertical: true)
                            .padding(.top, 4)
                    }
                }
            }
        }
        .navigationTitle("Завантажені")
        // Після «Сеанс завершено» / виходу з залу — фокус на першому рядку: там щойно увімкнений фільм.
        .onAppear { focusTopIfAsked() }
        .onChange(of: store.focusDownloadsTop) { _, _ in focusTopIfAsked() }
        .onChange(of: query) { _, _ in scheduleAnnouncement() }
        .onDisappear { announceTask?.cancel() }
        .ddHideNavBar()
        .ddConfirm($showDelete, title: deleteTitle, message: deleteMessage, destructive: deleteTitle == "Видалити звукоопис?" ? "Видалити звукоопис" : "Видалити звукоописи добірки") { performDelete() }
    }

    private func list(_ rows: [Item]) -> some View {
        A_Group {
            ForEach(Array(rows.enumerated()), id: \.element.id) { i, item in
                if i > 0 { A_Separator() }
                Group {
                    switch item {
                    case .film(let f): filmRow(f, index: i + 1, total: rows.count)
                    case .collection(let c): collectionRow(c, index: i + 1, total: rows.count)
                    }
                }
                .accessibilityFocused($rowFocus, equals: item.id)
            }
        }
    }

    private var heading: some View {
        DDHeading("Завантажені").accessibilityFocused($headFocus)
    }

    /// Як у каталозі: результат оголошується після паузи ≈1 с без нових літер.
    private func scheduleAnnouncement() {
        announceTask?.cancel()
        guard searching else { return }
        announceTask = Task { @MainActor in
            try? await Task.sleep(nanoseconds: 1_000_000_000)
            guard !Task.isCancelled, searching else { return }
            announce(resultText)
        }
    }

    private func focusTopIfAsked() {
        guard store.focusDownloadsTop != nil, store.hall == nil, let first = topItem else { return }
        store.focusDownloadsTop = nil
        if case .collection = first { section = .collections } else { section = .films }
        rowFocus = nil
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { rowFocus = first.id }
    }

    private func focusHeading() {
        headFocus = false
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { headFocus = true }
    }

    // MARK: Рядки

    private func filmRow(_ f: Film, index: Int, total: Int) -> some View {
        let st = store.state(f.id)
        var actions: [RowAction] = []
        if st.isReady {
            actions.append(RowAction("Увімкнути звукоопис") { store.requestSync(.film(f.id)) })
            actions.append(RowAction("Видалити звукоопис") { pending = .film(f.id); showDelete = true })
        } else if !st.isActive && st != .unavailable {
            actions.append(RowAction("Завантажити звукоопис") { store.download(f.id) })
        }
        let status: String = {
            switch st {
            case .downloading(let p): return "завантажується, \(Fmt.percent(p))"
            case .downloaded: return "завантажено"
            default: return store.statusVoice(f.id)
            }
        }()
        let inCol = store.collectionsWith(f.id).first
        return DDRow(
            title: f.title,
            subtitle: "\(f.kind) · \(Fmt.short(f.minutes))",
            voice: store.filmVoiceLabel(f.id, index: index, of: total) + (inCol.map { ", також у добірці \($0.title)" } ?? ""),
            poster: f.poster,
            actions: actions,
            onTap: { store.push(.film(f.id)) },
            status: status,
            statusTint: st.statusTint,
            statusSuffix: inCol.map { " · також у добірці «\($0.title)»" } ?? ""
        )
    }

    private func collectionRow(_ c: FilmCollection, index: Int, total: Int) -> some View {
        let n = store.readyCount(c)
        var actions: [RowAction] = []
        if n > 0 { actions.append(RowAction("Увімкнути звукоопис") { store.requestSync(store.collectionStartTarget(c.id)) }) }
        if n < c.filmIDs.count { actions.append(RowAction("Завантажити всі фільми добірки") { store.downloadAll(c) }) }
        if n > 0 { actions.append(RowAction("Видалити звукоописи добірки") { pending = .collection(c.id); showDelete = true }) }
        return DDRow(
            title: c.title,
            subtitle: "Добірка · \(Fmt.films(c.filmIDs.count)) · \(c.durationText)",
            voice: store.collectionVoiceLabel(c, index: index, of: total),
            collage: store.filmsOf(c).compactMap(\.poster),
            actions: actions,
            onTap: { store.push(.collection(c.id)) },
            status: store.collectionStatusVoice(c),
            statusTint: collectionTint(c)
        )
    }

    // MARK: Колір статусу — див. DownloadState.statusTint (Components.swift)

    private func collectionTint(_ c: FilmCollection) -> Color {
        if c.filmIDs.contains(where: { store.state($0).isActive }) { return DD.blue }
        return store.readyCount(c) == c.filmIDs.count ? DD.green : DD.label2
    }

    // MARK: Видалення (S3)

    private var deleteTitle: String {
        if case .collection = pending { return "Видалити звукоописи добірки?" }
        return "Видалити звукоопис?"
    }
    private var deleteMessage: String {
        var mb = 0
        switch pending {
        case .film(let id): mb = store.film(id).mb
        case .collection(let cid): mb = store.filmsOf(store.collection(cid)).filter { store.state($0.id).isReady }.reduce(0) { $0 + $1.mb }
        case nil: break
        }
        return "Звільнить \(mb) МБ. Завантажити можна знову"
    }
    private func performDelete() {
        switch pending {
        case .film(let id): store.delete(id)
        case .collection(let cid): store.deleteCollection(store.collection(cid))
        case nil: break
        }
        pending = nil
        focusHeading()
    }
}
