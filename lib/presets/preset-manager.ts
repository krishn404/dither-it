import type { PresetData } from "../types"
import { DEFAULT_PRESETS } from "./default-presets"

const PRESETS_STORAGE_KEY = "dithering-studio-presets"

export class PresetManager {
  private presets: Map<string, PresetData> = new Map()

  constructor() {
    this.loadFromStorage()
  }

  private loadFromStorage(): void {
    try {
      // Load default presets
      DEFAULT_PRESETS.forEach((preset) => {
        this.presets.set(preset.id, preset)
      })

      // Load user presets from localStorage
      const stored = localStorage.getItem(PRESETS_STORAGE_KEY)
      if (stored) {
        const userPresets = JSON.parse(stored) as PresetData[]
        userPresets.forEach((preset) => {
          this.presets.set(preset.id, preset)
        })
      }
    } catch (error) {
      console.error("[krishnx] Failed to load presets from storage:", error)
    }
  }

  private saveToStorage(): void {
    try {
      const userPresets = Array.from(this.presets.values()).filter((p) => !DEFAULT_PRESETS.some((dp) => dp.id === p.id))
      localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(userPresets))
    } catch (error) {
      console.error("[krishnx] Failed to save presets to storage:", error)
    }
  }

  getAll(): PresetData[] {
    return Array.from(this.presets.values()).sort((a, b) => b.created - a.created)
  }

  getDefault(): PresetData[] {
    return DEFAULT_PRESETS
  }

  getById(id: string): PresetData | undefined {
    return this.presets.get(id)
  }

  save(preset: Omit<PresetData, "created">): PresetData {
    const newPreset: PresetData = {
      ...preset,
      created: Date.now(),
    }
    this.presets.set(newPreset.id, newPreset)
    this.saveToStorage()
    return newPreset
  }

  update(id: string, updates: Partial<PresetData>): PresetData | undefined {
    const existing = this.presets.get(id)
    if (!existing) return undefined

    const updated = { ...existing, ...updates, id: existing.id }
    this.presets.set(id, updated)
    this.saveToStorage()
    return updated
  }

  delete(id: string): boolean {
    // Don't allow deleting default presets
    if (DEFAULT_PRESETS.some((p) => p.id === id)) {
      return false
    }
    const deleted = this.presets.delete(id)
    if (deleted) this.saveToStorage()
    return deleted
  }

  export(): string {
    const presets = Array.from(this.presets.values())
    return JSON.stringify(presets, null, 2)
  }

  import(jsonData: string): PresetData[] {
    try {
      const presets = JSON.parse(jsonData) as PresetData[]
      const imported: PresetData[] = []

      presets.forEach((preset) => {
        const id = preset.id || `imported-${Date.now()}-${Math.random()}`
        const newPreset = this.save({
          ...preset,
          id,
        })
        imported.push(newPreset)
      })

      return imported
    } catch (error) {
      console.error("[krishnx] Failed to import presets:", error)
      return []
    }
  }

  generateThumbnail(canvas: HTMLCanvasElement, maxSize = 64): string {
    const thumb = document.createElement("canvas")
    const scale = maxSize / Math.max(canvas.width, canvas.height)
    thumb.width = Math.round(canvas.width * scale)
    thumb.height = Math.round(canvas.height * scale)

    const ctx = thumb.getContext("2d")!
    ctx.drawImage(canvas, 0, 0, thumb.width, thumb.height)

    return thumb.toDataURL("image/png")
  }
}

export const presetManager = new PresetManager()
