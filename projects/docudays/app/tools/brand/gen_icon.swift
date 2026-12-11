import AppKit

// usage: swift gen_icon.swift <logo.svg> <outDir>
let args = CommandLine.arguments
let svg = URL(fileURLWithPath: args[1])
let out = URL(fileURLWithPath: args[2])
guard let logo = NSImage(contentsOf: svg) else { fatalError("cannot load svg") }
let ratio = logo.size.width / logo.size.height   // 31.951 / 40.911

func png(_ w: Int, _ h: Int, _ draw: (CGRect) -> Void) -> Data {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8,
                               samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
                               colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    rep.size = NSSize(width: w, height: h)
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    NSGraphicsContext.current?.imageInterpolation = .high
    draw(CGRect(x: 0, y: 0, width: w, height: h))
    NSGraphicsContext.restoreGraphicsState()
    return rep.representation(using: .png, properties: [:])!
}

// Іконка 1024×1024: суцільний фон (без прозорості), логотип по центру, ~58% висоти.
let icon = png(1024, 1024) { r in
    NSColor(srgbRed: 0x22/255, green: 0x24/255, blue: 0x26/255, alpha: 1).setFill()
    r.fill()
    let h: CGFloat = 1024 * 0.58, w = h * ratio
    logo.draw(in: CGRect(x: (1024 - w) / 2, y: (1024 - h) / 2, width: w, height: h))
}
try icon.write(to: out.appendingPathComponent("AppIcon-1024.png"))

// Логотип для застосунку: прозорий фон, висота 360 px (≈120 pt @3x).
let lh = 360, lw = Int((CGFloat(lh) * ratio).rounded())
let mark = png(lw, lh) { r in logo.draw(in: r) }
try mark.write(to: out.appendingPathComponent("Logo.png"))
print("ratio \(ratio), logo \(lw)x\(lh)")
