import { DitherAlgorithm } from "./base"

export class HalftoneDither extends DitherAlgorithm {
  process(data: Uint8ClampedArray): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data.length)
    const dotSize = Math.max(2, this.params.dotSize)

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3]

      const [pr, pg, pb, pa] = this.processPixelColor(r, g, b, a)
      const pixelIndex = i / 4
      const x = pixelIndex % this.width
      const y = Math.floor(pixelIndex / this.width)

      const cellX = Math.floor(x / dotSize)
      const cellY = Math.floor(y / dotSize)
      const localX = x % dotSize
      const localY = y % dotSize

      const gray = Math.max(pr, pg, pb)
      const intensity = (gray / 255) * (dotSize * dotSize)

      const distance = Math.sqrt(Math.pow(localX - dotSize / 2, 2) + Math.pow(localY - dotSize / 2, 2))
      const maxDistance = Math.sqrt(2 * (dotSize / 2) ** 2)
      const normalized = distance / maxDistance

      const output = intensity > (dotSize * dotSize * (1 - normalized)) / 2 ? 0 : 255

      result[i] = output
      result[i + 1] = output
      result[i + 2] = output
      result[i + 3] = pa
    }

    return result
  }
}
