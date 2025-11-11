import { DitherAlgorithm } from "./base"

export class FloydSteinbergDither extends DitherAlgorithm {
  process(data: Uint8ClampedArray): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data)
    const errBuffer = new Float32Array(this.width * 4)

    for (let y = 0; y < this.height; y++) {
      // Clear error buffer at start of row
      errBuffer.fill(0)

      for (let x = 0; x < this.width; x++) {
        const idx = (y * this.width + x) * 4

        let r = result[idx]
        let g = result[idx + 1]
        let b = result[idx + 2]
        const a = result[idx + 3]

        // Apply propagated error
        r += errBuffer[x * 4]
        g += errBuffer[x * 4 + 1]
        b += errBuffer[x * 4 + 2]

        const [pr, pg, pb, pa] = this.processPixelColor(r, g, b, a)

        // Determine output
        const gray = Math.max(pr, pg, pb)
        const output = gray > 127 ? 255 : 0
        const error = gray - output

        result[idx] = output
        result[idx + 1] = output
        result[idx + 2] = output
        result[idx + 3] = pa

        // Distribute error (Floyd-Steinberg weights)
        if (x + 1 < this.width) {
          errBuffer[(x + 1) * 4] += (error * 7) / 16
          errBuffer[(x + 1) * 4 + 1] += (error * 7) / 16
          errBuffer[(x + 1) * 4 + 2] += (error * 7) / 16
        }

        if (y + 1 < this.height) {
          const nextRowIdx = ((y + 1) * this.width + x) * 4
          if (x > 0) {
            result[nextRowIdx] = Math.min(255, Math.max(0, result[nextRowIdx] + (error * 3) / 16))
            result[nextRowIdx + 1] = Math.min(255, Math.max(0, result[nextRowIdx + 1] + (error * 3) / 16))
            result[nextRowIdx + 2] = Math.min(255, Math.max(0, result[nextRowIdx + 2] + (error * 3) / 16))
          }

          result[nextRowIdx] = Math.min(255, Math.max(0, result[nextRowIdx] + (error * 5) / 16))
          result[nextRowIdx + 1] = Math.min(255, Math.max(0, result[nextRowIdx + 1] + (error * 5) / 16))
          result[nextRowIdx + 2] = Math.min(255, Math.max(0, result[nextRowIdx + 2] + (error * 5) / 16))

          if (x + 1 < this.width) {
            const nextIdx = nextRowIdx + 4
            result[nextIdx] = Math.min(255, Math.max(0, result[nextIdx] + (error * 1) / 16))
            result[nextIdx + 1] = Math.min(255, Math.max(0, result[nextIdx + 1] + (error * 1) / 16))
            result[nextIdx + 2] = Math.min(255, Math.max(0, result[nextIdx + 2] + (error * 1) / 16))
          }
        }
      }
    }

    return result
  }
}
