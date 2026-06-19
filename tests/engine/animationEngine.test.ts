import { describe, expect, it } from "vitest"

import { applyTraceResult, mergeTemplateWithTrace } from "../../src/engine/animationEngine"
import { limitAnimationSteps } from "../../src/engine/stepLimiter"
import type { AnimationStep, TraceEvent } from "../../src/shared/types"
import type { TraceFailureReason } from "../../src/tracer/jsTrace"

function step(id: string): AnimationStep {
  return {
    id,
    title: `Step ${id}`,
    explanation: `Explanation ${id}`,
    visualState: {
      id,
    },
    variables: {
      template: id,
    },
    action: "highlight",
  }
}

describe("animation engine", () => {
  it("merges trace line and variables into template steps without replacing visual state", () => {
    const templateSteps = [step("a"), step("b")]
    const traceEvents: TraceEvent[] = [
      {
        type: "variable_change",
        line: 8,
        variables: {
          index: 0,
        },
      },
    ]

    const merged = mergeTemplateWithTrace(templateSteps, traceEvents)

    expect(merged[0]).toEqual({
      ...templateSteps[0],
      codeLine: 8,
      variables: {
        template: "a",
        index: 0,
      },
    })
    expect(merged[1]).toEqual(templateSteps[1])
  })

  it("limits long animations while preserving the final step", () => {
    const limited = limitAnimationSteps([step("0"), step("1"), step("2"), step("3"), step("4")], 3)

    expect(limited.map((item) => item.id)).toEqual(["0", "1", "4"])
  })

  it("keeps template animation for every kind of trace failure", () => {
    const templateSteps = [step("a"), step("b")]
    const failures: TraceFailureReason[] = [
      "TIMEOUT",
      "RUNTIME_ERROR",
      "INSTRUMENTATION_FAILED",
      "OUTPUT_LIMIT",
      "RUNTIME_LOAD_FAILED",
      "TRACE_UNAVAILABLE",
      "UNSUPPORTED_LANGUAGE",
    ]

    for (const reason of failures) {
      const merged = applyTraceResult(templateSteps, { ok: false, reason, message: `failed: ${reason}` })
      expect(merged).toEqual(templateSteps)
    }
  })
})
