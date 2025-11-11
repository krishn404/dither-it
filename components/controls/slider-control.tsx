"use client"

import { useState } from "react"

interface SliderControlProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  tooltip?: string
  onTooltip?: (show: boolean) => void
}

export function SliderControl({ label, value, min, max, step, onChange, tooltip, onTooltip }: SliderControlProps) {
  const [isFocused, setIsFocused] = useState(false)

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground cursor-help"
          onMouseEnter={() => onTooltip?.(true)}
          onMouseLeave={() => onTooltip?.(false)}
        >
          {label}
        </label>
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-12 text-xs px-1 py-0.5 border border-border rounded bg-card text-foreground"
        />
      </div>

      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="w-full h-2 bg-border rounded appearance-none cursor-pointer"
      />

      {tooltip && isFocused && <div className="text-xs text-muted-foreground italic">{tooltip}</div>}
    </div>
  )
}
