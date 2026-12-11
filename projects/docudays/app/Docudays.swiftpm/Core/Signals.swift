import Foundation

/// Лише 4 типи сигналів (+ тихий варіант «Успіху»). Кожна подія грає сигнал один раз.
enum Signal: String {
    case success        // файл завантажено, фільм знайдено: звук + вібрація success
    case successQuiet   // автовідновлення синхронізації: лише тихий звук
    case problem        // помилка, що потребує дії: низький подвійний + error
    case finish         // фільм/добірку завершено: акорд + довга warning
    case vibrate        // проблема без звуку (навушники від'єднано, фільм зупинився): лише вібрація error — нічого в динамік
    case pulse          // пульс очікування (тільки екран Синхронізація)

    /// Сеанс у залі без навушників: звук піде в динамік, у зал — тому лише вібрація (AC8).
    nonisolated(unsafe) static var speakerMuted = false

    func play() {
        if Signal.speakerMuted {
            switch self {
            case .success: Haptic.play(.success)
            case .problem, .vibrate: Haptic.play(.error)
            case .finish: Haptic.play(.warning)
            case .successQuiet, .pulse: break
            }
            let t = title; Task { @MainActor in SignalLog.shared.push("🔕 \(t) (без навушників — лише вібрація)") }
            return
        }
        switch self {
        case .success: SystemSound.play(1057); Haptic.play(.success)
        case .successQuiet: SystemSound.play(1104)
        case .problem: SystemSound.play(1053); Haptic.play(.error)
        case .finish: SystemSound.play(1025); Haptic.play(.warning)
        case .vibrate: Haptic.play(.error)
        case .pulse: SystemSound.play(1103)
        }
        let t = title; Task { @MainActor in SignalLog.shared.push("🔔 \(t)") }
    }

    var title: String {
        switch self {
        case .success: "Успіх"
        case .successQuiet: "Успіх (тихий)"
        case .problem: "Проблема"
        case .finish: "Завершення"
        case .vibrate: "Проблема (лише вібрація)"
        case .pulse: "Пульс очікування"
        }
    }
}

/// Журнал сигналів і оголошень — видно в Тест-панелі (для перевірки без звуку).
@MainActor
final class SignalLog: ObservableObject {
    static let shared = SignalLog()
    @Published private(set) var lines: [String] = []
    func push(_ line: String) {
        let t = Date().formatted(date: .omitted, time: .standard)
        lines.insert("\(t)  \(line)", at: 0)
        if lines.count > 60 { lines.removeLast() }
    }
}

/// Оголошення VoiceOver + запис у журнал.
@MainActor
func announce(_ text: String) {
    A11y.announce(text)
    SignalLog.shared.push("🗣 «\(text)»")
}
