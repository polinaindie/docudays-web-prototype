import SwiftUI

/// Кнопка відкриття Тест-панелі (лише для прототипу). У фокусі VoiceOver — останньою.
struct TestButton: View {
    @EnvironmentObject var store: AppStore
    var body: some View {
        if store.testButtonVisible {
            Button { store.showTestPanel = true } label: {
                Text("Тест").font(.caption.bold()).foregroundStyle(.black)
                    .padding(.horizontal, 10).padding(.vertical, 6)
                    .background(DD.orange, in: Capsule())
            }
            .padding(.trailing, 8).padding(.top, 2)
            .accessibilityLabel("Тест-панель")
            .accessibilitySortPriority(-100)
        }
    }
}

/// Перемикачі середовища і тест-події для проходження всіх станів із макетів.
struct TestPanel: View {
    @EnvironmentObject var store: AppStore
    @ObservedObject private var log = SignalLog.shared
    @Environment(\.dismiss) private var dismiss
    @State private var filmForData = Mock.films[0].id

    var body: some View {
        NavigationStack {
            Form {
                Section("Середовище") {
                    Toggle("Інтернет", isOn: $store.online)
                    Picker("Мікрофон", selection: $store.mic) {
                        Text("Не питали").tag(MicPermission.notAsked)
                        Text("Дозволено").tag(MicPermission.granted)
                        Text("Заборонено").tag(MicPermission.denied)
                    }
                    Toggle("Навушники підключено", isOn: $store.headphones)
                    Toggle("Інтернет під час перегляду знадобиться (TBD)", isOn: $store.hallNeedsInternet)
                    Picker("Вільна пам'ять", selection: $store.freeSpaceMB) {
                        Text("2 ГБ").tag(2048)
                        Text("30 МБ (замало)").tag(30)
                        if ![2048, 30].contains(store.freeSpaceMB) { Text("\(store.freeSpaceMB) МБ").tag(store.freeSpaceMB) }
                    }
                }
                Section("Завантаження") {
                    Toggle("Наступне завантаження зірветься на 40%", isOn: $store.failNextDownload)
                    Picker("Завантаження каталогу", selection: $store.catalogLoadSeconds) {
                        Text("Швидко").tag(0.0)
                        Text("1,5 с").tag(1.5)
                        Text("6 с").tag(6.0)
                    }
                }
                Section("Фільм для тест-даних") {
                    Picker("Фільм", selection: $filmForData) {
                        ForEach(store.films) { Text($0.title).tag($0.id) }
                    }
                    Button("Позначити «Доступне оновлення»") { store.states[filmForData] = .updateAvailable(mb: 12) }
                    Button("Позначити «Фільм більше недоступний» (TBD)") { store.states[filmForData] = .unavailable }
                    Button("Додати фільм у добірку «\(Mock.collections[0].title)»") { store.simulateCollectionUpdate(Mock.collections[0].id) }
                }
                Section("Синхронізація (US-09)") {
                    Picker("Сценарій синхронізації", selection: $store.syncScenario) {
                        ForEach(SyncScenario.allCases) { Text($0.rawValue).tag($0) }
                    }
                }
                Section {
                    // Налаштування — вмикається заздалегідь, тож доступне завжди.
                    if store.hall == nil {
                        // Події нижче мають сенс лише на екрані перегляду — даємо швидкий шлях туди.
                        Button("Почати перегляд: \(Mock.collections[0].title)") { startViewing(.collection(Mock.collections[0].id, start: 0)) }
                        if let f = store.downloadedFilms.first(where: { store.state($0.id).isReady }) {
                            Button("Почати перегляд: \(f.title)") { startViewing(.film(f.id)) }
                        }
                    }
                    Group {
                        Button("Від'єднати навушники") { store.headphones = false; dismiss() }
                        Button("Фільм дійшов до кінця") { store.finishCurrentFilm(); dismiss() }
                        Button("iOS вивантажила застосунок (US-12)") { store.interruptSession(); dismiss() }
                    }
                    .disabled(store.hall == nil)
                } header: {
                    Text("Перегляд (US-10, 11, 13)")
                } footer: {
                    if store.hall == nil {
                        Text("Події доступні лише під час перегляду. Почніть перегляд кнопкою вище або «Увімкнути звукоопис» на фільмі, тоді знову відкрийте «Тест».")
                    }
                }
                Section {
                    Group {
                        Button("Почався дзвінок") { store.mute(.call); dismiss() }
                        Button("Siri заговорила") { store.mute(.siri); dismiss() }
                        Button("Спрацював будильник / таймер") { store.mute(.alarm); dismiss() }
                        Button("Інший застосунок забрав звук") { store.mute(.otherApp); dismiss() }
                        Button("Переривання закінчилось") { store.endInterruptions(); dismiss() }
                        Button("Закінчилось, але iOS не повідомила") { store.interruptionEndedSilently(); dismiss() }
                    }
                    .disabled(store.hall?.phase != .playing || store.hall?.isPaused == true)
                    Toggle("Звук не повернеться сам", isOn: $store.unmuteWillFail)
                } header: {
                    Text("Звукоопис без звуку")
                } footer: {
                    Text("Кнопки діють на екрані перегляду без паузи. Навушники — перемикач «Навушники підключено» вище. Поки звук заглушено, час фільму йде далі. Якщо «Звук не повернеться сам» увімкнено, після кінця переривання з'являється запасний стан.")
                }
                Section("Скидання") {
                    Button("Показати Привітання знову") { store.onboarded = false; dismiss() }
                    Button("Показати «Підготовка до сеансу» знову") { store.hallPrepSeen = false; dismiss() }
                    Button("Скинути все", role: .destructive) { store.resetAll(); dismiss() }
                    Toggle("Показувати кнопку «Тест»", isOn: $store.testButtonVisible)
                }
                Section("Журнал сигналів і оголошень") {
                    if log.lines.isEmpty { Text("Порожньо").foregroundStyle(DD.label2) }
                    ForEach(log.lines, id: \.self) { Text($0).font(.footnote.monospaced()) }
                }
            }
            .navigationTitle("Тест-панель")
            .ddInlineTitle()
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Готово") { dismiss() } } }
        }
    }

    /// Тест: одразу в перегляд (звукоопис уже є, навушники й мікрофон — як дозволені), далі — звичайна синхронізація.
    private func startViewing(_ t: HallTarget) {
        if case .collection(let cid, _) = t, store.readyCount(store.collection(cid)) == 0 {
            store.states[store.collection(cid).filmIDs[0]] = .downloaded
        }
        store.headphones = true
        store.mic = .granted
        dismiss()
        // Alert-и (неповна добірка тощо) не показуються, поки панель ще закривається.
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { store.requestSync(t) }
    }
}
