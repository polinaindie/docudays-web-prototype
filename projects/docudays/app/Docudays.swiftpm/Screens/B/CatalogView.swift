import SwiftUI

/// US-02 · Каталог (таб «Фільми»): завантаження, немає інтернету, за замовчуванням / прокручено.
struct CatalogView: View {
    @EnvironmentObject var store: AppStore

    private enum Phase { case idle, loading, offline, loaded }
    @State private var phase: Phase = .idle
    @State private var generation = 0
    @State private var section: B_CatalogSection = .films

    var body: some View {
        DDScreen {
            // Заголовок як на інших табах («Завантажені», «Налаштування»): у контенті, той самий розмір і відступ.
            DDHeading("Фільми")
            switch phase {
            case .idle:
                EmptyView()
            case .loading:
                B_Loading()
            case .offline:
                DDBanner(
                    title: "Немає інтернету",
                    message: "Завантажені фільми доступні на вкладці «Завантажені»",
                    buttonTitle: "Відкрити завантажені"
                ) { store.tab = .myFilms }
            case .loaded:
                B_CatalogList(section: $section)
            }
        }
        .navigationTitle("Фільми")
        .ddHideNavBar()
        .onAppear { if phase == .idle { load() } }
        // Список не перезавантажується на кожен вхід у таб — лише якщо ще не завантажений.
        .onChange(of: store.tab) { _, t in if t == .catalog && phase != .loaded { load() } }
        .onChange(of: store.online) { _, on in
            if on && phase == .offline { load(announceReturn: true) }
        }
    }

    /// Завантаження списку: стан-текст, затримка з Тест-панелі, оголошення з анотації.
    private func load(announceReturn: Bool = false) {
        generation += 1
        let gen = generation
        guard store.online else {
            phase = .offline
            let msg = "Немає інтернету. Завантажені фільми доступні на вкладці «Завантажені»"
            announce(msg)
            Signal.problem.play()
            return
        }
        phase = .loading
        announce(announceReturn ? "Інтернет є. Завантажую список фільмів" : "Завантажую список фільмів")
        let secs = store.catalogLoadSeconds
        Task { @MainActor in
            try? await Task.sleep(nanoseconds: UInt64(max(secs, 0) * 1e9))
            guard gen == generation else { return }
            if !store.online { phase = .offline; announce("Немає інтернету. Завантажені фільми доступні на вкладці «Завантажені»"); Signal.problem.play(); return }
            phase = .loaded
            announce("Список фільмів завантажено")
        }
    }
}

/// Стан «Завантаження списку»: нативний spinner + текст (без власної анімації, без таймаутів).
private struct B_Loading: View {
    var body: some View {
        HStack(spacing: 12) {
            ProgressView().tint(DD.label2)
            Text("Завантажую список фільмів")
                .font(.body).foregroundStyle(DD.label)
                .fixedSize(horizontal: false, vertical: true)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Завантажую список фільмів")
    }
}

enum B_CatalogSection: String, CaseIterable, Identifiable {
    case films = "Усі фільми"
    case collections = "Добірки"
    var id: String { rawValue }
}

/// Список каталогу: поле пошуку прямо тут (без окремого екрана) → таби «Усі фільми» / «Добірки».
/// Поки є запит — таби ховаються, показуються збіги і серед добірок, і серед фільмів.
/// VoiceOver: результат оголошується після паузи ≈1 с без нових літер.
private struct B_CatalogList: View {
    @EnvironmentObject var store: AppStore
    @Binding var section: B_CatalogSection
    @State private var query = ""
    @State private var announceTask: Task<Void, Never>?

    private var searching: Bool { !B_Search.normalize(query).trimmingCharacters(in: .whitespaces).isEmpty }
    private var match: (String) -> Bool { B_Search.matcher(query: query, titles: store.films.map(\.title) + store.collections.map(\.title)) }
    private var foundFilms: [Film] { let m = match; return store.films.filter { m($0.title) } }
    private var foundCollections: [FilmCollection] {
        let m = match
        return store.collections.filter { c in m(c.title) || store.filmsOf(c).contains { m($0.title) } }
    }
    private var resultText: String {
        let f = foundFilms.count, c = foundCollections.count
        if f + c == 0 { return "Нічого не знайдено. Перевірте назву або перегляньте всі фільми" }
        var parts: [String] = []
        if f > 0 { parts.append(Fmt.films(f)) }
        if c > 0 { parts.append("\(c) \(Fmt.plural(c, "добірка", "добірки", "добірок"))") }
        return "Знайдено: " + parts.joined(separator: " і ")
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            searchField

            if searching {
                DDStatus(resultText)
                if foundFilms.isEmpty && foundCollections.isEmpty {
                    DDButton("Показати всі фільми", style: .secondary) { query = "" }
                }
                if !foundCollections.isEmpty {
                    B_SectionHeader("Добірки")
                    rows(collections: foundCollections)
                }
                if !foundFilms.isEmpty {
                    B_SectionHeader("Фільми")
                    rows(films: foundFilms, total: foundFilms.count, catalogIndex: false)
                }
            } else {
                Picker("Розділ каталогу", selection: $section) {
                    ForEach(B_CatalogSection.allCases) { Text($0.rawValue).tag($0) }
                }
                .pickerStyle(.segmented)
                .frame(minHeight: 44)

                switch section {
                case .films: rows(films: store.films, total: Mock.total, catalogIndex: true)
                case .collections: rows(collections: store.collections)
                }
            }
        }
        .onChange(of: query) { _, _ in scheduleAnnouncement() }
        .onDisappear { announceTask?.cancel() }
    }

    private var searchField: some View {
        DDSearchField(prompt: "Пошук фільму або добірки", text: $query)
            .accessibilitySortPriority(2)
    }

    // Списки — у картках, як на «Завантажених» і в «Налаштуваннях».
    private func rows(films: [Film], total: Int, catalogIndex: Bool) -> some View {
        A_Group {
            ForEach(Array(films.enumerated()), id: \.element.id) { i, f in
                if i > 0 { A_Separator() }
                FilmRow(filmID: f.id, index: catalogIndex ? store.catalogIndex(f.id) : i + 1, total: total, showCollection: !catalogIndex)
            }
        }
    }

    private func rows(collections: [FilmCollection]) -> some View {
        A_Group {
            ForEach(Array(collections.enumerated()), id: \.element.id) { i, c in
                if i > 0 { A_Separator() }
                CollectionRow(collectionID: c.id, index: i + 1, total: collections.count)
            }
        }
    }

    private func scheduleAnnouncement() {
        announceTask?.cancel()
        guard searching else { return }
        announceTask = Task { @MainActor in
            try? await Task.sleep(nanoseconds: 1_000_000_000)
            guard !Task.isCancelled, searching else { return }
            announce(resultText)
        }
    }
}

struct B_SectionHeader: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text)
            .font(.title3.bold())
            .foregroundStyle(DD.label)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityAddTraits(.isHeader)
    }
}

struct B_Divider: View {
    let show: Bool
    var body: some View {
        if show { Divider().overlay(DD.separator).accessibilityHidden(true) }
    }
}
