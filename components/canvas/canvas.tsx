"use client"

import type React from "react"
import { useEffect, useRef, useCallback, useState } from "react"
import type { CanvasState } from "../dither-studio"
import { processImage } from "@/lib/algorithms"
import { imageDataToCanvas, scaleCanvas } from "@/lib/utils/canvas-utils"

interface CanvasProps {
  canvasState: CanvasState
  onProcessedCanvas: (canvas: HTMLCanvasElement) => void
  zoom: number
  panX: number
  panY: number
  showBeforeAfter: boolean
  beforeAfterPos: number
  onBeforeAfterPosChange: (pos: number) => void
  onPanChange: (x: number, y: number) => void
}

export function Canvas({
  canvasState,
  onProcessedCanvas,
  zoom,
  panX,
  panY,
  showBeforeAfter,
  beforeAfterPos,
  onBeforeAfterPosChange,
  onPanChange,
}: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const processingTimeoutRef = useRef<NodeJS.Timeout>()

  const [processingDebounce, setProcessingDebounce] = useState(false)

  // Process image when state changes
  useEffect(() => {
    if (!canvasState.originalImageData || !canvasRef.current) return

    // Clear existing timeout to debounce rapid changes
    if (processingTimeoutRef.current) {
      clearTimeout(processingTimeoutRef.current)
    }

    setProcessingDebounce(true)

    processingTimeoutRef.current = setTimeout(() => {
      setIsProcessing(true)
      const startTime = performance.now()

      try {
        const imageData = new Uint8ClampedArray(canvasState.originalImageData!.data)
        const width = canvasState.originalImageData!.width
        const height = canvasState.originalImageData!.height

        const processed = processImage(imageData, width, height, canvasState.params)

        const processedImageData: ImageData = {
          data: processed,
          width,
          height,
        }

        const processedCanvas = imageDataToCanvas(processedImageData)
        const scaledCanvas = scaleCanvas(processedCanvas, canvasState.params.scale)

        onProcessedCanvas(scaledCanvas)

        // Render to canvas with GPU acceleration via requestAnimationFrame
        if (canvasRef.current) {
          const ctx = canvasRef.current.getContext("2d", { alpha: true })!
          ctx.canvas.width = scaledCanvas.width
          ctx.canvas.height = scaledCanvas.height
          ctx.drawImage(scaledCanvas, 0, 0)
        }

        const endTime = performance.now()
        console.log(`[krishnx] Processing time: ${(endTime - startTime).toFixed(2)}ms`)
      } catch (error) {
        console.error("[krishnx] Processing error:", error)
      } finally {
        setIsProcessing(false)
        setProcessingDebounce(false)
      }
    }, 50) // Debounce 50ms for smooth real-time updates

    return () => {
      if (processingTimeoutRef.current) clearTimeout(processingTimeoutRef.current)
    }
  }, [canvasState, onProcessedCanvas])

  // Handle mouse events for before/after slider
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (showBeforeAfter && containerRef.current && canvasRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        const x = e.clientX - rect.left
        const percentage = (x / rect.width) * 100
        onBeforeAfterPosChange(Math.max(0, Math.min(100, percentage)))
      }
    },
    [showBeforeAfter, onBeforeAfterPosChange],
  )

  const handleMouseDown = useCallback(() => {
    if (showBeforeAfter) {
      containerRef.current?.classList.add("cursor-col-resize")
    }
  }, [showBeforeAfter])

  const handleMouseUp = useCallback(() => {
    containerRef.current?.classList.remove("cursor-col-resize")
  }, [])

  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    // Zoom with Ctrl/Cmd
    if (e.ctrlKey || e.metaKey) {
      const delta = e.deltaY > 0 ? -5 : 5
      // Emit zoom change - handled by parent
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center bg-background overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      style={{
        cursor: showBeforeAfter ? "col-resize" : "grab",
      }}
    >
      <div
        style={{
          transform: `scale(${zoom / 100}) translate(${panX}px, ${panY}px)`,
          transformOrigin: "top left",
          transition: "none", // GPU acceleration without transition lag
        }}
      >
        <canvas
          ref={canvasRef}
          className="block bg-black"
          style={{
            opacity: isProcessing || processingDebounce ? 0.6 : 1,
            transition: "opacity 0.1s ease-out",
            willChange: "opacity",
            imageRendering: "pixelated", // Crisp pixel rendering
          }}
        />
      </div>

      {/* Before/After overlay */}
      {showBeforeAfter && canvasState.originalImageData && (
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 left-0 bottom-0 bg-muted/20"
            style={{
              width: `${beforeAfterPos}%`,
              transition: "width 0.02s ease-out",
            }}
          />
          <div
            className="absolute top-0 bottom-0 w-1 bg-foreground/80"
            style={{
              left: `${beforeAfterPos}%`,
              boxShadow: "0 0 4px rgba(0,0,0,0.5)",
              transition: "left 0.02s ease-out",
            }}
          />
        </div>
      )}

      {(isProcessing || processingDebounce) && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/40 pointer-events-none backdrop-blur-sm">
          <div className="text-xs text-muted-foreground font-mono tracking-widest">Processing...</div>
        </div>
      )}
    </div>
  )
}
