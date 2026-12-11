import SwiftUI

/// Спільні допоміжні елементи секції A.
enum A_Mem {
    static func gb(_ mb: Int) -> String { mb >= 1024 ? "\((mb + 511) / 1024) ГБ" : "\(mb) МБ" }
    @MainActor static func text(_ s: AppStore) -> String { "Займає \(s.usedMB) МБ з \(gb(s.freeSpaceMB)) вільних" }
}

/// Згрупований блок (як Inset Grouped): темно-сірий фон, розділювачі між рядками.
struct A_Group<Content: View>: View {
    @ViewBuilder let content: () -> Content
    var body: some View {
        VStack(alignment: .leading, spacing: 0) { content() }
            .padding(.horizontal, DD.pad)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(DD.bg2, in: RoundedRectangle(cornerRadius: 12))
    }
}

struct A_Separator: View {
    var body: some View { Rectangle().fill(DD.separator.opacity(0.5)).frame(height: 0.5).accessibilityHidden(true) }
}

/// Заголовок розділу (heading).
struct A_SectionHeader: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View { DDHeading(text, size: .title3.bold()).padding(.top, 8) }
}

/// Екран із прокруткою, де нижні кнопки притиснуті донизу (на тому самому місці), якщо контенту мало.
struct A_BottomPinned<Top: View, Bottom: View>: View {
    @ViewBuilder let top: () -> Top
    @ViewBuilder let bottom: () -> Bottom
    var body: some View {
        GeometryReader { geo in
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    top()
                    Spacer(minLength: 24)
                    bottom()
                }
                .padding(DD.pad)
                .frame(minHeight: geo.size.height)
            }
        }
        .background(DD.bg.ignoresSafeArea())
    }
}

/// Інформаційний блок із заголовком (не помилка).
struct A_InfoBox: View {
    let head: String
    let message: String
    var body: some View {
        HStack(alignment: .top, spacing: 10) {
            DDIcon(name: "info.circle.fill", color: DD.blue, size: 20)
            VStack(alignment: .leading, spacing: 4) {
                Text(head).font(.headline).foregroundStyle(DD.label)
                Text(message).font(.body).foregroundStyle(DD.label).fixedSize(horizontal: false, vertical: true)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(DD.pad)
        .background(DD.bg2, in: RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(DD.blue.opacity(0.6), lineWidth: 1))
    }
}

/// Мок-плеєр (інструкція ≈1 хв, приклад сцени 30 с): кнопка + «0:24 з 1:00» + смужка = один фокус. Прогрес — у value.
struct A_InstructionPlayer: View {
    var style: DDButtonStyle = .primary
    var outline = false
    var title = "Вислухати, як це працює, 1 хв"
    var stopTitle = "Зупинити інструкцію"
    var total = 60
    var startText = "Грає інструкція"
    var endText = "Інструкція закінчилась"
    /// Початок нового програвання (напр. скинути попередню відповідь) і природний кінець (не «Зупинити»).
    var onStart: (() -> Void)? = nil
    var onFinish: (() -> Void)? = nil
    @State private var playing = false
    @State private var elapsed = 0

    var body: some View {
        VStack(spacing: 10) {
            DDButton(playing ? stopTitle : title, style: style, outline: outline) { toggle() }
            if playing {
                Text("\(Fmt.clock(elapsed)) з \(Fmt.clock(total))")
                    .font(.body.monospacedDigit()).foregroundStyle(DD.label)
                DDProgress(value: Double(elapsed) / Double(total))
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(playing ? stopTitle : title)
        .accessibilityValue(playing ? "\(Fmt.clock(elapsed)) з \(Fmt.clock(total))" : "")
        .accessibilityAddTraits(.isButton)
        .accessibilityAction { toggle() }
        .task(id: playing) {
            guard playing else { return }
            while !Task.isCancelled {
                try? await Task.sleep(nanoseconds: 1_000_000_000)
                if Task.isCancelled { return }
                elapsed += 1
                if elapsed >= total {
                    playing = false; elapsed = 0
                    Signal.finish.play()
                    announce(endText)
                    onFinish?()
                    return
                }
            }
        }
        .onDisappear { playing = false; elapsed = 0 }
    }

    private func toggle() {
        if playing { playing = false; elapsed = 0 }
        else { elapsed = 0; playing = true; announce(startText); onStart?() }
    }
}
