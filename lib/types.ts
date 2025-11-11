// Core processing types
export type DitheringMode =
  | "ordered-2x2"
  | "ordered-4x4"
  | "ordered-8x8"
  | "floyd-steinberg"
  | "atkinson"
  | "threshold"
  | "ascii"
  | "halftone"
  | "cmyk-halftone"
  | "blue-noise"

export interface ImageData {
  data: Uint8ClampedArray
  width: number
  height: number
}

export interface ProcessingParams {
  mode: DitheringMode
  threshold: number
  brightness: number
  contrast: number
  colorLevels: number
  matrixSize: number
  dotSize: number
  asciiDensity: number
  asciiFont: "block" | "extended" | "minimal"
  gradientMap: string
  invert: boolean
  grayscale: boolean
  scale: number
  applyToAlpha: boolean
  ditherStrength: number
  intensity: number
}

export interface ProcessedImage {
  canvas: HTMLCanvasElement
  data: Uint8ClampedArray
  width: number
  height: number
  processingTime: number
}

export interface PresetData {
  id: string
  name: string
  description: string
  params: Partial<ProcessingParams>
  thumbnail?: string
  created: number
}

export interface VideoFrame {
  frameIndex: number
  timestamp: number
  data?: Uint8ClampedArray
  width: number
  height: number
}

export interface VideoProcessingState {
  isProcessing: boolean
  currentFrame: number
  totalFrames: number
  progress: number
  fps: number
}

export interface HistogramData {
  r: number[]
  g: number[]
  b: number[]
  l: number[]
}
