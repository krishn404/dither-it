"use client"

import { useState } from "react"
import { X } from "lucide-react"

export function HelpModal() {
  const [isOpen, setIsOpen] = useState(false)

  const SHORTCUTS = [
    { key: "Ctrl/Cmd + Z", action: "Undo" },
    { key: "Ctrl/Cmd + Y", action: "Redo" },
    { key: "Ctrl/Cmd + +", action: "Zoom In" },
    { key: "Ctrl/Cmd + -", action: "Zoom Out" },
    { key: "Ctrl/Cmd + 0", action: "Reset View" },
    { key: "Space + Drag", action: "Pan Canvas" },
    { key: "C", action: "Toggle Compare" },
  ]

  const ALGORITHMS = [
    {
      name: "Ordered Dithering",
      desc: "Fast, predictable patterns using Bayer matrices. Great for stylized looks.",
    },
    {
      name: "Floyd-Steinberg",
      desc: "Classic error diffusion. Smooth, popular for converting images.",
    },
    {
      name: "Atkinson",
      desc: "Reduced error diffusion. Less ink/toner needed, cleaner appearance.",
    },
    {
      name: "Halftone",
      desc: "Dot-based patterns like magazine printing.",
    },
    {
      name: "CMYK Halftone",
      desc: "Color halftone with separate color channels.",
    },
    {
      name: "Blue Noise",
      desc: "Poisson disk sampling for high-quality results.",
    },
    {
      name: "ASCII Art",
      desc: "Converts image to ASCII characters.",
    },
    {
      name: "Threshold",
      desc: "Simple binary black and white conversion.",
    },
  ]

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 w-8 h-8 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors text-xs font-bold"
        title="Help"
      >
        ?
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-card border border-border rounded-sm max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 flex items-center justify-between p-4 border-b border-border bg-card">
              <h2 className="text-lg font-bold">Help & Documentation</h2>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-muted rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-6">
              {/* Getting Started */}
              <div>
                <h3 className="text-sm font-bold mb-2">Getting Started</h3>
                <p className="text-xs text-muted-foreground mb-2">
                  1. Upload an image or video using the upload zone or drag-and-drop
                </p>
                <p className="text-xs text-muted-foreground mb-2">
                  2. Select a dithering algorithm from the algorithm panel
                </p>
                <p className="text-xs text-muted-foreground mb-2">3. Adjust parameters to fine-tune the effect</p>
                <p className="text-xs text-muted-foreground">4. Export your result or save a preset</p>
              </div>

              {/* Keyboard Shortcuts */}
              <div>
                <h3 className="text-sm font-bold mb-2">Keyboard Shortcuts</h3>
                <div className="grid grid-cols-2 gap-2">
                  {SHORTCUTS.map(({ key, action }) => (
                    <div key={key} className="flex justify-between text-xs">
                      <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{key}</span>
                      <span className="text-muted-foreground">{action}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Algorithms */}
              <div>
                <h3 className="text-sm font-bold mb-2">Dithering Algorithms</h3>
                <div className="space-y-2">
                  {ALGORITHMS.map(({ name, desc }) => (
                    <div key={name}>
                      <div className="text-xs font-semibold">{name}</div>
                      <div className="text-xs text-muted-foreground">{desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips */}
              <div>
                <h3 className="text-sm font-bold mb-2">Pro Tips</h3>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  <li>• Use Compare (C) to toggle before/after view</li>
                  <li>• Save presets for quick workflow with recurring settings</li>
                  <li>• Higher color levels = more detail, larger file sizes</li>
                  <li>• Threshold works best for pure black and white effects</li>
                  <li>• CMYK Halftone creates authentic print aesthetics</li>
                  <li>• Undo/Redo supports 10 recent states</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
