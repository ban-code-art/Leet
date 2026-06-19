import { describe, expect, it } from "vitest"

import { mergeTemplateWithTrace } from "../../src/engine/animationEngine"
import { limitAnimationSteps } from "../../src/engine/stepLimiter"
import type { AnimationStep, TraceEvent } from "../../src/shared/types"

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
})
