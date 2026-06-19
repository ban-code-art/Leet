import type { AnimationStep, TraceEvent } from "../shared/types"
import type { ProblemTemplate, TemplateInput } from "../templates/templateTypes"
import { limitAnimationSteps } from "./stepLimiter"

export function mergeTemplateWithTrace(
  templateSteps: AnimationStep[],
  traceEvents: TraceEvent[] = [],
): AnimationStep[] {
  return templateSteps.map((step, index) => {
    const traceEvent = traceEvents[index]
    if (!traceEvent) {
      return step
    }

    return {
      ...step,
      codeLine: traceEvent.line ?? step.codeLine,
      variables: {
        ...step.variables,
        ...traceEvent.variables,
      },
    }
  })
}

export function buildAnimationSteps<TInput extends TemplateInput>(
  template: ProblemTemplate<TInput>,
  input: TInput,
  traceEvents: TraceEvent[] = [],
  maxSteps?: number,
): AnimationStep[] {
  return limitAnimationSteps(mergeTemplateWithTrace(template.generateSteps(input), traceEvents), maxSteps)
}
