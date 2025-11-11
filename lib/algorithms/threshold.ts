import { DitherAlgorithm } from "./base"

export class ThresholdDither extends DitherAlgorithm {
  process(data: Uint8ClampedArray): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data.length)
    const threshold = this.params.threshold

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3]

      const [pr, pg, pb, pa] = this.processPixelColor(r, g, b, a)
      const gray = Math.max(pr, pg, pb)
      const output = gray > threshold ? 255 : 0

      result[i] = output
      result[i + 1] = output
      result[i + 2] = output
      result[i + 3] = pa
    }

    return result
  }
}
