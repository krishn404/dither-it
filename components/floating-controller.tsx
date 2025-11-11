"use client"

import type React from "react"
import { useState, useRef, useCallback } from "react"
import { UploadZone } from "./canvas/upload-zone"
import { AlgorithmSelector } from "./controls/algorithm-selector"
import { ParameterControls } from "./controls/parameter-controls"
import { ExportPanel } from "./export/export-panel"
import { PresetsPanel } from "./presets/presets-panel"
import type { CanvasState } from "./dither-studio"
import type { ProcessingParams, DitheringMode } from "@/lib/types"
import type { HistoryManager } from "@/lib/utils/history"
import { ChevronUp, ChevronDown } from "lucide-react"

interface FloatingControllerProps {
  canvasState: CanvasState
  zoom: number
  onZoom: (delta: number) => void
  onResetView: () => void
  onUndo: () => void
  onRedo: () => void
  onShowBeforeAfter: (show: boolean) => void
  showBeforeAfter: boolean
  onModeChange: (mode: DitheringMode) => void
  onParametersChange: (params: Partial<ProcessingParams>) => void
  onImageDataChange: (imageData: ImageData) => void
  onLoadPreset: (params: ProcessingParams, mode: string) => void
  processedCanvas: HTMLCanvasElement | null
  historyRef: React.MutableRefObject<HistoryManager<CanvasState>>
}

