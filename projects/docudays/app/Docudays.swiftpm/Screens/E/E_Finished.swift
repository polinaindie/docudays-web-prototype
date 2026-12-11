import SwiftUI

private enum E_FinFocus: Hashable { case status, delete }

// MARK: - US-14 · Перегляд завершено

struct FinishedView: View {
    @EnvironmentObject var store: AppStore
    @Environment(\.openURL) private var openURL
    @State private var confirmDelete = false
    @State private var deleted = false
    @State private var freedMB = 0
    @AccessibilityFocusState private var focus: E_FinFocus?

    /// Зовнішня анонімна форма відгуку про застосунок (адреса-заглушка для прототипу).
    private let feedbackURL = URL(string: "https://docudays.ua")!

    var body: some View {
        if let h = store.hall { screen(h) } else { Color.black }
    }

    private func readyFilms(_ h: HallSession) -> [Film] {
        switch h.target {
        case .film(let id): return store.state(id).isReady ? [store.film(id)] : []
        case .collection(let cid, _): return store.filmsOf(store.collection(cid)).filter { store.state($0.id).isReady }
        }
    }

    @ViewBuilder
    private func screen(_ h: HallSession) -> some View {
        let title = store.targetTitle(h.target)
        let mb = readyFilms(h).reduce(0) { $0 + $1.mb }
        // Сеанс завершили посеред фільму (укриття, перерва): повернутися — одним дотиком; видаляти звукоопис не пропонуємо.
        let early = h.endedEarly
        let canDelete = !deleted && mb > 0 && !early

        DDHallScreen {
            VStack(alignment: .leading, spacing: 12) {
                DDHeading(early ? "Сеанс завершено" : "Перегляд завершено")
                DDStatus(early ? "\(title). Щоб повернутися, увімкніть звукоопис знову й запустіть синхронізацію"
                              : deleted ? "Звукоопис видалено. Звільнено \(freedMB) МБ" : "\(title). Звукоопис залишився на телефоні")
                    .accessibilityFocused($focus, equals: .status)
            }

            E_BottomActions {
                if early {
                    DDButton("До завантажених фільмів") {
                        store.closeHall()
                        store.showDownloads()
                    }
                    DDButton("Увімкнути звукоопис знову", style: .secondary) {
                        let t: HallTarget = { if case .collection(let cid, _) = h.target { return store.collectionStartTarget(cid) }; return h.target }()
                        store.closeHall()
                        store.requestSync(t)   // як на початку: знову Синхронізація
                    }
                } else {
                    DDButton("До завантажених фільмів") {
                        store.closeHall()
                        store.showDownloads()
                    }
                }
                if canDelete {
                    DDButton("Видалити звукоопис, звільнить \(mb) МБ", style: .destructive) { confirmDelete = true }
                        .accessibilityFocused($focus, equals: .delete)
                }
                if !early {
                    DDButton("Залишити відгук (анонімно)", style: .secondary, outline: true) { openURL(feedbackURL) }
                        .accessibilityLabel("Відгук про застосунок: анонімна форма в браузері")
                }
            }
        }
        .onAppear { announce(store.hall?.endedEarly == true ? "Сеанс завершено. Щоб повернутися, увімкніть звукоопис знову" : "Перегляд завершено") }
        .ddConfirm($confirmDelete, title: "Видалити звукоопис?",
                   message: "Звільнить \(mb) МБ. Завантажити можна знову",
                   destructive: "Видалити звукоопис") {
            freedMB = mb
            deleted = true
            switch h.target {
            case .film(let id): _ = store.delete(id)      // ядро саме оголошує «Звукоопис видалено…»
            case .collection(let cid, _): store.deleteCollection(store.collection(cid))
            }
        }
        .onChange(of: confirmDelete) { _, shown in
            guard !shown else { return }
            Task { @MainActor in
                try? await Task.sleep(nanoseconds: 500_000_000)
                focus = deleted ? .status : .delete     // після видалення — на статус; після «Скасувати» — назад на кнопку
            }
        }
    }
}
