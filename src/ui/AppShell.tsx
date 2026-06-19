import { useEffect, useMemo, useState } from "react"

import type { DegradationNotice } from "../shared/errors"
import type { AnimationStep, ProblemContext } from "../shared/types"
import type { ComplexitySummary } from "../templates/templateTypes"
import { AnimationStage } from "./AnimationStage"
import { CodePanel } from "./CodePanel"
import { ComplexityPanel } from "./ComplexityPanel"
import { PlaybackControls } from "./PlaybackControls"
import { StatusBar } from "./StatusBar"
import { VariablePanel } from "./VariablePanel"

export type AppShellProps = {
  context: ProblemContext
  steps: AnimationStep[]
  mode: "overlay" | "fullscreen"
  algorithmType?: string
  complexity?: ComplexitySummary
  templateStatus: "ready" | "fallback" | "unsupported"
  onOpenFullscreen?: () => void
  aiActive?: boolean
  aiInsight?: string
  notice?: DegradationNotice
}

const fallbackStep: AnimationStep = {
  id: "empty",
  title: "No animation step",
  explanation: "The viewer is waiting for animation data.",
  visualState: {},
  variables: {},
  action: "highlight",
}

export function AppShell({
  context,
  steps,
  mode,
  algorithmType,
  complexity,
  templateStatus,
  onOpenFullscreen,
  aiActive,
  aiInsight,
  notice,
}: AppShellProps) {
  const safeSteps = useMemo(() => (steps.length > 0 ? steps : [fallbackStep]), [steps])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)

  useEffect(() => {
    setCurrentIndex((index) => Math.min(index, safeSteps.length - 1))
  }, [safeSteps.length])

  useEffect(() => {
    if (currentIndex >= safeSteps.length - 1) {
      setIsPlaying(false)
    }
  }, [currentIndex, safeSteps.length])

  useEffect(() => {
    if (!isPlaying || safeSteps.length <= 1) {
      return
    }

    const timer = window.setInterval(() => {
      setCurrentIndex((index) => {
        if (index >= safeSteps.length - 1) {
          return index
        }
        return index + 1
      })
    }, 1400 / speed)

    return () => window.clearInterval(timer)
  }, [isPlaying, safeSteps.length, speed])

  const currentStep = safeSteps[currentIndex] ?? fallbackStep

  return (
    <main className={mode === "fullscreen" ? "av-shell av-shell-fullscreen" : "av-shell"} aria-label="Algorithm visualizer">
      <StatusBar
        algorithmType={algorithmType}
        language={context.language}
        mode={mode}
        problemId={context.problemId}
        templateStatus={templateStatus}
        title={context.title}
        aiActive={aiActive}
      />
      {notice ? (
        <div className={`av-notice av-notice-${notice.severity}`} role="status">
          <strong>{notice.title}</strong>
          <span>{notice.detail}</span>
        </div>
      ) : null}
      <div className="av-main-grid">
        <div className="av-main-column">
          <AnimationStage step={currentStep} />
          <PlaybackControls
            currentIndex={currentIndex}
            isPlaying={isPlaying}
            speed={speed}
            steps={safeSteps}
            onNext={() => setCurrentIndex((index) => Math.min(index + 1, safeSteps.length - 1))}
            onOpenFullscreen={onOpenFullscreen}
            onPrevious={() => setCurrentIndex((index) => Math.max(index - 1, 0))}
            onReset={() => {
              setCurrentIndex(0)
              setIsPlaying(false)
            }}
            onSpeedChange={setSpeed}
            onTogglePlay={() => setIsPlaying((value) => !value)}
          />
        </div>
        <div className="av-side-column">
          <CodePanel activeLine={currentStep.codeLine} code={context.code} />
          <VariablePanel variables={currentStep.variables} />
          <ComplexityPanel complexity={complexity} aiInsight={aiInsight} />
        </div>
      </div>
    </main>
  )
}
