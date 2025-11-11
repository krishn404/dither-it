import { DitherAlgorithm } from "./base"

export class OrderedDither extends DitherAlgorithm {
  private bayerMatrix: number[][]

  constructor(params: any, width: number, height: number) {
    super(params, width, height)
    this.bayerMatrix = this.generateBayerMatrix(params.matrixSize)
  }

  private generateBayerMatrix(size: number): number[][] {
    const validSize = Math.max(2, Math.min(8, size))

    if (validSize === 2) {
      return [
        [0, 2],
        [3, 1],
      ]
    }

    if (validSize === 4) {
      return [
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5],
      ]
    }

    if (validSize === 8) {
      return [
        [0, 32, 8, 40, 2, 34, 10, 42],
        [48, 16, 56, 24, 50, 18, 58, 26],
        [12, 44, 4, 36, 14, 46, 6, 38],
        [60, 28, 52, 20, 62, 30, 54, 22],
        [3, 35, 11, 43, 1, 33, 9, 41],
        [51, 19, 59, 27, 49, 17, 57, 25],
        [15, 47, 7, 39, 13, 45, 5, 37],
        [63, 31, 55, 23, 61, 29, 53, 21],
      ]
    }

    // Default to 4x4
    return [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5],
    ]
  }

  process(data: Uint8ClampedArray): Uint8ClampedArray {
    const matrixSize = this.bayerMatrix.length
    const maxValue = matrixSize * matrixSize
    const result = new Uint8ClampedArray(data.length)

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3]

      const [pr, pg, pb, pa] = this.processPixelColor(r, g, b, a)

      const pixelIndex = i / 4
      const x = pixelIndex % this.width
      const y = Math.floor(pixelIndex / this.width)

      const mx = x % matrixSize
      const my = y % matrixSize
      const threshold = (this.bayerMatrix[my][mx] / maxValue) * 255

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
