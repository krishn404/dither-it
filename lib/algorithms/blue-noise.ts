import { DitherAlgorithm } from "./base"

export class BlueNoiseDither extends DitherAlgorithm {
  private blueNoiseTexture: number[][]

  constructor(params: any, width: number, height: number) {
    super(params, width, height)
    this.blueNoiseTexture = this.generateBlueNoise(64)
  }

  private generateBlueNoise(size: number): number[][] {
    // Simplified blue noise: generate a 64x64 texture with blue-noise-like properties
    const texture: number[][] = Array(size)
      .fill(null)
      .map(() => Array(size).fill(0))

    // Use a simple Poisson disk sampling approach
    const samples: Array<[number, number]> = []
    const minDistance = 2.5
    const cellSize = minDistance / Math.sqrt(2)

    const gridWidth = Math.ceil(size / cellSize)
    const grid: (typeof samples | null)[][] = Array(gridWidth)
      .fill(null)
      .map(() => Array(gridWidth).fill(null))

    const addSample = (x: number, y: number): boolean => {
      const gridX = Math.floor(x / cellSize)
      const gridY = Math.floor(y / cellSize)

      for (let i = Math.max(0, gridX - 2); i <= Math.min(gridWidth - 1, gridX + 2); i++) {
        for (let j = Math.max(0, gridY - 2); j <= Math.min(gridWidth - 1, gridY + 2); j++) {
          if (grid[i][j]) {
            const [px, py] = grid[i][j]
            if (Math.hypot(x - px, y - py) < minDistance) return false
          }
        }
      }

      samples.push([x, y])
      grid[gridX][gridY] = [x, y]
      return true
    }

    // Generate first sample
    addSample(size / 2, size / 2)

    // Generate remaining samples
    while (samples.length < size * size * 0.1) {
      const idx = Math.floor(Math.random() * samples.length)
      const [sx, sy] = samples[idx]

      for (let i = 0; i < 30; i++) {
        const angle = Math.random() * Math.PI * 2
        const distance = minDistance + Math.random() * minDistance
        const x = sx + distance * Math.cos(angle)
        const y = sy + distance * Math.sin(angle)

        if (x >= 0 && x < size && y >= 0 && y < size) {
          addSample(x, y)
        }
      }
    }

    // Create texture from samples
    samples.forEach(([x, y]) => {
      const tx = Math.floor(x)
      const ty = Math.floor(y)
      if (tx >= 0 && tx < size && ty >= 0 && ty < size) {
        texture[ty][tx] = 1
      }
    })

    return texture
  }

  process(data: Uint8ClampedArray): Uint8ClampedArray {
    const result = new Uint8ClampedArray(data.length)
    const textureSize = this.blueNoiseTexture.length

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3]

      const [pr, pg, pb, pa] = this.processPixelColor(r, g, b, a)
      const pixelIndex = i / 4
      const x = pixelIndex % this.width
      const y = Math.floor(pixelIndex / this.width)

      const tx = x % textureSize
      const ty = y % textureSize
      const noise = this.blueNoiseTexture[ty][tx] * 255

      const gray = Math.max(pr, pg, pb)
      const output = gray > noise ? 255 : 0

      result[i] = output
      result[i + 1] = output
      result[i + 2] = output
      result[i + 3] = pa
    }

    return result
  }
}
