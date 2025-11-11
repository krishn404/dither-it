export class HistoryManager<T> {
  private history: T[] = []
  private currentIndex = -1
  private maxSteps: number

  constructor(maxSteps = 10) {
    this.maxSteps = maxSteps
  }

  push(state: T): void {
    // Remove any redo history
    this.history = this.history.slice(0, this.currentIndex + 1)

    // Add new state
    this.history.push(state)
    this.currentIndex++

    // Limit history size
    if (this.history.length > this.maxSteps) {
      this.history.shift()
      this.currentIndex--
    }
  }

  undo(): T | null {
    if (this.currentIndex > 0) {
      this.currentIndex--
      return this.history[this.currentIndex]
    }
    return null
  }

  redo(): T | null {
    if (this.currentIndex < this.history.length - 1) {
      this.currentIndex++
      return this.history[this.currentIndex]
    }
    return null
  }

  canUndo(): boolean {
    return this.currentIndex > 0
  }

  canRedo(): boolean {
    return this.currentIndex < this.history.length - 1
  }

  clear(): void {
    this.history = []
    this.currentIndex = -1
  }

  getCurrentState(): T | null {
    return this.currentIndex >= 0 ? this.history[this.currentIndex] : null
  }
}
