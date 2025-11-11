"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Canvas } from "./canvas/canvas"
import { FloatingController } from "./floating-controller"
import { HelpModal } from "./help-modal"
import type { ProcessingParams, DitheringMode } from "@/lib/types"
import { HistoryManager } from "@/lib/utils/history"

export interface CanvasState {
  mode: DitheringMode
  params: ProcessingParams
  originalImageData: ImageData | null
  processedCanvas: HTMLCanvasElement | null
}

const DEFAULT_PARAMS: ProcessingParams = {
  mode: "ordered-4x4",
  threshold: 128,
  brightness: 0,
  contrast: 0,
  colorLevels: 256,
  matrixSize: 4,
  dotSize: 4,
  asciiDensity: 1,
  asciiFont: "block",
  gradientMap: "",
  invert: false,
  grayscale: false,
  scale: 1,
  applyToAlpha: false,
  ditherStrength: 1,
  intensity: 1,
}

export function DitherStudio() {
  const [canvasState, setCanvasState] = useState<CanvasState>({
    mode: DEFAULT_PARAMS.mode,
    params: DEFAULT_PARAMS,
    originalImageData: null,
    processedCanvas: null,
  })

  const [zoom, setZoom] = useState(100)
  const [panX, setPanX] = useState(0)
  const [panY, setPanY] = useState(0)
  const [showBeforeAfter, setShowBeforeAfter] = useState(false)
  const [beforeAfterPos, setBeforeAfterPos] = useState(50)

  const historyRef = useRef(new HistoryManager<CanvasState>(10))
  const canvasRef = useRef<HTMLDivElement>(null)

  // Load a default image into the canvas on initial mount
  useEffect(() => {
    const RAW_DEFAULT_IMAGE_URL =
      "https://i.pinimg.com/736x/e1/2d/3b/e12d3bdfe3a107b4c068db19d806dd93.jpg"
    const DEFAULT_IMAGE_URL = `/api/proxy-image?url=${encodeURIComponent(RAW_DEFAULT_IMAGE_URL)}`
    let isCancelled = false
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      if (isCancelled) return
      const offscreen = document.createElement("canvas")
      offscreen.width = img.naturalWidth
      offscreen.height = img.naturalHeight
      const ctx = offscreen.getContext("2d")
      if (!ctx) return
      ctx.drawImage(img, 0, 0)
      try {
        const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height)
        // Reuse existing handler to update state and reset view
        setZoom(100)
        setPanX(0)
        setPanY(0)
        setCanvasState((prev) => ({
          ...prev,
          originalImageData: imageData,
        }))
      } catch {
        // getImageData can fail if CORS is not permitted by the remote server
        // In that case, we simply skip preloading to avoid breaking the app
      }
    }
    img.src = DEFAULT_IMAGE_URL
    return () => {
      isCancelled = true
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault()
        handleUndo()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "y") {
        e.preventDefault()
        handleRedo()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "=") {
        e.preventDefault()
        handleZoom(25)
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "-") {
        e.preventDefault()
        handleZoom(-25)
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "0") {
        e.preventDefault()
        handleResetView()
      }
      if (e.key === "c" && !e.ctrlKey && !e.metaKey) {
        setShowBeforeAfter(!showBeforeAfter)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [showBeforeAfter])

  useEffect(() => {
    historyRef.current.push(canvasState)
  }, [canvasState])

  const handleParametersChange = useCallback((params: Partial<ProcessingParams>) => {
    setCanvasState((prev) => ({
      ...prev,
      params: { ...prev.params, ...params },
    }))
  }, [])

  const handleModeChange = useCallback((mode: DitheringMode) => {
    setCanvasState((prev) => ({
      ...prev,
      mode,
      params: { ...prev.params, mode },
    }))
  }, [])

  const handleImageData = useCallback((imageData: ImageData) => {
    // Reset zoom to fit image at original size
    setZoom(100)
    setPanX(0)
    setPanY(0)
    setCanvasState((prev) => ({
      ...prev,
      originalImageData: imageData,
    }))
  }, [])

  const handleProcessedCanvas = useCallback((canvas: HTMLCanvasElement) => {
    setCanvasState((prev) => ({
      ...prev,
      processedCanvas: canvas,
    }))
  }, [])

  const handleUndo = useCallback(() => {
    const previous = historyRef.current.undo()
    if (previous) {
      setCanvasState(previous)
    }
  }, [])

  const handleRedo = useCallback(() => {
    const next = historyRef.current.redo()
    if (next) {
      setCanvasState(next)
    }
  }, [])

  const handleZoom = useCallback((delta: number) => {
    setZoom((prev) => Math.max(25, Math.min(400, prev + delta)))
  }, [])

  const handleResetView = useCallback(() => {
    setZoom(100)
    setPanX(0)
    setPanY(0)
  }, [])

  const handleLoadPreset = useCallback((params: ProcessingParams, mode: string) => {
    setCanvasState((prev) => ({
      ...prev,
      params: { ...params, mode: mode as DitheringMode },
      mode: mode as DitheringMode,
    }))
  }, [])

  const handlePanChange = useCallback((x: number, y: number) => {
    setPanX(x)
    setPanY(y)
  }, [])

  return (
    <div className="w-full h-full flex flex-col bg-background text-foreground overflow-hidden">
      <header className="border-b border-border bg-card px-4 py-2 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold tracking-tighter">DITHRD by <a href="https://github.com/kantcancook" target="_blank" rel="noopener noreferrer" className="text-primary underline ">psyx</a></h1>
          </div>
          <div className="text-xs text-muted-foreground font-mono">
            {canvasState.originalImageData && (
              <span>
                {canvasState.originalImageData.width}×{canvasState.originalImageData.height} @ {zoom}%
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 relative overflow-hidden">
        <div ref={canvasRef} className="w-full h-full flex items-center justify-center bg-background grid-overlay">
          <Canvas
            canvasState={canvasState}
            onProcessedCanvas={handleProcessedCanvas}
            onPanChange={handlePanChange}
            zoom={zoom}
            panX={panX}
            panY={panY}
            showBeforeAfter={showBeforeAfter}
            beforeAfterPos={beforeAfterPos}
            onBeforeAfterPosChange={setBeforeAfterPos}
          />
        </div>

        <FloatingController
          canvasState={canvasState}
          zoom={zoom}
          onZoom={handleZoom}
          onResetView={handleResetView}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onShowBeforeAfter={setShowBeforeAfter}
          showBeforeAfter={showBeforeAfter}
          onModeChange={handleModeChange}
          onParametersChange={handleParametersChange}
          onImageDataChange={handleImageData}
          onLoadPreset={handleLoadPreset}
          processedCanvas={canvasState.processedCanvas}
          historyRef={historyRef}
        />
      </div>

      {/* Help modal */}
      <HelpModal />
    </div>
  )
}