export function FloatingController({
  canvasState,
  zoom,
  onZoom,
  onResetView,
  onUndo,
  onRedo,
  onShowBeforeAfter,
  showBeforeAfter,
  onModeChange,
  onParametersChange,
  onImageDataChange,
  onLoadPreset,
  processedCanvas,
  historyRef,
}: FloatingControllerProps) {
  const [expandedSections, setExpandedSections] = useState({
    upload: !canvasState.originalImageData,
    canvas: canvasState.originalImageData,
    algorithm: canvasState.originalImageData,
    effects: canvasState.originalImageData,
    presets: false,
    export: false,
  })

  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const panelRef = useRef<HTMLDivElement>(null)
  const [isMinimized, setIsMinimized] = useState(false)

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-draggable-handle]")) {
      setIsDragging(true)
      const rect = panelRef.current?.getBoundingClientRect()
      if (rect) {
        setDragOffset({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        })
      }
    }
  }

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (isDragging && panelRef.current) {
        const x = e.clientX - dragOffset.x
        const y = e.clientY - dragOffset.y
        panelRef.current.style.left = `${x}px`
        panelRef.current.style.top = `${y}px`
      }
    },
    [isDragging, dragOffset],
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  return (
    <div
      ref={panelRef}
      className="fixed bottom-8 right-8 flex flex-col bg-card border border-border rounded-md shadow-2xl overflow-hidden"
      style={{
        width: isMinimized ? "300px" : "380px",
        maxHeight: "75vh",
        cursor: isDragging ? "grabbing" : "auto",
        transition: "box-shadow 0.2s ease-out",
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div
        data-draggable-handle
        className="px-4 py-3 border-b border-border bg-muted/40 cursor-grab active:cursor-grabbing flex items-center justify-between sticky top-0 z-20"
      >
        <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">Controls Panel</h2>
        <button
          onClick={() => setIsMinimized(!isMinimized)}
          className="p-1 hover:bg-muted transition-colors rounded"
          title={isMinimized ? "Expand" : "Minimize"}
        >
          {isMinimized ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {!isMinimized && (
        <div className="flex flex-col overflow-y-auto flex-1">
          {/* Upload Section */}
          <Section title="Upload Media" expanded={expandedSections.upload} onToggle={() => toggleSection("upload")}>
            <div className="p-4">
              <UploadZone onImageLoaded={onImageDataChange} />
            </div>
          </Section>

          {/* Canvas Controls Section */}
          {canvasState.originalImageData && (
            <Section title="Canvas" expanded={expandedSections.canvas} onToggle={() => toggleSection("canvas")}>
              <div className="p-4 space-y-3 border-t border-border">
                {/* Zoom Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onZoom(25)}
                    title="Zoom In (Ctrl+=)"
                    className="px-3 py-1.5 text-xs font-semibold border border-border rounded hover:bg-muted active:bg-muted transition-all"
                  >
                    +
                  </button>
                  <span className="flex-1 text-xs text-center font-mono text-muted-foreground bg-muted/30 px-2 py-1.5 rounded">
                    {zoom}%
                  </span>
                  <button
                    onClick={() => onZoom(-25)}
                    title="Zoom Out (Ctrl+−)"
                    className="px-3 py-1.5 text-xs font-semibold border border-border rounded hover:bg-muted active:bg-muted transition-all"
                  >
                    −
                  </button>
                </div>

                <button
                  onClick={onResetView}
                  className="w-full px-3 py-1.5 text-xs font-semibold border border-border rounded hover:bg-muted active:bg-muted transition-all"
                >
                  Reset View (Ctrl+0)
                </button>

                <button
                  onClick={() => onShowBeforeAfter(!showBeforeAfter)}
                  className={`w-full px-3 py-1.5 text-xs font-semibold rounded transition-all ${
                    showBeforeAfter
                      ? "border border-foreground bg-foreground text-background"
                      : "border border-border hover:bg-muted"
                  }`}
                  title="Compare Before/After (Press C)"
                >
                  {showBeforeAfter ? "Hide Compare" : "Show Compare"}
                </button>

                {/* Undo/Redo */}
                <div className="flex gap-2 pt-2 border-t border-border/50">
                  <button
                    onClick={onUndo}
                    disabled={!historyRef.current.canUndo()}
                    title="Undo (Ctrl+Z)"
                    className="flex-1 px-3 py-1.5 text-xs font-semibold border border-border rounded hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    ↶ Undo
                  </button>
                  <button
                    onClick={onRedo}
                    disabled={!historyRef.current.canRedo()}
                    title="Redo (Ctrl+Y)"
                    className="flex-1 px-3 py-1.5 text-xs font-semibold border border-border rounded hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    ↷ Redo
                  </button>
                </div>
              </div>
            </Section>
          )}

          {/* Algorithm Selector Section */}
          {canvasState.originalImageData && (
            <Section
              title="Dithering Algorithm"
              expanded={expandedSections.algorithm}
              onToggle={() => toggleSection("algorithm")}
            >
              <div className="p-4 space-y-3 border-t border-border">
                <AlgorithmSelector mode={canvasState.mode} onModeChange={onModeChange} />
              </div>
            </Section>
          )}

          {/* Effects Section */}
          {canvasState.originalImageData && (
            <Section
              title="Effects & Parameters"
              expanded={expandedSections.effects}
              onToggle={() => toggleSection("effects")}
            >
              <div className="p-4 space-y-4 border-t border-border max-h-80 overflow-y-auto">
                <ParameterControls
                  mode={canvasState.mode}
                  params={canvasState.params}
                  onParametersChange={onParametersChange}
                />
              </div>
            </Section>
          )}

          {/* Presets Section */}
          {canvasState.originalImageData && (
            <Section title="Presets" expanded={expandedSections.presets} onToggle={() => toggleSection("presets")}>
              <div className="p-4 border-t border-border">
                <PresetsPanel
                  currentParams={canvasState.params}
                  currentMode={canvasState.mode}
                  onLoadPreset={onLoadPreset}
                />
              </div>
            </Section>
          )}

          {/* Export Section */}
          {canvasState.processedCanvas && (
            <Section title="Export" expanded={expandedSections.export} onToggle={() => toggleSection("export")}>
              <div className="p-4 border-t border-border">
                <ExportPanel processedCanvas={processedCanvas} originalImageName="dithered" />
              </div>
            </Section>
          )}
        </div>
      )}
    </div>
  )
}

interface SectionProps {
  title: string
  expanded: boolean
  onToggle: () => void
  children: React.ReactNode
}

function Section({ title, expanded, onToggle, children }: SectionProps) {
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={onToggle}
        className="w-full px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-muted/50 transition-colors flex items-center justify-between group"
      >
        <span>{title}</span>
        <span className="text-xs opacity-60 group-hover:opacity-100 transition-opacity">{expanded ? "−" : "+"}</span>
      </button>
      {expanded && children}
    </div>
  )
}
