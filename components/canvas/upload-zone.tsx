"use client"

import type React from "react"

import { useRef, useState, useCallback } from "react"
import { AlertCircle } from "lucide-react"

interface UploadZoneProps {
  onImageLoaded: (imageData: ImageData) => void
  onVideoLoaded?: (file: File) => void
}

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_FILE_SIZE = 100 * 1024 * 1024 // 100MB

export function UploadZone({ onImageLoaded }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const processImage = useCallback(
    async (file: File) => {
      try {
        setError(null)

        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
          throw new Error(`Unsupported image format: ${file.type}`)
        }

        if (file.size > MAX_FILE_SIZE) {
          throw new Error(`File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`)
        }

        const url = URL.createObjectURL(file)
        const img = new Image()
        img.crossOrigin = "anonymous"

        await new Promise((resolve, reject) => {
          img.onload = resolve
          img.onerror = () => reject(new Error("Failed to load image"))
          img.src = url
        })

        const canvas = document.createElement("canvas")
        canvas.width = img.naturalWidth
        canvas.height = img.naturalHeight

        const ctx = canvas.getContext("2d")!
        ctx.drawImage(img, 0, 0)

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        onImageLoaded(imageData)

        URL.revokeObjectURL(url)
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error"
        setError(message)
        console.error("[krishnx] Image processing error:", err)
      }
    },
    [onImageLoaded],
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)

      const files = Array.from(e.dataTransfer.files)
      const file = files[0]

      if (file && ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        processImage(file)
      } else {
        setError("Unsupported file type")
      }
    },
    [processImage],
  )

  return (
    <div
      className={`relative border-2 border-dashed rounded-sm p-8 transition-colors ${
        isDragging ? "border-foreground bg-foreground/5" : "border-border hover:border-muted-foreground"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        className="hidden"
        onChange={(e) => {
          const file = e.currentTarget.files?.[0]
          if (file) processImage(file)
        }}
      />

      <div className="flex flex-col items-center gap-4 text-center">
        <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Drop Image Here</div>

        <button
          onClick={() => inputRef.current?.click()}
          className="px-3 py-1.5 text-xs border border-border rounded hover:bg-muted transition-colors"
        >
          Browse
        </button>

        <div className="text-xs text-muted-foreground">PNG, JPG, WebP • Up to 100MB</div>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 p-2 bg-destructive/10 border border-destructive rounded text-xs text-destructive">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
