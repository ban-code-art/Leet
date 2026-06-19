import type { AnimationStep } from "../shared/types"

export type AnimationStageProps = {
  step: AnimationStep
}

export function AnimationStage({ step }: AnimationStageProps) {
  return (
    <section className="av-stage" aria-label="Animation stage">
      <div className="av-stage-header">
        <span>{step.action}</span>
        {step.codeLine ? <span>Line {step.codeLine}</span> : null}
      </div>
      <div className="av-stage-body">
        <h2>{step.title}</h2>
        <p>{step.explanation}</p>
        <pre>{JSON.stringify(step.visualState, null, 2)}</pre>
      </div>
    </section>
  )
}
