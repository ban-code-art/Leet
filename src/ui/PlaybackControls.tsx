import { Maximize2, Pause, Play, RotateCcw, StepBack, StepForward } from "lucide-react"

import type { AnimationStep } from "../shared/types"

export type PlaybackControlsProps = {
  steps: AnimationStep[]
  currentIndex: number
  isPlaying: boolean
  speed: number
  onPrevious: () => void
  onNext: () => void
  onTogglePlay: () => void
  onReset: () => void
  onSpeedChange: (speed: number) => void
  onOpenFullscreen?: () => void
}

export function PlaybackControls({
  steps,
  currentIndex,
  isPlaying,
  speed,
  onPrevious,
  onNext,
  onTogglePlay,
  onReset,
  onSpeedChange,
  onOpenFullscreen,
}: PlaybackControlsProps) {
  const stepCount = Math.max(steps.length, 1)
  const isFirstStep = currentIndex <= 0
  const isLastStep = currentIndex >= stepCount - 1

  return (
    <div className="av-playback" aria-label="Playback controls">
      <div className="av-playback-row">
        <button
          aria-label="Previous step"
          className="av-icon-button"
          disabled={isFirstStep}
          type="button"
          onClick={onPrevious}
        >
          <StepBack aria-hidden="true" size={16} />
        </button>
        <button className="av-primary-button" type="button" aria-label={isPlaying ? "Pause" : "Auto"} onClick={onTogglePlay}>
          {isPlaying ? <Pause aria-hidden="true" size={16} /> : <Play aria-hidden="true" size={16} />}
          <span>{isPlaying ? "Pause" : "Auto"}</span>
        </button>
        <button
          aria-label="Next step"
          className="av-icon-button"
          disabled={isLastStep}
          type="button"
          onClick={onNext}
        >
          <StepForward aria-hidden="true" size={16} />
        </button>
        <span className="av-step-count">{`${Math.min(currentIndex + 1, stepCount)} / ${stepCount}`}</span>
      </div>

      <div className="av-playback-row av-playback-row-secondary">
        <button aria-label="Reset playback" className="av-icon-button" type="button" onClick={onReset}>
          <RotateCcw aria-hidden="true" size={15} />
        </button>
        <label className="av-speed-control">
          <input
            aria-label="Playback speed"
            max="2"
            min="0.5"
            step="0.25"
            type="range"
            value={speed}
            onChange={(event) => onSpeedChange(Number(event.currentTarget.value))}
          />
          <span>{speed.toFixed(1)}x</span>
        </label>
        <button
          aria-label="Open fullscreen"
          className="av-icon-button"
          disabled={!onOpenFullscreen}
          type="button"
          onClick={onOpenFullscreen}
        >
          <Maximize2 aria-hidden="true" size={15} />
        </button>
      </div>
    </div>
  )
}
