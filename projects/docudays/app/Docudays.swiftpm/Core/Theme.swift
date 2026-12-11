import SwiftUI

/// Токени IC Dark (контраст ≥ 7:1). Текст — тільки `label` / `label2`.
enum DD {
    static let bg = Color.black
    static let bg2 = Color(red: 0x1C/255, green: 0x1C/255, blue: 0x1E/255)
    static let label = Color.white
    static let label2 = Color(red: 0xEB/255, green: 0xEB/255, blue: 0xF5/255).opacity(0.8)
    static let blue = Color(red: 0x40/255, green: 0x9C/255, blue: 0xFF/255)
    static let tintedBlue = Color(red: 0x12/255, green: 0x3C/255, blue: 0x70/255)   // підкладка Tinted у залі
    static let lightBlue = Color(red: 0x8C/255, green: 0xC4/255, blue: 0xFF/255)   // текст на tinted-кнопці «Синхронізувати знову»
    static let green = Color(red: 0x30/255, green: 0xDB/255, blue: 0x5B/255)
    static let orange = Color(red: 0xFF/255, green: 0xB3/255, blue: 0x40/255)
    static let red = Color(red: 0xFF/255, green: 0x69/255, blue: 0x61/255)
    static let separator = Color.white.opacity(0.35)
    static let pad: CGFloat = 16
}
