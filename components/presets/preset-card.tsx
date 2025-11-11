"use client"

import type { PresetData } from "@/lib/types"
import { Trash2, Edit2, RotateCcw } from "lucide-react"

interface PresetCardProps {
  preset: PresetData
  isDefault: boolean
  isEditing?: boolean
  onLoad: () => void
  onEdit?: () => void
  onSaveEdit?: () => void
  onReset?: () => void
  onDelete: () => void
}

export function PresetCard({
  preset,
  isDefault,
  isEditing,
  onLoad,
  onEdit,
  onSaveEdit,
  onReset,
  onDelete,
}: PresetCardProps) {
  return (
    <div className="w-full p-2 rounded border border-border hover:bg-muted/40 transition-colors group">
      <button onClick={onLoad} disabled={isEditing} className="w-full text-left mb-2 disabled:opacity-50">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold truncate">{preset.name}</div>
            <div className="text-xs text-muted-foreground truncate">{preset.description}</div>
            {isDefault && <div className="text-xs text-muted-foreground mt-1">Default Preset</div>}
          </div>
        </div>
      </button>

      {/* Action buttons */}
      <div className="flex gap-1 pt-1 border-t border-border/50">
        <button
          onClick={onLoad}
          disabled={isEditing}
          title="Load this preset"
          className="flex-1 text-xs px-1.5 py-1 border border-border rounded hover:bg-muted disabled:opacity-40 transition-all"
        >
          Load
        </button>

        {onEdit && !isDefault && (
          <button
            onClick={onEdit}
            disabled={isEditing}
            title="Edit this preset"
            className="flex-1 text-xs px-1.5 py-1 border border-border rounded hover:bg-muted disabled:opacity-40 transition-all"
          >
            <Edit2 className="w-3 h-3 inline" /> Edit
          </button>
        )}

        {onReset && isDefault && (
          <button
            onClick={onReset}
            title="Reset to default settings"
            className="flex-1 text-xs px-1.5 py-1 border border-border rounded hover:bg-muted transition-all"
          >
            <RotateCcw className="w-3 h-3 inline" /> Reset
          </button>
        )}

        {isEditing && onSaveEdit && (
          <button
            onClick={onSaveEdit}
            title="Save changes"
            className="flex-1 text-xs px-1.5 py-1 border border-foreground bg-foreground text-background rounded hover:bg-foreground/90 transition-all font-semibold"
          >
            Save
          </button>
        )}

        {!isDefault && (
          <button
            onClick={onDelete}
            disabled={isEditing}
            className="p-1 opacity-0 group-hover:opacity-100 disabled:opacity-40 transition-opacity hover:text-destructive border border-border rounded"
            title="Delete preset"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  )
}
