import { DitherAlgorithm } from "./base"

export class AtkinsonDither extends DitherAlgorithm {
  process(data: Uint8ClampedArray): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data)

    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const idx = (y * this.width + x) * 4

        const r = result[idx]
        const g = result[idx + 1]
        const b = result[idx + 2]
        const a = result[idx + 3]

        const [pr, pg, pb, pa] = this.processPixelColor(r, g, b, a)
        const gray = Math.max(pr, pg, pb)
        const output = gray > 127 ? 255 : 0
        const error = gray - output

        result[idx] = output
        result[idx + 1] = output
        result[idx + 2] = output
        result[idx + 3] = pa

        // Atkinson dithering distribution
        const errorDiv = error / 8

        // Right
        if (x + 1 < this.width) {
          const nextIdx = idx + 4
          result[nextIdx] = Math.min(255, Math.max(0, result[nextIdx] + errorDiv))
          result[nextIdx + 1] = Math.min(255, Math.max(0, result[nextIdx + 1] + errorDiv))
          result[nextIdx + 2] = Math.min(255, Math.max(0, result[nextIdx + 2] + errorDiv))
        }

        // Right 2
        if (x + 2 < this.width) {
          const nextIdx = idx + 8
          result[nextIdx] = Math.min(255, Math.max(0, result[nextIdx] + errorDiv))
          result[nextIdx + 1] = Math.min(255, Math.max(0, result[nextIdx + 1] + errorDiv))
          result[nextIdx + 2] = Math.min(255, Math.max(0, result[nextIdx + 2] + errorDiv))
        }

        if (y + 1 < this.height) {
          // Below left
          if (x > 0) {
            const belowIdx = ((y + 1) * this.width + x - 1) * 4
            result[belowIdx] = Math.min(255, Math.max(0, result[belowIdx] + errorDiv))
            result[belowIdx + 1] = Math.min(255, Math.max(0, result[belowIdx + 1] + errorDiv))
            result[belowIdx + 2] = Math.min(255, Math.max(0, result[belowIdx + 2] + errorDiv))
          }

          // Below
          const belowIdx = ((y + 1) * this.width + x) * 4
          result[belowIdx] = Math.min(255, Math.max(0, result[belowIdx] + errorDiv))
          result[belowIdx + 1] = Math.min(255, Math.max(0, result[belowIdx + 1] + errorDiv))
          result[belowIdx + 2] = Math.min(255, Math.max(0, result[belowIdx + 2] + errorDiv))

          // Below right
          if (x + 1 < this.width) {
            const belowRIdx = ((y + 1) * this.width + x + 1) * 4
            result[belowRIdx] = Math.min(255, Math.max(0, result[belowRIdx] + errorDiv))
            result[belowRIdx + 1] = Math.min(255, Math.max(0, result[belowRIdx + 1] + errorDiv))
            result[belowRIdx + 2] = Math.min(255, Math.max(0, result[belowRIdx + 2] + errorDiv))
          }
        }

        if (y + 2 < this.height) {
          const belowIdx = ((y + 2) * this.width + x) * 4
          result[belowIdx] = Math.min(255, Math.max(0, result[belowIdx] + errorDiv))
          result[belowIdx + 1] = Math.min(255, Math.max(0, result[belowIdx + 1] + errorDiv))
          result[belowIdx + 2] = Math.min(255, Math.max(0, result[belowIdx + 2] + errorDiv))
        }
      }
    }

    return result
  }
}
