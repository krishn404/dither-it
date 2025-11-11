import type { ProcessingParams } from "../types"
import {
  rgbToGrayscale,
  adjustBrightness,
  adjustContrast,
  invertColor,
  quantizeColor,
  clamp,
} from "../utils/color-utils"

export abstract class DitherAlgorithm {
  protected params: ProcessingParams
  protected result: Uint8ClampedArray
  protected width: number
  protected height: number

  constructor(params: ProcessingParams, width: number, height: number) {
    this.params = params
    this.width = width
    this.height = height
    this.result = new Uint8ClampedArray(width * height * 4)
  }

  protected getPixel(data: Uint8ClampedArray, x: number, y: number): [number, number, number, number] {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
      return [0, 0, 0, 255]
    }
    const idx = (y * this.width + x) * 4
    return [data[idx], data[idx + 1], data[idx + 2], data[idx + 3]]
  }

  protected setPixel(data: Uint8ClampedArray, x: number, y: number, r: number, g: number, b: number, a = 255): void {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      const idx = (y * this.width + x) * 4
      data[idx] = clamp(r, 0, 255)
      data[idx + 1] = clamp(g, 0, 255)
      data[idx + 2] = clamp(b, 0, 255)
      data[idx + 3] = this.params.applyToAlpha ? a : data[idx + 3]
    }
  }

  protected processPixelColor(r: number, g: number, b: number, a: number): [number, number, number, number] {
    let rr = r,
      gg = g,
      bb = b

    if (this.params.grayscale) {
      const gray = rgbToGrayscale(r, g, b)
      rr = gg = bb = gray
    }

    // Apply brightness and contrast
    let adjusted = adjustBrightness(rr, gg, bb, this.params.brightness)
    adjusted = adjustContrast(adjusted.r, adjusted.g, adjusted.b, this.params.contrast)
    rr = adjusted.r
    gg = adjusted.g
    bb = adjusted.b

    // Apply color quantization
    const quantized = quantizeColor(rr, gg, bb, this.params.colorLevels)
    rr = quantized.r
    gg = quantized.g
    bb = quantized.b

    // Apply invert
    if (this.params.invert) {
      const inverted = invertColor(rr, gg, bb)
      rr = inverted.r
      gg = inverted.g
      bb = inverted.b
    }

    return [rr, gg, bb, a]
  }

  abstract process(data: Uint8ClampedArray): Uint8ClampedArray
}
