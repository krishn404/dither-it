export interface RGB {
  r: number
  g: number
  b: number
  a?: number
}

export interface CMYK {
  c: number
  m: number
  y: number
  k: number
}

export interface HSL {
  h: number
  s: number
  l: number
}

export function rgbToGrayscale(r: number, g: number, b: number): number {
  // Luminance formula: 0.299R + 0.587G + 0.114B
  return Math.round(0.299 * r + 0.587 * g + 0.114 * b)
}

export function rgbToCmyk(r: number, g: number, b: number): CMYK {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255

  const k = 1 - Math.max(rn, gn, bn)
  const c = (1 - rn - k) / (1 - k) || 0
  const m = (1 - gn - k) / (1 - k) || 0
  const y = (1 - bn - k) / (1 - k) || 0

  return { c, m, y, k }
}

export function cmykToRgb(c: number, m: number, y: number, k: number): RGB {
  const r = Math.round(255 * (1 - c) * (1 - k))
  const g = Math.round(255 * (1 - m) * (1 - k))
  const b = Math.round(255 * (1 - y) * (1 - k))
  return { r, g, b }
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255
  g /= 255
  b /= 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 }
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  h = h / 360
  s = s / 100
  l = l / 100

  let r, g, b

  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q

    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function adjustBrightness(r: number, g: number, b: number, factor: number): RGB {
  return {
    r: clamp(r * (1 + factor / 100), 0, 255),
    g: clamp(g * (1 + factor / 100), 0, 255),
    b: clamp(b * (1 + factor / 100), 0, 255),
  }
}

export function adjustContrast(r: number, g: number, b: number, factor: number): RGB {
  const f = (259 * (factor + 255)) / (255 * (259 - factor))
  return {
    r: clamp(f * (r - 128) + 128, 0, 255),
    g: clamp(f * (g - 128) + 128, 0, 255),
    b: clamp(f * (b - 128) + 128, 0, 255),
  }
}

export function invertColor(r: number, g: number, b: number): RGB {
  return {
    r: 255 - r,
    g: 255 - g,
    b: 255 - b,
  }
}

export function quantizeColor(r: number, g: number, b: number, levels: number): RGB {
  const step = 256 / levels
  return {
    r: Math.round(r / step) * step,
    g: Math.round(g / step) * step,
    b: Math.round(b / step) * step,
  }
}
