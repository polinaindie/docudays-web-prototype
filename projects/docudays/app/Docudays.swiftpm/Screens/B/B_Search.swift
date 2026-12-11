import SwiftUI

// MARK: - Пошук за назвою

/// Простий пошук: без регістру й апострофів; кожне слово запиту — частина якогось слова назви.
/// Помилок у запиті не виправляємо: якщо збігів немає — «Нічого не знайдено».
enum B_Search {
    /// Нижній регістр, без апострофів, пунктуація → пробіл.
    static func normalize(_ s: String) -> String {
        let apostrophes: Set<Character> = ["'", "’", "ʼ", "‘", "`", "´"]
        var out = ""
        for ch in s.lowercased() {
            if apostrophes.contains(ch) { continue }
            out.append(ch.isLetter || ch.isNumber ? ch : " ")
        }
        return out
    }

    static func words(_ s: String) -> [String] {
        normalize(s).split(separator: " ").map(String.init)
    }

    static func matches(query: String, title: String) -> Bool {
        let qw = words(query)
        if qw.isEmpty { return true }
        let tw = words(title)
        return qw.allSatisfy { q in tw.contains { $0.contains(q) } }
    }

    /// Як шукати в цьому списку назв (підпис лишився від попередньої версії, щоб не чіпати виклики).
    static func matcher(query: String, titles: [String]) -> (String) -> Bool {
        { matches(query: query, title: $0) }
    }
}
