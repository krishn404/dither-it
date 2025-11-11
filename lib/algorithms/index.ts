import type { ProcessingParams, DitheringMode } from "../types"
import type { DitherAlgorithm } from "./base"
import { OrderedDither } from "./ordered"
import { FloydSteinbergDither } from "./floyd-steinberg"
import { AtkinsonDither } from "./atkinson"
import { ThresholdDither } from "./threshold"
import { ASCIIArtDither } from "./ascii"
import { HalftoneDither } from "./halftone"
import { CMYKHalftoneDither } from "./cmyk-halftone"
import { BlueNoiseDither } from "./blue-noise"

export function createAlgorithm(
  mode: DitheringMode,
  params: ProcessingParams,
  width: number,
  height: number,
): DitherAlgorithm {
  switch (mode) {
    case "ordered-2x2":
    case "ordered-4x4":
    case "ordered-8x8":
      return new OrderedDither(params, width, height)
    case "floyd-steinberg":
      return new FloydSteinbergDither(params, width, height)
    case "atkinson":
      return new AtkinsonDither(params, width, height)
    case "threshold":
      return new ThresholdDither(params, width, height)
    case "ascii":
      return new ASCIIArtDither(params, width, height)
    case "halftone":
      return new HalftoneDither(params, width, height)
    case "cmyk-halftone":
      return new CMYKHalftoneDither(params, width, height)
    case "blue-noise":
      return new BlueNoiseDither(params, width, height)
    default:
      return new ThresholdDither(params, width, height)
  }
}

export function processImage(
  imageData: Uint8ClampedArray,
  width: number,
  height: number,
  params: ProcessingParams,
): Uint8ClampedArray {
  const algorithm = createAlgorithm(params.mode, params, width, height)
  return algorithm.process(imageData)
}
