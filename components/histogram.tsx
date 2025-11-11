"use client"

import { useEffect, useState } from "react"
import type { HistogramData } from "@/lib/types"

interface HistogramProps {
  imageData: ImageData | null
  width?: number
  height?: number
}

export function Histogram({ imageData, width = 200, height = 60 }: HistogramProps) {
  const [histogram, setHistogram] = useState<HistogramData | null>(null)

  useEffect(() => {
    if (!imageData) return

    const data = imageData.data
    const histData: HistogramData = {
      r: new Array(256).fill(0),
      g: new Array(256).fill(0),
      b: new Array(256).fill(0),
      l: new Array(256).fill(0),
    }

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const l = Math.max(r, g, b)

      histData.r[r]++
      histData.g[g]++
      histData.b[b]++
      histData.l[l]++
    }

    setHistogram(histData)
  }, [imageData])

  if (!histogram) {
    return <div className="w-full h-14 border border-border rounded bg-muted" />
  }

  const maxValue = Math.max(...histogram.l)

  return (
    <svg width={width} height={height} className="border border-border rounded bg-black">
      {/* Luminance histogram */}
      {histogram.l.map((value, i) => {
        const barHeight = (value / maxValue) * height
        const x = (i / 256) * width
        return (
          <rect
            key={`l-${i}`}
            x={x}
            y={height - barHeight}
            width={width / 256}
            height={barHeight}
            fill={`rgb(${Math.round((i / 256) * 255)}, ${Math.round((i / 256) * 255)}, ${Math.round((i / 256) * 255)})`}
            opacity="0.6"
          />
        )
      })}
    </svg>
  )
}
