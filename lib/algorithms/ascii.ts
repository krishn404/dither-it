import { DitherAlgorithm } from "./base"

const ASCII_CHARS_BLOCK = " ▏▎▍▌▋▊▉█"
const ASCII_CHARS_EXTENDED = " .:-=+*#%@█"
const ASCII_CHARS_MINIMAL = " .:-+=█"

export class ASCIIArtDither extends DitherAlgorithm {
  process(data: Uint8ClampedArray): Uint8ClampedArray {
    // For ASCII art, we return the grayscale data
    // The actual ASCII rendering happens in the canvas component
    const result = new Uint8ClampedArray(data.length)

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3]

      const [pr, pg, pb, pa] = this.processPixelColor(r, g, b, a)
      const gray = Math.max(pr, pg, pb)

      result[i] = gray
      result[i + 1] = gray
      result[i + 2] = gray
      result[i + 3] = pa
    }

    return result
  }

  getASCIIChar(brightness: number): string {
    const chars = this.getASCIICharset()
    const index = Math.floor((brightness / 255) * (chars.length - 1))
    return chars[index]
  }

  private getASCIICharset(): string {
    switch (this.params.asciiFont) {
      case "extended":
        return ASCII_CHARS_EXTENDED
      case "minimal":
        return ASCII_CHARS_MINIMAL
      case "block":
      default:
        return ASCII_CHARS_BLOCK
    }
  }
}
