import { describe, expect, it } from "vitest"

import { applyTraceResult } from "../../src/engine/animationEngine"
import type { AnimationStep } from "../../src/shared/types"
import { executeJsTrace } from "../../src/tracer/jsTrace"
import type { TraceWorkerLike } from "../../src/tracer/traceController"
import { runJsTrace } from "../../src/tracer/traceController"

const twoSumSolution = `
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}
`

/**
 * A worker stand-in that runs the trace synchronously in-process via the same
 * pure function the real worker uses. It exercises the full message protocol
 * (postMessage in, onmessage out) without spawning a thread.
 */
function inProcessWorkerFactory(): () => TraceWorkerLike {
  return () => {
    const worker: TraceWorkerLike = {
      onmessage: null,
      onerror: null,
      postMessage(request) {
        queueMicrotask(() => {
          if (request.type !== "RUN_JS_TRACE") {
            return
          }
          const response = executeJsTrace(request)
          worker.onmessage?.({ data: response })
        })
      },
      terminate() {
        /* no-op for the in-process stand-in */
      },
    }
    return worker
  }
}

function templateSteps(): AnimationStep[] {
  return [
    {
      id: "a",
      title: "Step a",
      explanation: "first",
      visualState: { id: "a" },
      variables: { template: "a" },
      action: "highlight",
    },
    {
      id: "b",
      title: "Step b",
      explanation: "second",
      visualState: { id: "b" },
      variables: { template: "b" },
      action: "move_pointer",
    },
  ]
}

describe("js trace controller", () => {
  it("produces function_call, loop, variable_change, and return events", async () => {
    const result = await runJsTrace(
      {
        language: "javascript",
        code: twoSumSolution,
        entry: "twoSum",
        args: [
          [2, 7, 11, 15],
          9,
        ],
      },
      { createJsWorker: inProcessWorkerFactory() },
    )

    expect(result.ok).toBe(true)
    if (!result.ok) {
      return
    }

    const types = new Set(result.events.map((event) => event.type))
    expect(types.has("function_call")).toBe(true)
    expect(types.has("loop")).toBe(true)
    expect(types.has("variable_change")).toBe(true)
    expect(types.has("return")).toBe(true)
    expect(result.returnValue).toEqual([0, 1])

    const callEvent = result.events.find((event) => event.type === "function_call")
    expect(callEvent?.variables).toMatchObject({ target: 9 })

    const returnEvent = result.events.find((event) => event.type === "return")
    expect(returnEvent?.variables).toMatchObject({ __return: [0, 1] })
  })

  it("returns a typed timeout failure when the step budget is exceeded", async () => {
    const infiniteLoop = "function spin() { let i = 0; while (true) { i = i + 1; } return i; }"

    const result = await runJsTrace(
      {
        language: "javascript",
        code: infiniteLoop,
        entry: "spin",
        args: [],
        limits: { maxProbeCalls: 500 },
      },
      { createJsWorker: inProcessWorkerFactory() },
    )

    expect(result.ok).toBe(false)
    if (result.ok) {
      return
    }
    expect(result.reason).toBe("TIMEOUT")
  })

  it("terminates the worker and reports TIMEOUT when it never responds", async () => {
    let terminated = false
    const stalledWorkerFactory = (): TraceWorkerLike => ({
      onmessage: null,
      onerror: null,
      postMessage() {
        /* never responds */
      },
      terminate() {
        terminated = true
      },
    })

    const result = await runJsTrace(
      { language: "javascript", code: twoSumSolution, entry: "twoSum", args: [[2, 7], 9] },
      { createJsWorker: stalledWorkerFactory, timeoutMs: 10 },
    )

    expect(result.ok).toBe(false)
    if (result.ok) {
      return
    }
    expect(result.reason).toBe("TIMEOUT")
    expect(terminated).toBe(true)
  })

  it("reports a runtime error without throwing for invalid code", async () => {
    const result = await runJsTrace(
      { language: "javascript", code: "function boom() { return notDefined + 1; }", entry: "boom", args: [] },
      { createJsWorker: inProcessWorkerFactory() },
    )

    expect(result.ok).toBe(false)
    if (result.ok) {
      return
    }
    expect(result.reason).toBe("RUNTIME_ERROR")
  })

  it("reports unsupported language without constructing a worker", async () => {
    const result = await runJsTrace(
      { language: "python", code: "", entry: "solve", args: [] },
      {
        createJsWorker: () => {
          throw new Error("worker should not be created for python")
        },
      },
    )

    expect(result.ok).toBe(false)
    if (result.ok) {
      return
    }
    expect(result.reason).toBe("UNSUPPORTED_LANGUAGE")
  })
})

describe("trace fallback in the animation engine", () => {
  it("keeps template animation unchanged when the trace fails", () => {
    const steps = templateSteps()
    const merged = applyTraceResult(steps, { ok: false, reason: "TIMEOUT", message: "step budget exceeded" })
    expect(merged).toEqual(steps)
  })

  it("overlays trace variables and code line when the trace succeeds", () => {
    const steps = templateSteps()
    const merged = applyTraceResult(steps, {
      ok: true,
      returnValue: null,
      truncated: false,
      events: [
        {
          type: "variable_change",
          line: 4,
          variables: { i: 0 },
        },
      ],
    })

    expect(merged[0]).toEqual({
      ...steps[0],
      codeLine: 4,
      variables: { template: "a", i: 0 },
    })
    expect(merged[1]).toEqual(steps[1])
  })
})
