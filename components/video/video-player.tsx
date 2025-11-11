"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import type { ProcessingParams, DitheringMode } from "@/lib/types"
import { VideoProcessor } from "@/lib/video-processor"
import { AlertCircle, Play, Pause } from "lucide-react"

interface VideoPlayerProps {
  onImageDataChange: (imageData: ImageData) => void
  onModeChange: (mode: DitheringMode) => void
  onParametersChange: (params: Partial<ProcessingParams>) => void
}

export function VideoPlayer({ onImageDataChange, onModeChange, onParametersChange }: VideoPlayerProps) {
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [videoDuration, setVideoDuration] = useState(0)
  const [currentFrame, setCurrentFrame] = useState(0)
  const [totalFrames, setTotalFrames] = useState(0)
  const [fps, setFps] = useState(30)
  const [isPlaying, setIsPlaying] = useState(false)
  const [startFrame, setStartFrame] = useState(0)
  const [endFrame, setEndFrame] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const processorRef = useRef<VideoProcessor | null>(null)
  const playbackIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const handleVideoUpload = useCallback(
    async (file: File) => {
      try {
        setError(null)
        setVideoFile(file)

        if (!processorRef.current) {
          processorRef.current = new VideoProcessor()
        }

        const metadata = await processorRef.current.loadVideo(file)
        setVideoDuration(metadata.duration)
        setFps(metadata.fps)
        setTotalFrames(processorRef.current.getTotalFrames())
        setEndFrame(processorRef.current.getTotalFrames() - 1)
        setIsLoaded(true)

        // Load first frame
        const firstFrame = await processorRef.current.extractFrame(0)
        onImageDataChange(firstFrame)
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load video"
        setError(message)
        console.error("[krishnx] Video loading error:", err)
      }
    },
    [onImageDataChange],
  )

  const handleFrameChange = useCallback(
    async (frameIndex: number) => {
      if (!processorRef.current) return

      try {
        setCurrentFrame(frameIndex)
        const timeInSeconds = frameIndex / fps
        const frameData = await processorRef.current.extractFrame(timeInSeconds)
        onImageDataChange(frameData)
      } catch (err) {
        console.error("[krishnx] Frame extraction error:", err)
      }
    },
    [fps, onImageDataChange],
  )

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false)
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current)
      }
    } else {
      setIsPlaying(true)
      const frameDuration = 1000 / fps

      playbackIntervalRef.current = setInterval(() => {
        setCurrentFrame((prev) => {
          const next = prev + 1
          if (next > endFrame) {
            setIsPlaying(false)
            return endFrame
          }
          handleFrameChange(next)
          return next
        })
      }, frameDuration)
    }
  }, [isPlaying, fps, endFrame, handleFrameChange])

  const handleProcessRange = useCallback(async () => {
    if (!processorRef.current) return

    setIsProcessing(true)
    try {
      // This would require additional state for params, but for demo purposes
      // we'll show the UI elements
      console.log("[krishnx] Processing frames", startFrame, "to", endFrame)
    } finally {
      setIsProcessing(false)
    }
  }, [startFrame, endFrame])

  // Cleanup
  useEffect(() => {
    return () => {
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current)
      }
    }
  }, [])

  if (!isLoaded) {
    return (
      <div className="p-4 space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Video Upload</div>
        <div className="relative border-2 border-dashed border-border rounded-sm p-6 hover:border-muted-foreground transition-colors">
          <input
            type="file"
            accept="video/*"
            onChange={(e) => {
              const file = e.currentTarget.files?.[0]
              if (file) handleVideoUpload(file)
            }}
            className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
          />
          <div className="text-center space-y-2">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Drop Video Here</div>
            <div className="text-xs text-muted-foreground">MP4, WebM, MOV</div>
          </div>
        </div>
        {error && (
          <div className="flex items-center gap-2 p-2 bg-destructive/10 border border-destructive rounded text-xs text-destructive">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4 p-4">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Playback</div>

        {/* Playback controls */}
        <div className="flex items-center gap-2 mb-3">
          <button
            onClick={handlePlayPause}
            className="p-1.5 border border-border rounded hover:bg-muted transition-colors"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <div className="flex-1">
            <input
              type="range"
              min="0"
              max={endFrame}
              value={currentFrame}
              onChange={(e) => {
                handleFrameChange(Number(e.target.value))
                setIsPlaying(false)
              }}
              className="w-full"
            />
          </div>

          <div className="text-xs font-mono text-muted-foreground">
            {currentFrame} / {endFrame}
          </div>
        </div>

        {/* FPS control */}
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">FPS</label>
          <input
            type="range"
            min="1"
            max="60"
            value={fps}
            onChange={(e) => {
              const newFps = Number(e.target.value)
              setFps(newFps)
              if (processorRef.current) {
                processorRef.current.setFps(newFps)
              }
            }}
            className="w-full"
          />
          <div className="text-xs text-muted-foreground text-right">{fps} fps</div>
        </div>
      </div>

      {/* Frame range selection */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Process Range</div>

        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Start</label>
              <input
                type="number"
                min="0"
                max={endFrame}
                value={startFrame}
                onChange={(e) => setStartFrame(Number(e.target.value))}
                className="w-full text-xs px-2 py-1 border border-border rounded bg-background"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">End</label>
              <input
                type="number"
                min={startFrame}
                max={endFrame}
                value={endFrame}
                onChange={(e) => setEndFrame(Number(e.target.value))}
                className="w-full text-xs px-2 py-1 border border-border rounded bg-background"
              />
            </div>
          </div>

          <button
            onClick={handleProcessRange}
            disabled={isProcessing}
            className="w-full px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-border rounded hover:bg-muted disabled:opacity-50 transition-colors"
          >
            {isProcessing ? `Processing... ${progress}%` : "Process Range"}
          </button>
        </div>
      </div>

      <div className="text-xs text-muted-foreground font-mono space-y-1">
        <div>Duration: {videoDuration.toFixed(2)}s</div>
        <div>Total Frames: {totalFrames}</div>
        <div>Format: {videoFile?.type}</div>
      </div>
    </div>
  )
}
