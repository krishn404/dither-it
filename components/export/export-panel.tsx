"use client"

import { useState } from "react"
import { downloadImage, copyToClipboard } from "@/lib/utils/export-utils"
import { scaleCanvas } from "@/lib/utils/canvas-utils"

interface ExportPanelProps {
  processedCanvas: HTMLCanvasElement | null
  originalImageName?: string
}

export function ExportPanel({ processedCanvas, originalImageName }: ExportPanelProps) {
  const [scale, setScale] = useState(1)
  const [isExporting, setIsExporting] = useState(false)

  if (!processedCanvas) {
    return (
      <div className="p-4 border border-border bg-card rounded-sm text-xs text-muted-foreground">
        Load an image to export
      </div>
    )
  }

  const handleExport = async (scale: number) => {
    setIsExporting(true)
    try {
      const scaled = scaleCanvas(processedCanvas, scale)
      const name = originalImageName?.replace(/\.[^.]+$/, "") || "dithered"
      await downloadImage(scaled, `${name}_${scale}x.png`)
    } catch (error) {
      console.error("[krishnx] Export error:", error)
    } finally {
      setIsExporting(false)
    }
  }

  const handleCopyToClipboard = async () => {
    setIsExporting(true)
    try {
      await copyToClipboard(processedCanvas)
      alert("Copied to clipboard!")
    } catch (error) {
      console.error("[krishnx] Copy error:", error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="space-y-4 p-4 border border-border bg-card rounded-sm">
      <div className="text-sm font-bold">Export</div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Scale</label>
        <div className="flex gap-1">
          {[0.5, 1, 2, 4].map((s) => (
            <button
              key={s}
              onClick={() => setScale(s)}
              className={`flex-1 px-2 py-1 text-xs rounded border transition-colors ${
                scale === s ? "border-foreground bg-foreground text-background" : "border-border hover:bg-muted"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <button
          onClick={() => handleExport(scale)}
          disabled={isExporting}
          className="w-full px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-border rounded hover:bg-muted disabled:opacity-50 transition-colors"
        >
          {isExporting ? "Exporting..." : `Download PNG (${scale}×)`}
        </button>

        <button
          onClick={handleCopyToClipboard}
          disabled={isExporting}
          className="w-full px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-border rounded hover:bg-muted disabled:opacity-50 transition-colors"
        >
          Copy to Clipboard
        </button>
      </div>

      <div className="text-xs text-muted-foreground">
        {processedCanvas.width} × {processedCanvas.height}px
      </div>
    </div>
  )
}
