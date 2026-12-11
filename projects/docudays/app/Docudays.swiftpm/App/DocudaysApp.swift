import SwiftUI

@main
struct DocudaysApp: App {
    @StateObject private var store = AppStore()
    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(store)
                .preferredColorScheme(.dark)
                .tint(DD.blue)
        }
    }
}

struct RootView: View {
    @EnvironmentObject var store: AppStore

    #if os(iOS)
    init() {
        // Підписи вкладок не менші за 11 pt (системні — 10 pt).
        let item = UITabBarItemAppearance()
        let font = UIFont.systemFont(ofSize: 11, weight: .medium)
        for s in [item.normal, item.selected] { s.titleTextAttributes = [.font: font] }
        let a = UITabBarAppearance()
        a.configureWithDefaultBackground()
        a.stackedLayoutAppearance = item
        a.inlineLayoutAppearance = item
        a.compactInlineLayoutAppearance = item
        UITabBar.appearance().standardAppearance = a
        UITabBar.appearance().scrollEdgeAppearance = a
    }
    #endif

    var body: some View {
        Group {
            if !store.onboarded {
                NavigationStack { WelcomeView() }
            } else {
                TabView(selection: $store.tab) {
                    NavigationStack(path: $store.catalogPath) {
                        CatalogView().withRoutes()
                    }
                    .tabItem { Label("Фільми", systemImage: "film") }
                    .tag(Tab.catalog)

                    NavigationStack(path: $store.myFilmsPath) {
                        MyFilmsView().withRoutes()
                    }
                    .tabItem { Label("Завантажені", systemImage: "arrow.down.circle") }
                    .tag(Tab.myFilms)

                    NavigationStack(path: $store.settingsPath) {
                        SettingsView().withRoutes()
                    }
                    .tabItem { Label("Налаштування", systemImage: "gearshape") }
                    .tag(Tab.settings)
                }
                // Загальний індикатор завантажень над таб-баром (на «Завантажених» не потрібен: там прогрес у рядках).
                .ddDownloadsIndicator(visible: store.downloadSummary != nil && store.tab != .myFilms)
            }
        }
        .ddFullScreen(item: $store.hall) { _ in
            HallView().environmentObject(store)
                .overlay(alignment: .topTrailing) { TestButton() }
                .sheet(isPresented: $store.showTestPanel) { TestPanel().environmentObject(store) }
        }
        .overlay(alignment: .topTrailing) { TestButton() }
        .sheet(isPresented: $store.showTestPanel) { TestPanel().environmentObject(store) }
        .alert(item: $store.hallAlert) { a in hallAlert(a) }
        .alert(partialTitle, isPresented: Binding(get: { store.partialPrompt != nil }, set: { if !$0 { store.partialPrompt = nil } }),
               presenting: store.partialPrompt) { t in
            Button("Завантажити решту") { store.download(t) }
            Button("Скасувати", role: .cancel) {}
        } message: { t in
            Text("Звукоопис вмикається, коли завантажено всю добірку. Завантажити решту: \(store.targetMB(t)) МБ")
        }
        // Закрили жестом «назад» — картка не вважається пройденою: з'явиться знову перед першим «Увімкнути звукоопис».
        .sheet(item: $store.prep) { r in
            NavigationStack { HallPrepView(startsHall: r.target != nil) }.environmentObject(store)
                .interactiveDismissDisabled(r.target != nil)   // інакше жест «назад» мовчки губить запуск
        }
    }
}

extension RootView {
    private func partialCollection(_ t: HallTarget?) -> FilmCollection? {
        if case .collection(let cid, _)? = t { return store.collection(cid) }
        return nil
    }
    var partialTitle: String {
        guard let c = partialCollection(store.partialPrompt) else { return "" }
        return "Завантажено \(store.readyCount(c)) з \(c.filmIDs.count) фільмів добірки"
    }

    func hallAlert(_ a: HallAlert) -> Alert {
        switch a {
        case .notDownloaded(let t):
            return Alert(title: Text("Спершу завантажте звукоопис"),
                         message: Text("Розмір: \(store.targetMB(t)) МБ"),
                         primaryButton: .default(Text("Завантажити")) { store.download(t) },
                         secondaryButton: .cancel(Text("Скасувати")))
        case .headphones(let t):
            return Alert(title: Text("Підключіть навушники"),
                         message: Text("Голос звучить лише в навушнику, щоб не заважати іншим"),
                         primaryButton: .default(Text("Підключено")) { store.requestSync(t) },
                         secondaryButton: .cancel(Text("Скасувати")))
        case .micDenied:
            return Alert(title: Text("Мікрофон вимкнено"),
                         message: Text("Увімкніть його в Налаштуваннях, щоб телефон почув фільм"),
                         primaryButton: .default(Text("Відкрити Налаштування")) { MicAccess.openSettings() },
                         secondaryButton: .cancel(Text("Скасувати")))
        case .deleteFilm(let id):
            let f = store.film(id)
            return Alert(title: Text("Видалити звукоопис «\(f.title)»?"),
                         message: Text("Звільнить \(f.mb) МБ. Завантажити можна знову, коли буде інтернет"),
                         primaryButton: .destructive(Text("Видалити звукоопис")) { store.delete(id) },
                         secondaryButton: .cancel(Text("Скасувати")))
        case .deleteCollection(let cid):
            let c = store.collection(cid)
            let mb = store.filmsOf(c).filter { store.state($0.id).isReady }.reduce(0) { $0 + $1.mb }
            return Alert(title: Text("Видалити звукоописи добірки «\(c.title)»?"),
                         message: Text("Звільнить \(mb) МБ. Завантажити можна знову, коли буде інтернет"),
                         primaryButton: .destructive(Text("Видалити звукоописи добірки")) { store.deleteCollection(c) },
                         secondaryButton: .cancel(Text("Скасувати")))
        }
    }
}

/// Екрани в залі. Фаза визначає екран; фокус VoiceOver ставиться на заголовок при зміні.
struct HallView: View {
    @EnvironmentObject var store: AppStore
    var body: some View {
        Group {
            switch store.hall?.phase {
            case .sync: SyncView()
            case .playing: PlaybackView()
            case .finished: FinishedView()
            case nil: Color.black
            }
        }
        .onChange(of: store.hall?.phase) { _, _ in A11y.screenChanged() }
    }
}

extension View {
    /// Маршрути NavigationStack для будь-якого табу.
    func withRoutes() -> some View {
        navigationDestination(for: Route.self) { r in
            Group {
                switch r {
                case .film(let id): FilmProfileView(filmID: id)
                case .collectionFilm(let id, let cid): FilmProfileView(filmID: id, collectionID: cid)
                case .collection(let id): CollectionProfileView(collectionID: id)
                case .howItWorks: HowItWorksView()
                case .language: LanguageView()
                }
            }
            .onAppear { A11y.screenChanged() }
        }
    }
}
