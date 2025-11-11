import { DitherAlgorithm } from "./base"
import { rgbToCmyk, cmykToRgb } from "../utils/color-utils"

export class CMYKHalftoneDither extends DitherAlgorithm {
  private angles = [15, 75, 0, 45] // C, M, Y, K angles

  process(data: Uint8ClampedArray): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data.length)
    const dotSize = Math.max(3, this.params.dotSize)

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3]

      const [pr, pg, pb, pa] = this.processPixelColor(r, g, b, a)
      const pixelIndex = i / 4
      const x = pixelIndex % this.width
      const y = Math.floor(pixelIndex / this.width)

      const cmyk = rgbToCmyk(pr, pg, pb)

      // Apply halftone to each channel
      const c = this.applyHalftone(x, y, cmyk.c, dotSize, 0)
      const m = this.applyHalftone(x, y, cmyk.m, dotSize, 1)
      const y_val = this.applyHalftone(x, y, cmyk.y, dotSize, 2)
      const k = this.applyHalftone(x, y, cmyk.k, dotSize, 3)

      const rgb = cmykToRgb(c, m, y_val, k)

      result[i] = rgb.r
      result[i + 1] = rgb.g
      result[i + 2] = rgb.b
      result[i + 3] = pa
    }

    return result
  }

  private applyHalftone(x: number, y: number, intensity: number, dotSize: number, channelIndex: number): number {
    const angle = (this.angles[channelIndex] * Math.PI) / 180
    const rotX = x * Math.cos(angle) - y * Math.sin(angle)
    const rotY = x * Math.sin(angle) + y * Math.cos(angle)

    const cellX = Math.floor(rotX / dotSize)
    const cellY = Math.floor(rotY / dotSize)
    const localX = rotX % dotSize
    const localY = rotY % dotSize

    const distance = Math.sqrt(Math.pow(localX - dotSize / 2, 2) + Math.pow(localY - dotSize / 2, 2))
    const maxDistance = Math.sqrt(2 * (dotSize / 2) ** 2)
    const normalized = (distance / maxDistance) * (1 - intensity)

    return normalized > 0.5 ? 1 : 0
  }
}
