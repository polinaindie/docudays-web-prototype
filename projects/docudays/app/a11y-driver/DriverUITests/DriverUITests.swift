import XCTest

/// Драйвер для тесту персон: запускає встановлений Docudays за bundle id і виконує команди з файлу,
/// повертаючи дерево доступності (порядок, мітки, ролі). Дивись README.md.
///
/// Протокол: клієнт пише рядок у /tmp/dd-cmd.txt → драйвер виконує, пише результат у /tmp/dd-out.txt
/// і створює /tmp/dd-done (клієнт видаляє його перед наступною командою).
final class DriverUITests: XCTestCase {
    private let bundleID = "org.opentech.docudays.prototype"
    private let cmdPath = "/tmp/dd-cmd.txt"
    private let outPath = "/tmp/dd-out.txt"
    private let donePath = "/tmp/dd-done"
    private var app: XCUIApplication!

    func testDriver() throws {
        continueAfterFailure = true
        app = XCUIApplication(bundleIdentifier: bundleID)
        try? FileManager.default.removeItem(atPath: cmdPath)
        write("driver ready")
        while true {
            guard let raw = try? String(contentsOfFile: cmdPath, encoding: .utf8),
                  !raw.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
                Thread.sleep(forTimeInterval: 0.2); continue
            }
            try? FileManager.default.removeItem(atPath: cmdPath)
            let cmd = raw.trimmingCharacters(in: .whitespacesAndNewlines)
            if cmd == "quit" { write("bye"); return }
            write(run(cmd))
        }
    }

    private func write(_ s: String) {
        try? s.write(toFile: outPath, atomically: true, encoding: .utf8)
        FileManager.default.createFile(atPath: donePath, contents: Data())
    }

    // MARK: Команди

    /// launch | relaunch | dump | list | tap <мітка> | tapn <n> | scroll up|down | type <текст> | back | wait <с> | find <мітка>
    private func run(_ line: String) -> String {
        let parts = line.split(separator: " ", maxSplits: 1, omittingEmptySubsequences: true).map(String.init)
        let name = parts.first ?? ""
        let arg = parts.count > 1 ? parts[1] : ""
        switch name {
        case "launch":
            app.launch(); Thread.sleep(forTimeInterval: 1.5); return list()
        case "relaunch":
            app.terminate(); app.launch(); Thread.sleep(forTimeInterval: 1.5); return list()
        case "list": return list()
        case "keys":
            guard let snap = try? app.snapshot() else { return "no snapshot" }
            func first(_ s: XCUIElementSnapshot) -> XCUIElementSnapshot? {
                if s.elementType == .staticText && s.label == arg { return s }
                for c in s.children { if let f = first(c) { return f } }
                return nil
            }
            guard let hit = first(snap) else { return "NOT FOUND «\(arg)»" }
            return "\(hit.dictionaryRepresentation)"
        case "dump": return app.debugDescription
        case "wait":
            Thread.sleep(forTimeInterval: Double(arg) ?? 1); return list()
        case "tap":
            guard let it = findItem(arg) else { return "NOT FOUND: «\(arg)»\n" + list() }
            activate(it); Thread.sleep(forTimeInterval: 0.8)
            return "tapped «\(it.label)» [\(typeName(it.type))]\n" + list()
        case "tapn":
            let items = ordered()
            guard let n = Int(arg), items.indices.contains(n) else { return "BAD INDEX\n" + list() }
            activate(items[n]); Thread.sleep(forTimeInterval: 0.8)
            return "tapped #\(n) «\(items[n].label)»\n" + list()
        case "scroll":
            let w = app.windows.firstMatch
            let a = w.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.7))
            let b = w.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.3))
            if arg == "up" { b.press(forDuration: 0.05, thenDragTo: a) } else { a.press(forDuration: 0.05, thenDragTo: b) }
            Thread.sleep(forTimeInterval: 0.6); return list()
        case "type":
            app.typeText(arg); Thread.sleep(forTimeInterval: 0.5); return list()
        case "back":
            let b = app.navigationBars.buttons.firstMatch
            if b.exists { b.tap() }
            Thread.sleep(forTimeInterval: 0.8); return list()
        case "find":
            return findItem(arg) != nil ? "FOUND «\(arg)»" : "NOT FOUND «\(arg)»"
        default:
            return "UNKNOWN COMMAND: \(line)"
        }
    }

    // MARK: Дерево доступності

    private struct Item { let frame: CGRect; let type: XCUIElement.ElementType; let label: String; let value: String; let enabled: Bool; let selected: Bool; let hasFocus: Bool; let identifier: String }

    /// Елементи у порядку обходу дерева (близько до порядку свайпів VoiceOver):
    /// лише ті, що мають мітку/значення або є інтерактивними.
    private func ordered() -> [Item] {
        guard app.state == .runningForeground else { return [] }
        let snapshot: XCUIElementSnapshot
        do { snapshot = try app.snapshot() } catch { return [] }
        var out: [Item] = []
        // Елемент, що сам озвучується (кнопка/поле/перемикач з міткою), — «листок»: його дітей VoiceOver не читає окремо.
        let leafTypes: Set<XCUIElement.ElementType> = [.button, .link, .textField, .searchField, .secureTextField, .switch, .slider, .tab, .picker, .segmentedControl, .cell, .menuItem, .stepper]
        let containers: Set<XCUIElement.ElementType> = [.application, .window, .scrollView, .table, .collectionView, .tabBar, .toolbar, .navigationBar]
        func visit(_ s: XCUIElementSnapshot) {
            let value = (s.value as? String) ?? ""
            let hasText = !s.label.isEmpty || !value.isEmpty
            let isScrollBar = s.label.hasPrefix("Vertical scroll bar") || s.label.hasPrefix("Horizontal scroll bar")
            let isLeaf = leafTypes.contains(s.elementType) && !s.label.isEmpty
            if hasText && !containers.contains(s.elementType) && !isScrollBar {
                out.append(Item(frame: s.frame,
                                type: s.elementType, label: s.label, value: value,
                                enabled: s.isEnabled, selected: s.isSelected, hasFocus: s.hasFocus, identifier: s.identifier))
            }
            // Евристика: елемент із міткою, що має дітей, — один елемент VoiceOver (.combine/.ignore у SwiftUI).
            if isLeaf || (!s.label.isEmpty && !s.children.isEmpty && !containers.contains(s.elementType) && ![.alert, .sheet, .popover, .dialog].contains(s.elementType)) { return }
            for c in s.children { visit(c) }
        }
        visit(snapshot)
        return out
    }

    private func list() -> String {
        guard app.state == .runningForeground else { return "APP NOT IN FOREGROUND (state \(app.state.rawValue))" }
        var lines: [String] = []
        for (i, it) in ordered().enumerated() {
            var s = "#\(i) [\(typeName(it.type))] «\(it.label)»"
            if !it.value.isEmpty { s += " value=«\(it.value)»" }
            if !it.enabled { s += " (disabled)" }
            if it.selected { s += " (selected)" }
            lines.append(s)
        }
        return lines.joined(separator: "\n")
    }

    private func findItem(_ label: String) -> Item? {
        let items = ordered()
        if let exact = items.first(where: { $0.label == label }) { return exact }
        return items.first(where: { $0.label.localizedCaseInsensitiveContains(label) })
    }

    /// Активація елемента (як подвійний дотик VoiceOver): дотик у центр його рамки зі знімка дерева доступності.
    private func activate(_ it: Item) {
        // Перемикач у формі: VoiceOver «натискає» сам перемикач, а не підпис, тож б'ємо в правий край рамки.
        let x = it.type == .switch ? it.frame.maxX - 28 : it.frame.midX
        app.coordinate(withNormalizedOffset: .zero)
            .withOffset(CGVector(dx: x, dy: it.frame.midY)).tap()
    }

    private func typeName(_ t: XCUIElement.ElementType) -> String {
        switch t {
        case .button: return "button"
        case .staticText: return "text"
        case .textField: return "textfield"
        case .searchField: return "searchfield"
        case .image: return "image"
        case .switch: return "switch"
        case .slider: return "slider"
        case .progressIndicator: return "progress"
        case .link: return "link"
        case .tab: return "tab"
        case .cell: return "cell"
        case .other: return "other"
        default: return "type\(t.rawValue)"
        }
    }
}
