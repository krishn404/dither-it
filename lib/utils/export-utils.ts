import { canvasToBlob } from "./canvas-utils"

export async function downloadImage(canvas: HTMLCanvasElement, filename: string, scale = 1): Promise<void> {
  const link = document.createElement("a")
  const blob = await canvasToBlob(canvas, "image/png")
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

export function generateFilename(prefix = "dithered", extension = "png"): string {
  const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, "-")
  return `${prefix}_${timestamp}.${extension}`
}

export async function copyToClipboard(canvas: HTMLCanvasElement): Promise<void> {
  const blob = await canvasToBlob(canvas)
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
}

export function getDataURL(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL("image/png")
}
