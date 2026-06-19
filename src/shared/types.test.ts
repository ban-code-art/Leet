import { describe, expect, expectTypeOf, it } from "vitest"

import type {
  AnimationAction,
  AnimationStep,
  ProblemContext,
  SupportedLanguage,
  TraceEvent,
} from "./types"

describe("shared type contracts", () => {
  it("accepts the documented problem, trace, and animation shapes", () => {
    const language: SupportedLanguage = "javascript"
    const context: ProblemContext = {
      problemId: "1",
      slug: "two-sum",
      title: "Two Sum",
      language,
      code: "function twoSum(nums, target) { return [] }",
      sampleInput: "[2,7,11,15], 9",
    }
    const trace: TraceEvent = {
      type: "function_call",
      line: 1,
      variables: { nums: [2, 7, 11, 15], target: 9 },
      payload: { name: "twoSum" },
    }
    const action: AnimationAction = "highlight"
    const step: AnimationStep = {
      id: "step-1",
      title: "Inspect current value",
      explanation: "The current value is compared with its complement.",
      codeLine: 1,
      visualState: { highlightedIndex: 0 },
      variables: { current: 2 },
      action,
    }

    expect(context.language).toBe("javascript")
    expect(trace.type).toBe("function_call")
    expect(step.action).toBe("highlight")
    expectTypeOf(context.templateId).toEqualTypeOf<string | undefined>()
    expectTypeOf(step.variables).toEqualTypeOf<Record<string, unknown>>()
  })
})
