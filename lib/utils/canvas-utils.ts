import type { ImageData } from "../types"

export function canvasToImageData(canvas: HTMLCanvasElement): ImageData {
  const ctx = canvas.getContext("2d")!
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  return {
    data: imageData.data,
    width: canvas.width,
    height: canvas.height,
  }
}

export function imageDataToCanvas(imageData: ImageData): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = imageData.width
  canvas.height = imageData.height
  const ctx = canvas.getContext("2d")!
  const imgData = ctx.createImageData(imageData.width, imageData.height)
  imgData.data.set(imageData.data)
  ctx.putImageData(imgData, 0, 0)
  return canvas
}

export function scaleCanvas(canvas: HTMLCanvasElement, scale: number): HTMLCanvasElement {
  const newCanvas = document.createElement("canvas")
  newCanvas.width = Math.round(canvas.width * scale)
  newCanvas.height = Math.round(canvas.height * scale)

  const ctx = newCanvas.getContext("2d")!
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, newCanvas.width, newCanvas.height)

  return newCanvas
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: "image/png" | "image/jpeg" = "image/png",
  quality = 0.95,
): Promise<Blob> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob!), type, quality)
  })
}

export function getCanvasContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) throw new Error("Failed to get canvas context")
  return ctx
}

export function clearCanvas(canvas: HTMLCanvasElement): void {
  const ctx = getCanvasContext(canvas)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
}
