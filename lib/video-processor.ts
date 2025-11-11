import { processImage } from "./algorithms"
import type { ProcessingParams, VideoProcessingState } from "./types"
import { imageDataToCanvas } from "./utils/canvas-utils"

export class VideoProcessor {
  private videoElement: HTMLVideoElement
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private totalFrames = 0
  private fps = 30
  private isProcessing = false

  constructor() {
    this.videoElement = document.createElement("video")
    this.canvas = document.createElement("canvas")
    this.ctx = this.canvas.getContext("2d")!
  }

  async loadVideo(file: File): Promise<{
    duration: number
    fps: number
    width: number
    height: number
  }> {
    const url = URL.createObjectURL(file)

    return new Promise((resolve, reject) => {
      const onLoadedMetadata = () => {
        const duration = this.videoElement.duration
        this.totalFrames = Math.ceil(duration * this.fps)

        this.videoElement.removeEventListener("loadedmetadata", onLoadedMetadata)

        resolve({
          duration,
          fps: this.fps,
          width: this.videoElement.videoWidth,
          height: this.videoElement.videoHeight,
        })
      }

      const onError = () => {
        this.videoElement.removeEventListener("error", onError)
        reject(new Error("Failed to load video"))
      }

      this.videoElement.addEventListener("loadedmetadata", onLoadedMetadata)
      this.videoElement.addEventListener("error", onError)
      this.videoElement.src = url
      this.videoElement.load()
    })
  }

  async extractFrame(timeInSeconds: number): Promise<ImageData> {
    return new Promise((resolve, reject) => {
      const onSeeked = () => {
        this.videoElement.removeEventListener("seeked", onSeeked)

        try {
          this.canvas.width = this.videoElement.videoWidth
          this.canvas.height = this.videoElement.videoHeight

          this.ctx.drawImage(this.videoElement, 0, 0, this.canvas.width, this.canvas.height)

          const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height)

          resolve(imageData)
        } catch (error) {
          reject(error)
        }
      }

      const onError = () => {
        this.videoElement.removeEventListener("error", onError)
        reject(new Error("Failed to extract frame"))
      }

      this.videoElement.addEventListener("seeked", onSeeked)
      this.videoElement.addEventListener("error", onError)
      this.videoElement.currentTime = timeInSeconds
    })
  }

  async processFrameRange(
    startFrame: number,
    endFrame: number,
    params: ProcessingParams,
    onProgress?: (state: VideoProcessingState) => void,
  ): Promise<HTMLCanvasElement[]> {
    const frames: HTMLCanvasElement[] = []
    const totalFrames = endFrame - startFrame + 1

    this.isProcessing = true

    try {
      for (let i = startFrame; i <= endFrame; i++) {
        if (!this.isProcessing) break

        const timeInSeconds = i / this.fps
        const imageData = await this.extractFrame(timeInSeconds)

        // Process frame
        const processed = processImage(imageData.data, imageData.width, imageData.height, params)

        const processedImageData: ImageData = {
          data: processed,
          width: imageData.width,
          height: imageData.height,
        }

        const canvas = imageDataToCanvas(processedImageData)
        frames.push(canvas)

        const progress = ((i - startFrame + 1) / totalFrames) * 100
        onProgress?.({
          isProcessing: true,
          currentFrame: i,
          totalFrames: endFrame + 1,
          progress,
          fps: this.fps,
        })
      }
    } finally {
      this.isProcessing = false
    }

    return frames
  }

  stop(): void {
    this.isProcessing = false
    this.videoElement.pause()
    URL.revokeObjectURL(this.videoElement.src)
  }

  setFps(fps: number): void {
    this.fps = Math.max(1, Math.min(60, fps))
    this.totalFrames = this.videoElement.duration ? Math.ceil(this.videoElement.duration * this.fps) : 0
  }

  getTotalFrames(): number {
    return this.totalFrames
  }

  getFps(): number {
    return this.fps
  }
}
