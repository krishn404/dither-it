"use client"

import type { DitheringMode } from "@/lib/types"

const ALGORITHMS: Array<{
  id: DitheringMode
  name: string
  description: string
  category: "Ordered" | "Error Diffusion" | "Special" | "Halftone"
}> = [
  {
    id: "threshold",
    name: "Threshold",
    description: "Simple binary threshold",
    category: "Special",
  },
  {
    id: "ordered-2x2",
    name: "Ordered 2×2",
    description: "Bayer matrix 2×2",
    category: "Ordered",
  },
  {
    id: "ordered-4x4",
    name: "Ordered 4×4",
    description: "Bayer matrix 4×4",
    category: "Ordered",
  },
  {
    id: "ordered-8x8",
    name: "Ordered 8×8",
    description: "Bayer matrix 8×8",
    category: "Ordered",
  },
  {
    id: "floyd-steinberg",
    name: "Floyd-Steinberg",
    description: "Classic error diffusion",
    category: "Error Diffusion",
  },
  {
    id: "atkinson",
    name: "Atkinson",
    description: "Reduced error diffusion",
    category: "Error Diffusion",
  },
  {
    id: "halftone",
    name: "Halftone",
    description: "Dot pattern halftone",
    category: "Halftone",
  },
  {
    id: "cmyk-halftone",
    name: "CMYK Halftone",
    description: "Color halftone with CMYK",
    category: "Halftone",
  },
  {
    id: "blue-noise",
    name: "Blue Noise",
    description: "Poisson disk sampling",
    category: "Special",
  },
  {
    id: "ascii",
    name: "ASCII Art",
    description: "ASCII text rendering",
    category: "Special",
  },
]

interface AlgorithmSelectorProps {
  mode: DitheringMode
  onModeChange: (mode: DitheringMode) => void
}

export function AlgorithmSelector({ mode, onModeChange }: AlgorithmSelectorProps) {
  const categories = Array.from(new Set(ALGORITHMS.map((a) => a.category)))

  return (
    <div className="space-y-4">
      {categories.map((category) => (
        <div key={category}>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">{category}</div>
          <div className="space-y-1">
            {ALGORITHMS.filter((a) => a.category === category).map((algo) => (
              <button
                key={algo.id}
                onClick={() => onModeChange(algo.id)}
                className={`w-full text-left px-2 py-2 rounded text-xs transition-colors ${
                  mode === algo.id ? "bg-foreground text-background" : "hover:bg-muted border border-transparent"
                }`}
              >
                <div className="font-semibold">{algo.name}</div>
                <div className="text-muted-foreground text-xs opacity-75">{algo.description}</div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
