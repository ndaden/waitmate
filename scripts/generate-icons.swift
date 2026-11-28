import AppKit
import CoreGraphics
import Foundation

func color(_ hex: UInt32, alpha: CGFloat = 1.0) -> NSColor {
    let r = CGFloat((hex >> 16) & 0xFF) / 255.0
    let g = CGFloat((hex >> 8) & 0xFF) / 255.0
    let b = CGFloat(hex & 0xFF) / 255.0
    return NSColor(srgbRed: r, green: g, blue: b, alpha: alpha)
}

func renderPNG(width: Int, height: Int, to path: String, draw: (CGContext) -> Void) throws {
    guard let rep = NSBitmapImageRep(
        bitmapDataPlanes: nil,
        pixelsWide: width,
        pixelsHigh: height,
        bitsPerSample: 8,
        samplesPerPixel: 4,
        hasAlpha: true,
        isPlanar: false,
        colorSpaceName: .deviceRGB,
        bytesPerRow: 0,
        bitsPerPixel: 0
    ) else {
        throw NSError(domain: "IconGen", code: 1, userInfo: nil)
    }
    rep.size = NSSize(width: width, height: height)

    NSGraphicsContext.saveGraphicsState()
    guard let nsCtx = NSGraphicsContext(bitmapImageRep: rep) else {
        throw NSError(domain: "IconGen", code: 2, userInfo: nil)
    }
    NSGraphicsContext.current = nsCtx
    let cg = nsCtx.cgContext
    cg.setAllowsAntialiasing(true)
    cg.setShouldAntialias(true)

    // Flip to top-left origin for intuitive SVG-matching coordinates
    cg.translateBy(x: 0, y: CGFloat(height))
    cg.scaleBy(x: 1, y: -1)

    draw(cg)
    NSGraphicsContext.restoreGraphicsState()

    guard let png = rep.representation(using: .png, properties: [:]) else {
        throw NSError(domain: "IconGen", code: 3, userInfo: nil)
    }
    try png.write(to: URL(fileURLWithPath: path))
}

func fillRoundedRect(_ cg: CGContext, x: CGFloat, y: CGFloat, w: CGFloat, h: CGFloat, r: CGFloat, fill: NSColor, stroke: NSColor? = nil, lineWidth: CGFloat = 0) {
    let path = CGPath(roundedRect: CGRect(x: x, y: y, width: w, height: h), cornerWidth: r, cornerHeight: r, transform: nil)
    cg.addPath(path)
    cg.setFillColor(fill.cgColor)
    cg.fillPath()
    if let s = stroke, lineWidth > 0 {
        cg.addPath(path)
        cg.setStrokeColor(s.cgColor)
        cg.setLineWidth(lineWidth)
        cg.strokePath()
    }
}

