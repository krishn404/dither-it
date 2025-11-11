"use client"

import { useMemo } from "react"

type ParamDef =
  | { name: string; label: string; type: "slider"; min: number; max: number; step?: number; default: number }
  | { name: string; label: string; type: "toggle"; default: boolean }
  | { name: string; label: string; type: "select"; options: number[] | string[]; default: number | string }

interface JSONParameterControlsProps {
  params: Record<string, any>
  schema: ParamDef[]
  onChange: (patch: Record<string, any>) => void
}

export function JSONParameterControls({ params, schema, onChange }: JSONParameterControlsProps) {
  const entries = useMemo(() => schema, [schema])
  return (
    <div className="space-y-3">
      {entries.map((def) => {
        if (def.type === "slider") {
          const v = (params[def.name] ?? def.default) as number
          return (
            <div key={def.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-muted-foreground">{def.label}</span>
                <span className="font-mono">{v}</span>
              </div>
              <input
                type="range"
                min={def.min}
                max={def.max}
                step={def.step ?? 0.01}
                value={v}
                onChange={(e) => onChange({ [def.name]: Number(e.currentTarget.value) })}
                className="w-full"
              />
            </div>
          )
        }
        if (def.type === "toggle") {
          const v = (params[def.name] ?? def.default) as boolean
          return (
            <label key={def.name} className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-muted-foreground">{def.label}</span>
              <input
                type="checkbox"
                checked={v}
                onChange={(e) => onChange({ [def.name]: e.currentTarget.checked })}
              />
            </label>
          )
        }
        if (def.type === "select") {
          const v = (params[def.name] ?? def.default) as number | string
          const opts = (def.options as (number | string)[]) ?? []
          return (
            <div key={def.name} className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{def.label}</div>
              <select
                value={v as any}
                onChange={(e) => onChange({ [def.name]: isNaN(Number(e.currentTarget.value)) ? e.currentTarget.value : Number(e.currentTarget.value) })}
                className="w-full border border-border rounded px-2 py-1 text-xs bg-background"
              >
                {opts.map((o) => (
                  <option key={String(o)} value={String(o)}>
                    {String(o)}
                  </option>
                ))}
              </select>
            </div>
          )
        }
        return null
      })}
    </div>
  )
}


