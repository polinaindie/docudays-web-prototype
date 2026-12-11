import SwiftUI

/// Загальний індикатор завантажень: видно на будь-якому табі, поки хоч щось вантажиться (або чекає на інтернет).
/// Тап → «Завантажені». Для VoiceOver — один елемент; зміни відсотків не озвучуються (кожен фільм оголошує свої кроки сам).
struct DownloadsIndicator: View {
    @EnvironmentObject var store: AppStore
    /// Компактний вигляд для системного місця над таб-баром (iOS 26+): один рядок у капсулі.
    var compact = false

    var body: some View {
        if let s = store.downloadSummary {
            Button {
                store.myFilmsPath = []
                store.tab = .myFilms
            } label: {
                if compact { compactLabel(s) } else { card(s) }
            }
            .buttonStyle(.plain)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(voice(s))
            .accessibilityHint("Двічі торкніться, щоб відкрити «Завантажені»")
            .accessibilityAddTraits(.isButton)
        }
    }

    private func compactLabel(_ s: AppStore.DownloadSummary) -> some View {
        HStack(spacing: 10) {
            Text(title(s)).font(.subheadline.weight(.semibold)).foregroundStyle(DD.label)
                .lineLimit(1).minimumScaleFactor(0.8)
            Spacer(minLength: 4)
            DDProgress(value: s.progress).frame(width: 56)
            Text(Fmt.percent(s.progress)).font(.subheadline.monospacedDigit()).foregroundStyle(DD.label2)
        }
        .padding(.horizontal, 16)
        .frame(maxWidth: .infinity, minHeight: 44)
        .contentShape(Rectangle())
    }

    private func card(_ s: AppStore.DownloadSummary) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .firstTextBaseline) {
                Text(title(s)).font(.subheadline.weight(.semibold)).foregroundStyle(DD.label)
                    .fixedSize(horizontal: false, vertical: true)
                Spacer(minLength: 8)
                Text(Fmt.percent(s.progress)).font(.subheadline.monospacedDigit()).foregroundStyle(DD.label2)
            }
            DDProgress(value: s.progress)
        }
        .padding(.horizontal, DD.pad).padding(.vertical, 12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(DD.bg2, in: RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(DD.blue.opacity(0.6), lineWidth: 1))
        .padding(.horizontal, DD.pad)
        .padding(.bottom, 4)
        .contentShape(Rectangle())
    }

    private func title(_ s: AppStore.DownloadSummary) -> String {
        return s.total == 1 ? "Завантажується звукоопис" : "Завантажується, \(s.done) з \(s.total)"
    }

    private func voice(_ s: AppStore.DownloadSummary) -> String {
        let head = "Завантажується \(Fmt.films(s.remaining))"
        return "\(head). Готово \(s.done) з \(s.total), загалом \(Fmt.percent(s.progress))"
    }
}

extension View {
    /// Індикатор над таб-баром: на iOS 26.1+ — системний bottom accessory (не перекриває плаваючий таб-бар),
    /// на старіших — панель знизу над таб-баром. На «Завантажених» не показуємо: там прогрес у рядках.
    @ViewBuilder
    func ddDownloadsIndicator(visible: Bool) -> some View {
        #if os(iOS)
        if #available(iOS 26.1, *) {
            tabViewBottomAccessory(isEnabled: visible) { DownloadsIndicator(compact: true) }
        } else {
            safeAreaInset(edge: .bottom, spacing: 0) { if visible { DownloadsIndicator() } }
        }
        #else
        self
        #endif
    }
}