// 1. Generate 1024x1024 App Icon (Apple HIG 824x824 squircle centered at 100,100)
try renderPNG(width: 1024, height: 1024, to: "assets/icon.png") { cg in
    let sqRect = CGRect(x: 100, y: 100, width: 824, height: 824)
    let sqPath = CGPath(roundedRect: sqRect, cornerWidth: 185, cornerHeight: 185, transform: nil)

    cg.saveGState()
    cg.addPath(sqPath)
    cg.clip()
    let colors = [color(0x28273C).cgColor, color(0x11111B).cgColor] as CFArray
    let space = CGColorSpaceCreateDeviceRGB()
    if let grad = CGGradient(colorsSpace: space, colors: colors, locations: [0.0, 1.0]) {
        cg.drawLinearGradient(grad, start: CGPoint(x: 200, y: 100), end: CGPoint(x: 824, y: 924), options: [])
    }
    cg.restoreGState()

    cg.addPath(sqPath)
    cg.setStrokeColor(color(0x45475A).cgColor)
    cg.setLineWidth(12)
    cg.strokePath()

    // Scale 84x84 Bit coordinate system into centered 640x640 box
    cg.saveGState()
    cg.translateBy(x: 192, y: 196)
    let s: CGFloat = 640.0 / 84.0
    cg.scaleBy(x: s, y: s)

    // Lo-Fi Headband
    let band = CGMutablePath()
    band.move(to: CGPoint(x: 13, y: 41))
    band.addLine(to: CGPoint(x: 13, y: 32))
    band.addCurve(to: CGPoint(x: 42, y: 11), control1: CGPoint(x: 13, y: 17), control2: CGPoint(x: 24, y: 11))
    band.addCurve(to: CGPoint(x: 71, y: 32), control1: CGPoint(x: 60, y: 11), control2: CGPoint(x: 71, y: 17))
    band.addLine(to: CGPoint(x: 71, y: 41))
    cg.addPath(band)
    cg.setStrokeColor(color(0xCBA6F7).cgColor)
    cg.setLineWidth(3.8)
    cg.setLineCap(.round)
    cg.strokePath()

    // Status LED
    cg.setFillColor(color(0xA6E3A1).cgColor)
    cg.fillEllipse(in: CGRect(x: 53, y: 14, width: 6, height: 6))

    // CRT Body
    fillRoundedRect(cg, x: 16, y: 19, w: 52, h: 47, r: 14, fill: color(0x313244), stroke: color(0x89DCEB), lineWidth: 2.2)

    // Earcups
    fillRoundedRect(cg, x: 9, y: 34, w: 8, h: 17, r: 4, fill: color(0xF38BA8), stroke: color(0x181825), lineWidth: 1.5)
    fillRoundedRect(cg, x: 67, y: 34, w: 8, h: 17, r: 4, fill: color(0xF38BA8), stroke: color(0x181825), lineWidth: 1.5)

    // Inner Screen
    fillRoundedRect(cg, x: 22, y: 25, w: 40, h: 28, r: 8, fill: color(0x11111B), stroke: color(0x181825), lineWidth: 1.5)

    // Mini Keycaps
    fillRoundedRect(cg, x: 25, y: 57, w: 10, h: 4, r: 2, fill: color(0xFAB387))
    cg.setFillColor(color(0xA6E3A1).cgColor)
    cg.fillEllipse(in: CGRect(x: 50.8, y: 56.8, width: 4.4, height: 4.4))
    cg.setFillColor(color(0x89DCEB).cgColor)
    cg.fillEllipse(in: CGRect(x: 56.8, y: 56.8, width: 4.4, height: 4.4))

    // Eyes + Highlights
    fillRoundedRect(cg, x: 30, y: 33.5, w: 6.2, h: 8.5, r: 3.1, fill: color(0x89DCEB))
    fillRoundedRect(cg, x: 47.8, y: 33.5, w: 6.2, h: 8.5, r: 3.1, fill: color(0x89DCEB))
    cg.setFillColor(NSColor.white.cgColor)
    cg.fillEllipse(in: CGRect(x: 32.6, y: 34.8, width: 2.6, height: 2.6))
    cg.fillEllipse(in: CGRect(x: 50.4, y: 34.8, width: 2.6, height: 2.6))

    // Cheeks
    cg.setFillColor(color(0xF38BA8, alpha: 0.6).cgColor)
    cg.fillEllipse(in: CGRect(x: 24.5, y: 42, width: 5, height: 2.8))
    cg.fillEllipse(in: CGRect(x: 54.5, y: 42, width: 5, height: 2.8))

    // Cute Smile
    let smile = CGMutablePath()
    smile.move(to: CGPoint(x: 38.5, y: 44))
    smile.addQuadCurve(to: CGPoint(x: 45.5, y: 44), control: CGPoint(x: 42, y: 47.2))
    cg.addPath(smile)
    cg.setStrokeColor(color(0xCBA6F7).cgColor)
    cg.setLineWidth(2.2)
    cg.setLineCap(.round)
    cg.strokePath()

    cg.restoreGState()
}

// 2. Generate Monochrome Black+Alpha macOS Menu Bar Template Icons (44x44 @2x and 22x22 @1x)
func drawTrayTemplate(size: Int, to path: String) throws {
    try renderPNG(width: size, height: size, to: path) { cg in
        let s = CGFloat(size) / 24.0
        cg.scaleBy(x: s, y: s)
        let black = NSColor.black

        // Headband arc
        let arc = CGMutablePath()
        arc.move(to: CGPoint(x: 3.2, y: 12.5))
        arc.addLine(to: CGPoint(x: 3.2, y: 10.2))
        arc.addCurve(to: CGPoint(x: 12.0, y: 3.5), control1: CGPoint(x: 3.2, y: 5.8), control2: CGPoint(x: 6.8, y: 3.5))
        arc.addCurve(to: CGPoint(x: 20.8, y: 10.2), control1: CGPoint(x: 17.2, y: 3.5), control2: CGPoint(x: 20.8, y: 5.8))
        arc.addLine(to: CGPoint(x: 20.8, y: 12.5))
        cg.addPath(arc)
        cg.setStrokeColor(black.cgColor)
        cg.setLineWidth(1.9)
        cg.setLineCap(.round)
        cg.strokePath()

        // Earcups
        fillRoundedRect(cg, x: 1.6, y: 10.5, w: 2.6, h: 5.5, r: 1.3, fill: black)
        fillRoundedRect(cg, x: 19.8, y: 10.5, w: 2.6, h: 5.5, r: 1.3, fill: black)

        // CRT Frame Outline
        let crt = CGPath(roundedRect: CGRect(x: 4.5, y: 6.8, width: 15.0, height: 13.0), cornerWidth: 4.0, cornerHeight: 4.0, transform: nil)
        cg.addPath(crt)
        cg.setStrokeColor(black.cgColor)
        cg.setLineWidth(1.9)
        cg.strokePath()

        // Two Rounded Eyes
        fillRoundedRect(cg, x: 8.2, y: 11.0, w: 2.3, h: 3.8, r: 1.15, fill: black)
        fillRoundedRect(cg, x: 13.5, y: 11.0, w: 2.3, h: 3.8, r: 1.15, fill: black)
    }
}

try drawTrayTemplate(size: 44, to: "src-tauri/icons/tray-icon.png")
try drawTrayTemplate(size: 22, to: "src-tauri/icons/tray-icon@1x.png")
print("Generated assets/icon.png and tray template icons successfully.")
