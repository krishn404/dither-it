"use client"

import type { DitheringMode, ProcessingParams } from "@/lib/types"
import { SliderControl } from "./slider-control"
import { useState } from "react"

interface ParameterControlsProps {
  mode: DitheringMode
  params: ProcessingParams
  onParametersChange: (params: Partial<ProcessingParams>) => void
}

export function ParameterControls({ mode, params, onParametersChange }: ParameterControlsProps) {
  const [hoveredTooltip, setHoveredTooltip] = useState<string | null>(null)

  const TOOLTIPS = {
    threshold: "Binary threshold value (0-255)",
    brightness: "Adjust overall brightness (-100 to 100)",
    contrast: "Adjust contrast (-100 to 100)",
    colorLevels: "Quantize to N colors per channel",
    matrixSize: "Bayer matrix size for ordered dithering",
    dotSize: "Size of halftone dots",
    asciiDensity: "ASCII character density",
    grayscale: "Convert to grayscale first",
    invert: "Invert colors",
    scale: "Output scale multiplier",
  }

  return (
    <div className="space-y-4 p-4">
      {/* Core Parameters */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Color Processing
        </div>

        <div className="space-y-3">
          <SliderControl
            label="Threshold"
            value={params.threshold}
            min={0}
            max={255}
            step={1}
            onChange={(value) => onParametersChange({ threshold: value })}
            tooltip={TOOLTIPS.threshold}
            onTooltip={(show) => setHoveredTooltip(show ? "threshold" : null)}
          />

          <SliderControl
            label="Brightness"
            value={params.brightness}
            min={-100}
            max={100}
            step={1}
            onChange={(value) => onParametersChange({ brightness: value })}
            tooltip={TOOLTIPS.brightness}
            onTooltip={(show) => setHoveredTooltip(show ? "brightness" : null)}
          />

          <SliderControl
            label="Contrast"
            value={params.contrast}
            min={-100}
            max={100}
            step={1}
            onChange={(value) => onParametersChange({ contrast: value })}
            tooltip={TOOLTIPS.contrast}
            onTooltip={(show) => setHoveredTooltip(show ? "contrast" : null)}
          />

          <SliderControl
            label="Color Levels"
            value={params.colorLevels}
            min={2}
            max={256}
            step={1}
            onChange={(value) => onParametersChange({ colorLevels: value })}
            tooltip={TOOLTIPS.colorLevels}
            onTooltip={(show) => setHoveredTooltip(show ? "colorLevels" : null)}
          />
        </div>
      </div>

      {/* Mode-specific parameters */}
      {(mode.startsWith("ordered") || mode === "halftone" || mode === "cmyk-halftone") && (
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Pattern</div>

          <div className="space-y-3">
            {mode.startsWith("ordered") && (
              <SliderControl
                label="Matrix Size"
                value={params.matrixSize}
                min={2}
                max={8}
                step={1}
                onChange={(value) => onParametersChange({ matrixSize: value })}
                tooltip={TOOLTIPS.matrixSize}
                onTooltip={(show) => setHoveredTooltip(show ? "matrixSize" : null)}
              />
            )}

            {(mode === "halftone" || mode === "cmyk-halftone") && (
              <SliderControl
                label="Dot Size"
                value={params.dotSize}
                min={2}
                max={20}
                step={1}
                onChange={(value) => onParametersChange({ dotSize: value })}
                tooltip={TOOLTIPS.dotSize}
                onTooltip={(show) => setHoveredTooltip(show ? "dotSize" : null)}
              />
            )}
          </div>
        </div>
      )}

      {/* ASCII parameters */}
      {mode === "ascii" && (
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">ASCII Options</div>

          <div className="space-y-3">
            <SliderControl
              label="Density"
              value={params.asciiDensity}
              min={0.5}
              max={2}
              step={0.1}
              onChange={(value) => onParametersChange({ asciiDensity: value })}
              tooltip={TOOLTIPS.asciiDensity}
              onTooltip={(show) => setHoveredTooltip(show ? "asciiDensity" : null)}
            />

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">
                Font
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(["block", "extended", "minimal"] as const).map((font) => (
                  <button
                    key={font}
                    onClick={() => onParametersChange({ asciiFont: font })}
                    className={`px-2 py-1 text-xs rounded border transition-colors ${
                      params.asciiFont === font
                        ? "border-foreground bg-foreground text-background"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    {font}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toggles */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Modifiers</div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={params.grayscale}
              onChange={(e) => onParametersChange({ grayscale: e.target.checked })}
              className="w-4 h-4 rounded border border-border"
            />
            <span className="text-xs">Grayscale</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={params.invert}
              onChange={(e) => onParametersChange({ invert: e.target.checked })}
              className="w-4 h-4 rounded border border-border"
            />
            <span className="text-xs">Invert</span>
          </label>
        </div>
      </div>

      {/* Output */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Output</div>

        <SliderControl
          label="Scale"
          value={params.scale}
          min={0.5}
          max={4}
          step={0.5}
          onChange={(value) => onParametersChange({ scale: value })}
          tooltip="Export scale multiplier"
          onTooltip={(show) => setHoveredTooltip(show ? "scale" : null)}
        />
      </div>
    </div>
  )
}
