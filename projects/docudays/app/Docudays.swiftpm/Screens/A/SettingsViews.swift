import SwiftUI

/// US-15 · Налаштування (список + підтвердження «Видалити всі»).
struct SettingsView: View {
    @EnvironmentObject var store: AppStore
    @AccessibilityFocusState private var headFocus: Bool
    @State private var showDeleteAll = false
    @State private var showStub = false

    var body: some View {
        DDScreen {
            DDHeading("Налаштування").accessibilityFocused($headFocus)
            A_Group {
                DDRow(title: "Мова інтерфейсу", subtitle: store.language,
                      voice: "Мова інтерфейсу, \(store.language). 1 з 7",
                      onTap: { store.push(.language) })
            }
            A_SectionHeader("Пам'ять")
            A_Group {
                Text(A_Mem.text(store))
                    .font(.body).foregroundStyle(DD.label)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
                    .accessibilityLabel("\(A_Mem.text(store)). 2 з 7")
            }
            DDButton("Видалити всі завантаження", style: .destructive,
                     disabled: store.usedMB == 0, disabledHint: "Немає завантажень") { showDeleteAll = true }
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(store.usedMB == 0 ? "Видалити всі завантаження. Немає завантажень. 3 з 7" : "Видалити всі завантаження. 3 з 7")
                .accessibilityAddTraits(.isButton)
                .accessibilityAction { if store.usedMB > 0 { showDeleteAll = true } }
            A_SectionHeader("Про Docudays")
            A_Group {
                DDRow(title: "Як це працює", subtitle: "", voice: "Як це працює. 4 з 7",
                      onTap: { store.push(.howItWorks) })
                A_Separator()
                DDRow(title: "Відгук про застосунок", subtitle: "", voice: "Відгук про застосунок (анонімно). Посилання. 5 з 7",
                      onTap: { showStub = true })
                    .accessibilityRemoveTraits(.isButton).accessibilityAddTraits(.isLink)
                A_Separator()
                DDRow(title: "Про застосунок", subtitle: "", voice: "Про застосунок. 6 з 7",
                      onTap: { showStub = true })
                A_Separator()
                DDRow(title: "Заява про доступність", subtitle: "", voice: "Заява про доступність. Посилання. 7 з 7",
                      onTap: { showStub = true })
                    .accessibilityRemoveTraits(.isButton).accessibilityAddTraits(.isLink)
            }
        }
        .navigationTitle("Налаштування")
        .ddHideNavBar()
        .ddConfirm($showDeleteAll, title: "Видалити всі завантаження?",
                   message: "Звільнить \(store.usedMB) МБ. Завантажити можна знову",
                   destructive: "Видалити всі завантаження") {
            store.deleteAll()
            headFocus = false
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { headFocus = true }
        }
        .alert("Макет", isPresented: $showStub) {
            Button("Гаразд", role: .cancel) {}
        } message: {
            Text("У прототипі цей пункт нікуди не веде: тут відкриється зовнішня сторінка або екран (адреса ще не визначена).")
        }
    }
}

/// US-15 · Як це працює · Аудіо і текст. З Привітання — з кнопкою «Перейти до фільмів» (не глухий кут).
struct HowItWorksView: View {
    var onDone: (() -> Void)? = nil
    @AccessibilityFocusState private var headFocus: Bool

    var body: some View {
        DDScreen {
            DDHeading("Як це працює").accessibilityFocused($headFocus)
            A_InstructionPlayer(style: .secondary, outline: true)
            // Кожен крок — окремий фокус: коротко, без термінів.
            A_Step("1", "Заздалегідь, де є інтернет, завантажте звукоопис фільму.")
            A_Step("2", "Коли почнеться фільм — у кінотеатрі чи вдома на онлайн-платформі фестивалю, — вставте навушник і натисніть «Увімкнути звукоопис». Першого разу телефон попросить дозвіл на мікрофон.")
            A_Step("3", "Далі телефон кілька секунд слухає фільм і знаходить потрібне місце. Звук іде лише в навушник.")
            A_Step("4", "Мікрофон працює лише під час синхронізації. Іноді короткий уривок звуку надсилається в інтернет, щоб знайти місце у фільмі.")
            if let onDone { DDButton("Перейти до фільмів") { onDone() } }
        }
        .ddInlineTitle()
        .navigationTitle("")
        .task {
            try? await Task.sleep(nanoseconds: 400_000_000)
            headFocus = true
        }
    }
}

/// US-15 · Мова інтерфейсу.
struct LanguageView: View {
    @EnvironmentObject var store: AppStore

    private let options = ["Як на телефоні", "Українська", "English"]

    private func voice(_ i: Int) -> Text {
        let sel = store.language == options[i]
        var a = AttributedString(options[i])
        if options[i] == "English" { a.languageIdentifier = "en" }
        var tail = ""
        if i == 0 { tail += ", зараз українська" }
        if sel { tail += ", вибрано" }
        tail += ". \(i + 1) з 3"
        return Text(a + AttributedString(tail))
    }

    var body: some View {
        DDScreen {
            A_Group {
                ForEach(Array(options.enumerated()), id: \.offset) { i, name in
                    if i > 0 { A_Separator() }
                    Button {
                        store.language = name
                        announce("Вибрано: \(name)")
                    } label: {
                        HStack {
                            Text(name).font(.body).foregroundStyle(DD.label)
                            Spacer(minLength: 0)
                            if store.language == name { DDIcon(name: "checkmark", color: DD.blue, size: 18) }
                        }
                        .frame(minHeight: 44)
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel(voice(i))
                    .accessibilityAddTraits(.isButton)
                }
            }
            DDText("Мова змінюється одразу. «Як на телефоні» — мова пристрою.", secondary: true)
        }
        .navigationTitle("Мова інтерфейсу")
        .ddInlineTitle()
    }
}

/// Крок інструкції: номер у синьому кружечку + текст. VoiceOver читає «N. текст» одним елементом.
struct A_Step: View {
    let n: String
    let text: String
    init(_ n: String, _ text: String) { self.n = n; self.text = text }
    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Text(n)
                .font(.subheadline.weight(.bold)).foregroundStyle(DD.lightBlue)
                .frame(width: 28, height: 28)
                .background(DD.tintedBlue, in: Circle())
                .overlay(Circle().stroke(DD.blue.opacity(0.55), lineWidth: 1))
                .accessibilityHidden(true)
            Text(text)
                .font(.body).foregroundStyle(DD.label)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.top, 2)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(n). \(text)")
    }
}
