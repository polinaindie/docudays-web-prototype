import SwiftUI

/// US-09 · Синхронізація (зал). Рендерить `store.hall.syncStatus`. Без навбару/таб-бару, без анімацій.
/// Фокус: 1 статус (заголовок, live region), 2 назва фільму (у помилці — опис), внизу «Зупинити синхронізацію»; у помилці та без навушника — «Синхронізувати знову» і «Завершити сеанс».
struct SyncView: View {
    @EnvironmentObject var store: AppStore
    @AccessibilityFocusState private var statusFocused: Bool

    private var status: SyncStatus { store.hall?.syncStatus ?? .listening }
    private var filmTitle: String { store.hall.map { store.currentFilm($0).title } ?? "" }

    private var statusText: String {
        switch status {
        case .listening: return "Слухаю фільм.\nНе затуляйте низ телефона рукою"
        case .syncError: return "Не вдалося синхронізуватися"
        case .tooNoisy: return "Навколо шумно. Продовжую слухати"
        case .noConnection: return "Немає зв'язку для синхронізації. Пробую ще раз"
        case .noHeadphones:
            return store.headphones ? "Навушник підключено. Натисніть «Синхронізувати знову»"
                                    : "Навушник від'єднано. Підключіть його і натисніть «Синхронізувати знову»"
        case .found: return "Фільм знайдено. Вмикаю звукоопис"
        }
    }


    /// Для VoiceOver: без лапок і переносів рядка.
    private func spoken(_ t: String) -> String {
        t.replacingOccurrences(of: "«", with: "").replacingOccurrences(of: "»", with: "").replacingOccurrences(of: "\n", with: " ")
    }

    /// Другий рядок: назва фільму; у помилці — опис із порадою.
    private var detailText: String {
        status == .syncError
            ? "Можливо, фільм ще не почався: запустіть синхронізацію, коли він почнеться. Також підніміть телефон вище, мікрофоном до екрана"
            : filmTitle
    }

    private var statusIcon: (name: String, color: Color) {
        switch status {
        case .listening, .tooNoisy: ("waveform", DD.blue)
        case .found: ("checkmark", DD.green)
        case .syncError, .noConnection: ("exclamationmark.triangle.fill", DD.orange)
        case .noHeadphones: ("headphones", DD.orange)
        }
    }

    /// Велике кільце з іконкою стану — для зрячих супутників (VoiceOver його пропускає; без анімацій).
    private var statusBadge: some View {
        let i = statusIcon
        return Image(systemName: i.name)
            .font(.system(size: 52, weight: .semibold))
            .foregroundStyle(i.color)
            .frame(width: 132, height: 132)
            .background(i.color.opacity(0.14), in: Circle())
            .overlay(Circle().stroke(i.color.opacity(0.55), lineWidth: 3))
            .frame(maxWidth: .infinity)
            .padding(.bottom, 12)
            .accessibilityHidden(true)
    }

    var body: some View {
        DDHallScreen {
            Spacer(minLength: 0)
            statusBadge
            if status == .found {
                // «Фільм знайдено» триває 1–2 с: без написів, лише індикатор завантаження (VoiceOver усе одно озвучує стан).
                ProgressView()
                    .controlSize(.large)
                    .tint(DD.label)
                    .frame(maxWidth: .infinity)
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel(spoken(statusText))
                    .accessibilityAddTraits(.isHeader)
                    .accessibilityFocused($statusFocused)
            } else {
                Text(statusText)
                    .font(.largeTitle.bold())
                    .foregroundStyle(DD.label)
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity)
                    .accessibilityLabel(spoken(statusText))
                    .accessibilityAddTraits(.isHeader)
                    .accessibilityFocused($statusFocused)
                Text(detailText)
                    .font(.title3)
                    .foregroundStyle(DD.label2)
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity)
            }
            Spacer(minLength: 0)
            VStack(spacing: 12) {
                // Помилка: слухання зупинилось само — даємо запустити його знову (не виходячи із залу).
                if status == .syncError || status == .noHeadphones {
                    DDButton("Синхронізувати знову", style: .resync) {
                        if store.headphones { store.restartSync() } else { announce("Підключіть навушники") }
                    }
                }
                if status == .syncError || status == .noHeadphones {
                    // Слухання вже зупинилось само — «Зупинити» тут зайве: завершуємо сеанс, як на екрані перегляду.
                    DDButton("Завершити сеанс", style: .tinted) { store.endSession() }
                } else {
                    DDButton("Зупинити синхронізацію", style: .tinted) {
                        store.closeHall()
                        announce("Синхронізацію зупинено")
                    }
                }
            }
        }
        .ddHideNavBar()
        // Escape: як «Зупинити синхронізацію» / після помилки — «Завершити сеанс» (нічого не втрачається).
        .ddEscape {
            if status == .syncError || status == .noHeadphones { store.endSession() }
            else { store.closeHall(); announce("Синхронізацію зупинено") }
        }
        .onAppear { statusFocused = true }
        // Навушник повернули: синхронізація сама не стартує — підказуємо, що робити (звучить уже в навушнику)
        .onChange(of: store.headphones) { old, new in
            guard old == false, new == true, status == .noHeadphones else { return }
            announce("Навушники підключено. Щоб почати, натисніть «Синхронізувати знову»")
        }
        .onChange(of: store.hall?.syncStatus) { old, new in
            // Сигнали грає ядро; тут лише оголошення тексту стану.
            // Без навушника — мовчимо: VoiceOver зараз звучить у динамік, у зал (лише вібрація від ядра).
            if new == .noHeadphones { return }
            // У помилці оголошуємо й опис із порадою (він — другий фокус).
            let text = new == .syncError ? "\(statusText). \(detailText)" : statusText
            announce(spoken(old == .noHeadphones ? "Навушники підключено. \(text)" : text))
        }
    }
}
