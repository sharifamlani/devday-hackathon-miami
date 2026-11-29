import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

let size = 1024
let space = CGColorSpace(name: CGColorSpace.sRGB)!
let canvas = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8,
                       bytesPerRow: size * 4, space: space,
                       bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
func color(_ hex: UInt32, alpha: CGFloat = 1) -> CGColor {
    CGColor(srgbRed: CGFloat((hex >> 16) & 255) / 255,
            green: CGFloat((hex >> 8) & 255) / 255,
            blue: CGFloat(hex & 255) / 255, alpha: alpha)
}

let tile = CGRect(x: 96, y: 96, width: 832, height: 832)
let shape = CGPath(roundedRect: tile, cornerWidth: 196, cornerHeight: 196, transform: nil)
canvas.saveGState()
canvas.setFillColor(color(0x202320))
canvas.setShadow(offset: CGSize(width: 0, height: -12), blur: 30, color: color(0x121500, alpha: 0.30))
canvas.addPath(shape)
canvas.fillPath()
canvas.restoreGState()

canvas.saveGState()
canvas.addPath(shape)
canvas.clip()
let gradient = CGGradient(colorsSpace: space, colors: [color(0x343832), color(0x191C1A)] as CFArray, locations: [0, 1])!
canvas.drawLinearGradient(gradient, start: CGPoint(x: 230, y: 928), end: CGPoint(x: 800, y: 102), options: [])
canvas.restoreGState()

canvas.setStrokeColor(color(0xFFFFFF, alpha: 0.10))
canvas.setLineWidth(3)
canvas.addPath(CGPath(roundedRect: tile.insetBy(dx: 2, dy: 2), cornerWidth: 194, cornerHeight: 194, transform: nil))
canvas.strokePath()

// Gatherly's mark is a rounded lowercase “g” with a small green accent.
canvas.setStrokeColor(color(0xF4D84F))
canvas.setLineWidth(88)
canvas.setLineCap(.round)
canvas.strokeEllipse(in: CGRect(x: 340, y: 443, width: 307, height: 286))
let tail = CGMutablePath()
tail.move(to: CGPoint(x: 647, y: 685))
tail.addLine(to: CGPoint(x: 647, y: 408))
tail.addCurve(to: CGPoint(x: 378, y: 296), control1: CGPoint(x: 647, y: 278),
              control2: CGPoint(x: 508, y: 234))
canvas.addPath(tail)
canvas.strokePath()

canvas.setFillColor(color(0xC9D381))
canvas.fillEllipse(in: CGRect(x: 699, y: 716, width: 78, height: 78))

let output = URL(fileURLWithPath: CommandLine.arguments[1])
let destination = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(destination, canvas.makeImage()!, nil)
guard CGImageDestinationFinalize(destination) else {
    fatalError("Could not write the Gatherly icon.")
}
