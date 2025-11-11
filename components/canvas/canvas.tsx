"use client"

import type React from "react"
import { useEffect, useRef, useCallback, useState } from "react"
import type { CanvasState } from "../dither-studio"
import type { ImageData as AppImageData } from "@/lib/types"
import { GPURenderer } from "@/lib/render/gpu-renderer"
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
  const processingTimeoutRef = useRef<number | undefined>(undefined)

  const [processingDebounce, setProcessingDebounce] = useState(false)
  const [showProcessingUI, setShowProcessingUI] = useState(false)
  const prevOriginalRef = useRef<ImageData | null>(null)
  const prevModeRef = useRef(canvasState.mode)
  const prevParamsRef = useRef(canvasState.params)
  const gpuRef = useRef<GPURenderer | null>(null)
  const [shaderSource, setShaderSource] = useState<string | null>(null)

  // Process image when state changes
  useEffect(() => {
    if (!canvasState.originalImageData || !canvasRef.current) return

    const didOriginalChange = canvasState.originalImageData !== prevOriginalRef.current
    const didModeChange = canvasState.mode !== prevModeRef.current
    const didParamsChange = JSON.stringify(canvasState.params) !== JSON.stringify(prevParamsRef.current)

    // If a new image was loaded and no algorithm/params changed yet, show the original in full color once
    if (didOriginalChange && !didModeChange && !didParamsChange) {
      try {
        const originalCanvas = imageDataToCanvas(canvasState.originalImageData)
        const scaledOriginal = scaleCanvas(originalCanvas, canvasState.params.scale)
        const ctx = canvasRef.current.getContext("2d", { alpha: true })!
        ctx.canvas.width = scaledOriginal.width
        ctx.canvas.height = scaledOriginal.height
        ctx.drawImage(scaledOriginal, 0, 0)
      } catch {
        // no-op: if anything fails, we still proceed to processing below
      }
      // Update trackers and skip this processing pass
      prevOriginalRef.current = canvasState.originalImageData
      prevModeRef.current = canvasState.mode
      prevParamsRef.current = canvasState.params
      return
    }

    // Clear existing timeout to debounce rapid changes
    if (processingTimeoutRef.current) {
      clearTimeout(processingTimeoutRef.current)
    }

    setProcessingDebounce(true)

    processingTimeoutRef.current = window.setTimeout(() => {
      setIsProcessing(true)
      const startTime = performance.now()

      try {
        const imageData = canvasState.originalImageData!.data
        const width = canvasState.originalImageData!.width
        const height = canvasState.originalImageData!.height

        if (shaderSource && canvasRef.current) {
          if (!gpuRef.current) {
            gpuRef.current = new GPURenderer(canvasRef.current)
          }
          const gpu = gpuRef.current
          gpu.loadImageData({ data: imageData, width, height } as any)
          gpu.setProgramFromFragment(shaderSource)
          const uniforms: any[] = []
          Object.entries(canvasState.params as any).forEach(([key, val]) => {
            if (typeof val === "number") uniforms.push({ name: key, type: "1f", value: val })
          })
          gpu.render(uniforms)
        } else {
          const paramsForProcessing = { ...canvasState.params, mode: canvasState.mode }
          const processed = processImage(imageData, width, height, paramsForProcessing) as unknown as Uint8ClampedArray
          const processedImageData: AppImageData = { data: processed, width, height }
          const processedCanvas = imageDataToCanvas(processedImageData)
          const scaledCanvas = scaleCanvas(processedCanvas, canvasState.params.scale)
          onProcessedCanvas(scaledCanvas)
          if (canvasRef.current) {
            const ctx = canvasRef.current.getContext("2d", { alpha: true })!
            ctx.canvas.width = scaledCanvas.width
            ctx.canvas.height = scaledCanvas.height
            ctx.drawImage(scaledCanvas, 0, 0)
          }
        }

        const endTime = performance.now()
        console.log(`[krishnx] Processing time: ${(endTime - startTime).toFixed(2)}ms`)
      } catch (error) {
        console.error("[krishnx] Processing error:", error)
      } finally {
        setIsProcessing(false)
        setProcessingDebounce(false)
        // Update trackers after a processing cycle
        prevOriginalRef.current = canvasState.originalImageData
        prevModeRef.current = canvasState.mode
        prevParamsRef.current = canvasState.params
      }
    }, 50) // Debounce 50ms for smooth real-time updates

    return () => {
      if (processingTimeoutRef.current) clearTimeout(processingTimeoutRef.current)
    }
  }, [canvasState, onProcessedCanvas])

  // Load shader source by mode
  useEffect(() => {
    let aborted = false
    async function load() {
      try {
        const mode = canvasState.mode
        let path: string | null = null
        if (mode === "threshold") path = "/shaders/threshold.frag"
        else if (mode === "blue-noise") path = "/shaders/blue-noise.frag"
        else if (mode === "ascii") path = "/shaders/ascii.frag"
        else if (mode === "ordered-2x2" || mode === "ordered-4x4" || mode === "ordered-8x8") path = "/shaders/ordered.frag"
        else if (mode === "floyd-steinberg") path = "/shaders/floyd-steinberg.frag"
        else if (mode === "atkinson") path = "/shaders/atkinson.frag"
        else if (mode === "halftone") path = "/shaders/halftone.frag"
        else if (mode === "cmyk-halftone") path = "/shaders/cmyk-halftone.frag"
        if (!path) {
          setShaderSource(null)
          return
        }
        const res = await fetch(path, { cache: "no-store" })
        const text = await res.text()
        if (!aborted) setShaderSource(text)
      } catch {
        if (!aborted) setShaderSource(null)
      }
    }
    load()
    return () => {
      aborted = true
    }
  }, [canvasState.mode])

  // Avoid flashing the processing UI for quick updates
  useEffect(() => {
    let visibilityTimer: ReturnType<typeof setTimeout> | undefined
    const currentlyProcessing = isProcessing || processingDebounce
    if (currentlyProcessing) {
      visibilityTimer = setTimeout(() => {
        setShowProcessingUI(true)
      }, 150)
    } else {
      setShowProcessingUI(false)
    }
    return () => {
      if (visibilityTimer) clearTimeout(visibilityTimer)
    }
  }, [isProcessing, processingDebounce])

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

      {showProcessingUI && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/40 pointer-events-none backdrop-blur-sm">
          <div className="text-xs text-muted-foreground font-mono tracking-widest">Processing...</div>
        </div>
      )}
    </div>
  )
}
