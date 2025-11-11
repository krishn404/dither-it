"use client"

import type React from "react"
import { useState, useEffect, useRef, useCallback } from "react"
import type { PresetData, ProcessingParams } from "@/lib/types"
import { presetManager } from "@/lib/presets/preset-manager"
import { PresetCard } from "./preset-card"

interface PresetsPanelProps {
  currentParams: ProcessingParams
  currentMode: string
  onLoadPreset: (params: ProcessingParams, mode: string) => void
}

export function PresetsPanel({ currentParams, currentMode, onLoadPreset }: PresetsPanelProps) {
  const [presets, setPresets] = useState<PresetData[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingParams, setEditingParams] = useState<ProcessingParams | null>(null)
  const [presetName, setPresetName] = useState("")
  const [presetDesc, setPresetDesc] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setPresets(presetManager.getAll())
  }, [])

  const handleEditPreset = (preset: PresetData) => {
    setEditingId(preset.id)
    setEditingParams({
      ...currentParams,
      ...preset.params,
    } as ProcessingParams)
    setPresetName(preset.name)
    setPresetDesc(preset.description)
  }

  const handleSaveEdit = () => {
    if (!editingId || !editingParams) return

    presetManager.update(editingId, {
      name: presetName,
      description: presetDesc,
      params: editingParams,
    })

    setPresets(presetManager.getAll())
    setEditingId(null)
    setEditingParams(null)
    setPresetName("")
    setPresetDesc("")
  }

  const handleResetPreset = (preset: PresetData) => {
    const defaultPreset = presetManager.getDefault().find((p) => p.id === preset.id)
    if (defaultPreset) {
      presetManager.update(preset.id, {
        name: defaultPreset.name,
        description: defaultPreset.description,
        params: defaultPreset.params,
      })
      setPresets(presetManager.getAll())
    }
  }

  const handleSavePreset = useCallback(() => {
    if (!presetName.trim()) return

    presetManager.save({
      id: `custom-${Date.now()}`,
      name: presetName,
      description: presetDesc,
      params: currentParams,
    })

    setPresets(presetManager.getAll())
    setPresetName("")
    setPresetDesc("")
  }, [currentParams, presetName, presetDesc])

  const handleDeletePreset = (id: string) => {
    if (presetManager.delete(id)) {
      setPresets(presetManager.getAll())
    }
  }

  const handleExport = () => {
    const json = presetManager.export()
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `presets_${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const json = event.target?.result as string
      presetManager.import(json)
      setPresets(presetManager.getAll())
    }
    reader.readAsText(file)
  }

  return (
    <div className="space-y-4">
      {/* Quick Save Section */}
      <div className="border border-border rounded-sm p-3 bg-muted/20">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Save Current</div>
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Preset name..."
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            className="w-full text-xs px-2 py-1.5 border border-border rounded bg-background focus:outline-none focus:border-foreground transition-colors"
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={presetDesc}
            onChange={(e) => setPresetDesc(e.target.value)}
            className="w-full text-xs px-2 py-1.5 border border-border rounded bg-background focus:outline-none focus:border-foreground transition-colors"
          />
          <button
            onClick={handleSavePreset}
            disabled={!presetName.trim()}
            className="w-full text-xs px-2 py-1.5 font-semibold border border-border rounded hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Save as Preset
          </button>
        </div>
      </div>

      {/* Import/Export */}
      <div className="flex gap-2">
        <button
          onClick={handleExport}
          className="flex-1 text-xs px-2 py-1.5 font-semibold border border-border rounded hover:bg-muted transition-all"
        >
          Export All
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 text-xs px-2 py-1.5 font-semibold border border-border rounded hover:bg-muted transition-all"
        >
          Import
        </button>
        <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
      </div>

      {/* Presets List */}
      <div className="border border-border rounded-sm p-3 bg-muted/20 max-h-64 overflow-y-auto">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Available Presets
        </div>
        {presets.length === 0 ? (
          <div className="text-xs text-muted-foreground text-center py-4">No presets yet</div>
        ) : (
          <div className="space-y-2">
            {presets.map((preset) => (
              <PresetCard
                key={preset.id}
                preset={preset}
                isDefault={presetManager.getDefault().some((p) => p.id === preset.id)}
                isEditing={editingId === preset.id}
                onLoad={() => {
                  const params = {
                    ...currentParams,
                    ...preset.params,
                  }
                  onLoadPreset(params, params.mode)
                }}
                onEdit={() => handleEditPreset(preset)}
                onSaveEdit={handleSaveEdit}
                onReset={() => handleResetPreset(preset)}
                onDelete={() => handleDeletePreset(preset.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
