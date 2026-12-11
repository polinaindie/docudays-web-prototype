import SwiftUI
#if canImport(UIKit)
import UIKit
import AudioToolbox
import AVFAudio
#endif

// Усі iOS-only API — тільки тут, щоб код екранів компілювався й перевірявся на macOS.

enum A11y {
    /// Оголошення VoiceOver (не перериває поточне мовлення).
    static func announce(_ text: String) {
        #if canImport(UIKit)
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
            UIAccessibility.post(notification: .announcement, argument: text)
        }
        #endif
    }
    /// Екран змінився — VoiceOver переходить на перший елемент.
    static func screenChanged() {
        #if canImport(UIKit)
        UIAccessibility.post(notification: .screenChanged, argument: nil)
        #endif
    }
    static var voiceOverOn: Bool {
        #if canImport(UIKit)
        UIAccessibility.isVoiceOverRunning
        #else
        false
        #endif
    }
}

enum Haptic {
    case success, error, warning
    static func play(_ h: Haptic) {
        #if canImport(UIKit)
        let g = UINotificationFeedbackGenerator()
        switch h {
        case .success: g.notificationOccurred(.success)
        case .error: g.notificationOccurred(.error)
        case .warning:
            g.notificationOccurred(.warning)
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { g.notificationOccurred(.warning) }
        }
        #endif
    }
}

enum SystemSound {
    static func play(_ id: UInt32) {
        #if canImport(UIKit)
        AudioServicesPlaySystemSound(SystemSoundID(id))
        #endif
    }
}

extension View {
    /// Повноекранна модалка (на macOS — sheet, лише для перевірки компіляції).
    func ddFullScreen<Item: Identifiable, C: View>(item: Binding<Item?>, @ViewBuilder content: @escaping (Item) -> C) -> some View {
        #if os(iOS)
        fullScreenCover(item: item, content: content)
        #else
        sheet(item: item, content: content)
        #endif
    }
    func ddFullScreen<C: View>(isPresented: Binding<Bool>, @ViewBuilder content: @escaping () -> C) -> some View {
        #if os(iOS)
        fullScreenCover(isPresented: isPresented, content: content)
        #else
        sheet(isPresented: isPresented, content: content)
        #endif
    }
    /// Малий заголовок навбару (inline).
    func ddInlineTitle() -> some View {
        #if os(iOS)
        navigationBarTitleDisplayMode(.inline)
        #else
        self
        #endif
    }
    /// Великий заголовок навбару (large).
    func ddLargeTitle() -> some View {
        #if os(iOS)
        navigationBarTitleDisplayMode(.large)
        #else
        self
        #endif
    }
    /// Нативний список iOS Inset Grouped.
    func ddInsetGrouped() -> some View {
        #if os(iOS)
        listStyle(.insetGrouped)
        #else
        listStyle(.inset)
        #endif
    }
    /// Поле пошуку без автокапіталізації/автокорекції.
    func ddSearchField() -> some View {
        #if os(iOS)
        textInputAutocapitalization(.never).autocorrectionDisabled()
        #else
        autocorrectionDisabled()
        #endif
    }
    /// Клавіатура закривається, коли тапнути поза полем або почати прокручувати екран.
    /// Тап не «з'їдає» кнопки й рядки: жест лише додається до них.
    func ddDismissKeyboardOnTap() -> some View {
        #if os(iOS)
        scrollDismissesKeyboard(.immediately)
            .simultaneousGesture(TapGesture().onEnded {
                UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
            })
        #else
        self
        #endif
    }
    /// Приховати навбар (екрани в залі).
    func ddHideNavBar() -> some View {
        #if os(iOS)
        toolbar(.hidden, for: .navigationBar)
        #else
        self
        #endif
    }
}

extension View {
    /// Magic Tap (VoiceOver: подвійний дотик двома пальцями) — лише iOS.
    @ViewBuilder func ddMagicTap(_ action: @escaping () -> Void) -> some View {
        #if os(iOS)
        accessibilityAction(.magicTap, action)
        #else
        self
        #endif
    }
}

extension View {
    /// Escape (VoiceOver: «Z» двома пальцями) — безпечний вихід: закрити діалог / піти на крок назад.
    @ViewBuilder func ddEscape(_ action: @escaping () -> Void) -> some View {
        #if os(iOS)
        accessibilityAction(.escape, action)
        #else
        self
        #endif
    }
}

/// Стандартний системний запит дозволу на мікрофон (overlay iOS) і перехід у Налаштування.
@MainActor
enum MicAccess {
    static func request(_ done: @escaping @MainActor (Bool) -> Void) {
        #if canImport(UIKit)
        AVAudioApplication.requestRecordPermission { ok in Task { @MainActor in done(ok) } }
        #else
        done(true)
        #endif
    }
    static func openSettings() {
        #if canImport(UIKit)
        if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
        #endif
    }
}

/// Зображення з Resources/*.xcassets (у пакеті — `Bundle.module`, у check.sh — заглушка без файлів).
enum Assets {
    static func image(_ name: String) -> Image? {
        #if SWIFT_PACKAGE && canImport(UIKit)
        UIImage(named: name, in: .module, with: nil).map { Image(uiImage: $0) }
        #else
        nil
        #endif
    }
}
