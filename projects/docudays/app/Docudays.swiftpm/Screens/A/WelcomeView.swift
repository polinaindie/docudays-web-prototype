import SwiftUI

/// US-01 · Привітання — лише при першому запуску (далі застосунок одразу відкривається на списку фільмів).
/// Композиція: лого в лівому верхньому куті (навпроти «Тест»), заголовок ліворуч, простий список із лініями (без карток),
/// внизу три кнопки. Фокус: 1 заголовок, 2–4 пункти списку, 5 «Послухати приклад», 6 «Як це працює», 7 «Перейти до фільмів».
struct WelcomeView: View {
    @EnvironmentObject var store: AppStore
    @AccessibilityFocusState private var headFocus: Bool
    @State private var showHow = false

    private let feats: [(icon: String, text: String)] = [
        ("film", "Дивіться фільм у кінотеатрі разом з усіма"),
        ("headphones", "Або вдома на онлайн-платформі фестивалю"),
        ("waveform", "Телефон сам знаходить місце у фільмі"),
    ]

    var body: some View {
        GeometryReader { geo in
            // Мала висота (iPhone SE): трохи стискаємо відступи й лого, щоб усе вмістилось без прокрутки.
            let compact = geo.size.height < 700
            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    // Логотип Docudays: суто декоративний, VoiceOver його пропускає. Відступи: 20 зліва, ~18 зверху.
                    if let logo = Assets.image("Logo") {
                        logo.resizable().scaledToFit().frame(height: compact ? 34 : 40)
                            .accessibilityHidden(true)
                            .padding(.leading, 4)   // разом з DD.pad (16) = 20 pt від лівого краю
                            .padding(.top, compact ? 10 : 18)
                    }

                    Text("Інклюзивний перегляд фільмів")
                        .font(.system(size: compact ? 26 : 28, weight: .bold))
                        .foregroundStyle(DD.label)
                        .fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .accessibilityAddTraits(.isHeader)
                        .accessibilityFocused($headFocus)
                        .padding(.top, compact ? 16 : 24)

                    // Простий список: лінії зверху, знизу й між рядками.
                    VStack(spacing: 0) {
                        Divider().overlay(line)
                        ForEach(Array(feats.enumerated()), id: \.offset) { i, f in
                            row(f.icon, f.text, compact: compact)
                            Divider().overlay(line)
                        }
                    }
                    .padding(.top, 28)

                    Spacer(minLength: compact ? 12 : 24)

                    VStack(spacing: compact ? 8 : 12) {
                        A_InstructionPlayer(style: .secondary, outline: false, title: "Послухати приклад, 30 секунд",
                                            stopTitle: "Зупинити приклад", total: 30,
                                            startText: "Грає приклад: сцена з голосом", endText: "Приклад закінчився")
                        DDButton("Як це працює", style: .secondary, outline: true) { showHow = true }
                        DDButton("Перейти до фільмів") { finish() }
                    }
                }
                .padding(.horizontal, DD.pad)
                .padding(.bottom, compact ? 8 : DD.pad)
                .frame(minHeight: geo.size.height)
            }
            .scrollBounceBehavior(.basedOnSize)
        }
        .background(DD.bg.ignoresSafeArea())
        .ddHideNavBar()
        .navigationDestination(isPresented: $showHow) { HowItWorksView(onDone: finish) }
        .task {
            try? await Task.sleep(nanoseconds: 400_000_000)
            headFocus = true
        }
    }

    private var line: Color { Color.white.opacity(0.14) }

    /// Рядок = один елемент VoiceOver з текстом; іконка прихована.
    private func row(_ icon: String, _ text: String, compact: Bool) -> some View {
        HStack(spacing: 16) {
            Image(systemName: icon)
                .font(.system(size: 22, weight: .regular))
                .foregroundStyle(DD.blue)
                .frame(width: 32)
                .accessibilityHidden(true)
            Text(text)
                .font(.body).foregroundStyle(DD.label)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.horizontal, 4)
        .padding(.vertical, compact ? 10 : 14)
        .frame(maxWidth: .infinity)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(text)
    }

    private func finish() {
        store.finishWelcome()   // чистий стан: усе завантажене скинуто, мікрофон не питали, onboarded = true
    }
}
