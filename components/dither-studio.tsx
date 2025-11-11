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
  colorLevels: 4,
  matrixSize: 4,
  dotSize: 4,
  asciiDensity: 1,
  asciiFont: "block",
  gradientMap: "",
  invert: false,
  grayscale: true,
  scale: 1,
  applyToAlpha: false,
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
      params,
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
            <h1 className="text-sm font-bold tracking-tighter">DITHR Studio</h1>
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
