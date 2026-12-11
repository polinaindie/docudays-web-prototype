import SwiftUI

/// Картка «Підготовка до сеансу» — замість екрана «Готовність». Показується один раз: перед першим запитом
/// мікрофона («Увімкнути звукоопис») або заздалегідь з профілю фільму («Підготуватися до перегляду»).
/// Мета — щоб дозвіл мікрофона й перевірка звуку відбулися вдома, а не в темному залі.
/// Фокус: 1 заголовок, 2 навіщо мікрофон, 3 «Дозволити мікрофон» / статус, 4 «Не турбувати», 5 перевірка звуку, 6 головна кнопка.
struct HallPrepView: View {
    @EnvironmentObject var store: AppStore
    let startsHall: Bool
    @AccessibilityFocusState private var headFocus: Bool
    @AccessibilityFocusState private var resultFocus: Bool

    /// Що людина відповіла після перевірки звуку.
    private enum SoundCheck { case idle, asking, heard, notHeard }
    @State private var soundCheck: SoundCheck = .idle

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                DDHeading("Підготовка до сеансу").accessibilityFocused($headFocus)
                DDText("Щоб звукоопис звучав у потрібному місці, потрібна синхронізація: після «Увімкнути звукоопис» телефон кілька секунд слухає фільм через мікрофон. Мікрофон працює лише під час синхронізації.")
                micBlock
                DDText("Порада: перед фільмом увімкніть режим «Не турбувати», щоб дзвінки не переривали звукоопис.")
                if store.headphones {
                    A_InstructionPlayer(style: .secondary, outline: true,
                                        title: "Перевірити звук у навушниках, 10 секунд",
                                        stopTitle: "Зупинити перевірку звуку",
                                        total: 10,
                                        startText: "Перевірка звуку: голос у лівому, потім у правому навушнику",
                                        // Один навушник — теж норма (погано чує одне вухо, слухають одним): звукоопис однаковий в обох.
                                        endText: "Перевірку завершено. Ви почули голос хоча б в одному навушнику?",
                                        onStart: { soundCheck = .idle },
                                        onFinish: { soundCheck = .asking; refocusResult() })
                    soundCheckResult
                } else {
                    DDStatus("Щоб перевірити звук, підключіть навушники. Підійде й один")
                }
            }
            .padding(DD.pad)
        }
        .background(DD.bg.ignoresSafeArea())
        // Головна кнопка завжди видима внизу (у sheet на малому екрані A_BottomPinned ховав її за край).
        .safeAreaInset(edge: .bottom) {
            // Поки мікрофон не запитано, головна дія — «Дозволити мікрофон»; «Готово» приглушене (tinted).
            DDButton(startsHall ? "Почати синхронізацію" : "Готово", style: store.mic == .notAsked ? .tinted : .primary) { store.finishPrep(start: startsHall) }
                .padding(.horizontal, DD.pad)
                .padding(.vertical, 12)
                .background(DD.bg)
        }
        .navigationTitle("")
        .ddInlineTitle()
        .task {
            try? await Task.sleep(nanoseconds: 400_000_000)
            headFocus = true
        }
    }

    /// Після перевірки звуку: «Ви почули голос?» → «Так» або «Ні» з кроками, що робити.
    @ViewBuilder private var soundCheckResult: some View {
        switch soundCheck {
        case .idle:
            EmptyView()
        case .asking:
            VStack(alignment: .leading, spacing: 12) {
                DDHeading("Ви почули голос у навушнику?", size: .title3.bold())
                    .accessibilityFocused($resultFocus)
                DDButton("Так, чую") {
                    soundCheck = .heard
                    announce("Добре. Звук у навушниках перевірено")
                }
                DDButton("Ні, не чую", style: .secondary) {
                    soundCheck = .notHeard
                    announce("Не чуєте голос. Спробуйте кілька порад")
                    refocusResult()
                }
            }
        case .heard:
            DDStatus("Звук у навушниках перевірено")
        case .notHeard:
            VStack(alignment: .leading, spacing: 12) {
                DDHeading("Не чуєте голос? Спробуйте по черзі", size: .title3.bold())
                    .accessibilityFocused($resultFocus)
                DDText("1. Збільште гучність бічними кнопками телефону.")
                DDText("2. Вставте навушник до кінця. Бездротові — вимкніть і ввімкніть, і перевірте, що вони підключені до цього телефону.")
                DDText("3. Спробуйте інший навушник або інші навушники.")
                DDText("Поки голос у навушнику не звучить, звукоопис ви не почуєте.", secondary: true)
                DDButton("Перевірити звук ще раз", style: .secondary) {
                    soundCheck = .idle
                    announce("Натисніть «Перевірити звук у навушниках», щоб почати знову")
                }
            }
        }
    }

    /// Фокус VoiceOver — на заголовок відповіді (після короткої паузи, поки дозвучить оголошення).
    private func refocusResult() {
        resultFocus = false
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { resultFocus = true }
    }

    @ViewBuilder private var micBlock: some View {
        switch store.mic {
        case .notAsked:
            DDButton("Дозволити мікрофон") {
                MicAccess.request { ok in
                    store.mic = ok ? .granted : .denied
                    announce(ok ? "Мікрофон дозволено" : "Мікрофон заборонено. Його можна увімкнути в Налаштуваннях телефону")
                }
            }
        case .granted:
            DDStatus("Мікрофон дозволено")
        case .denied:
            DDStatus("Мікрофон заборонено. Його можна увімкнути в Налаштуваннях телефону")
        }
    }
}
