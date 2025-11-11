"use client"

import { useState } from "react"
import { UploadZone } from "../canvas/upload-zone"
import { VideoPlayer } from "../video/video-player"
import { AlgorithmSelector } from "./algorithm-selector"
import { ParameterControls } from "./parameter-controls"
import type { DitheringMode, ProcessingParams } from "@/lib/types"

interface ControlsPanelProps {
  mode: DitheringMode
  params: ProcessingParams
  onModeChange: (mode: DitheringMode) => void
  onParametersChange: (params: Partial<ProcessingParams>) => void
  onImageDataChange: (imageData: ImageData) => void
  hasImage: boolean
}

export function ControlsPanel({
  mode,
  params,
  onModeChange,
  onParametersChange,
  onImageDataChange,
  hasImage,
}: ControlsPanelProps) {
  const [expandedSection, setExpandedSection] = useState<string>("algorithm")
  const [inputMode, setInputMode] = useState<"image" | "video">("image")

  return (
    <div className="flex flex-col h-full">
      {/* Upload mode selector */}
      {!hasImage && (
        <div className="p-4 border-b border-border flex gap-1">
          <button
            onClick={() => setInputMode("image")}
            className={`flex-1 px-2 py-1.5 text-xs rounded border transition-colors ${
              inputMode === "image" ? "border-foreground bg-foreground text-background" : "border-border hover:bg-muted"
            }`}
          >
            Image
          </button>
          <button
            onClick={() => setInputMode("video")}
            className={`flex-1 px-2 py-1.5 text-xs rounded border transition-colors ${
              inputMode === "video" ? "border-foreground bg-foreground text-background" : "border-border hover:bg-muted"
            }`}
          >
            Video
          </button>
        </div>
      )}

      {/* Upload zones */}
      {!hasImage && (
        <div className="p-4 border-b border-border">
          {inputMode === "image" ? (
            <UploadZone onImageLoaded={onImageDataChange} />
          ) : (
            <VideoPlayer
              onImageDataChange={onImageDataChange}
              onModeChange={onModeChange}
              onParametersChange={onParametersChange}
            />
          )}
        </div>
      )}

      {/* Algorithm Selection */}
      <div className="border-b border-border">
        <button
          onClick={() => setExpandedSection(expandedSection === "algorithm" ? "" : "algorithm")}
          className="w-full px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:bg-muted transition-colors flex items-center justify-between"
        >
          Algorithm
          <span className="text-xs opacity-50">{expandedSection === "algorithm" ? "−" : "+"}</span>
        </button>

        {expandedSection === "algorithm" && (
          <div className="p-4 border-t border-border">
            <AlgorithmSelector mode={mode} onModeChange={onModeChange} />
          </div>
        )}
      </div>

      {/* Parameters */}
      {hasImage && (
        <div className="flex-1 overflow-y-auto">
          <ParameterControls mode={mode} params={params} onParametersChange={onParametersChange} />
        </div>
      )}

      {/* Footer info */}
      {hasImage && (
        <div className="border-t border-border p-3 bg-muted/20 text-xs text-muted-foreground">
          <div className="space-y-1 font-mono text-xs">
            <div>Mode: {mode}</div>
            <div>Threshold: {params.threshold}</div>
            <div>Colors: {params.colorLevels}</div>
          </div>
        </div>
      )}
    </div>
  )
}
