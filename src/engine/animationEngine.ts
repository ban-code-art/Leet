import type { AnimationStep, TraceEvent } from "../shared/types"
import type { ProblemTemplate, TemplateInput } from "../templates/templateTypes"
import type { TraceResult } from "../tracer/traceController"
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

/**
 * Overlays a trace result onto template steps. Tracing is an enhancement: when
 * the trace failed for any reason, the original template animation is returned
 * unchanged so the viewer always has a working animation to play.
 */
export function applyTraceResult(templateSteps: AnimationStep[], trace: TraceResult): AnimationStep[] {
  if (!trace.ok) {
    return templateSteps
  }
  return mergeTemplateWithTrace(templateSteps, trace.events)
}
