import { describe, expect, it } from "vitest"

import { buildPythonHarness } from "../../src/tracer/pythonTrace"
import type { TraceWorkerLike } from "../../src/tracer/traceController"
import { runPythonTrace, runTrace } from "../../src/tracer/traceController"

/**
 * A worker stand-in that plays a scripted sequence of outbound messages when it
 * receives a request — the stand-in for a real Pyodide worker. It lets us test
 * the controller's status handling, success mapping, load-failure mapping, and
 * timeout/termination without loading the multi-megabyte Python runtime.
 */
function scriptedWorker(script: (worker: TraceWorkerLike) => void): () => TraceWorkerLike {
  return () => {
    const worker: TraceWorkerLike = {
      onmessage: null,
      onerror: null,
      postMessage() {
        queueMicrotask(() => script(worker))
      },
      terminate() {
        /* no-op */
      },
    }
    return worker
  }
}

describe("python trace controller", () => {
  it("forwards runtime status and returns events on success", async () => {
    const statuses: string[] = []

    const result = await runPythonTrace(
      { language: "python", code: "def solve(n):\n    return n", entry: "solve", args: [2] },
      {
        onStatus: (status) => statuses.push(status),
        createPythonWorker: scriptedWorker((worker) => {
          worker.onmessage?.({ data: { type: "TRACE_STATUS", status: "loading-runtime" } })
          worker.onmessage?.({ data: { type: "TRACE_STATUS", status: "running" } })
          worker.onmessage?.({
            data: {
              type: "TRACE_RESULT",
              returnValue: 2,
              truncated: false,
              events: [
                { type: "function_call", line: 1, variables: { n: 2 } },
                { type: "return", line: 2, variables: { __return: 2 } },
              ],
            },
          })
        }),
      },
    )

    expect(result.ok).toBe(true)
    if (!result.ok) {
      return
    }
    expect(result.events.map((event) => event.type)).toEqual(["function_call", "return"])
    expect(statuses).toEqual(["loading-runtime", "running"])
  })

  it("maps a Pyodide load failure to a typed recoverable result", async () => {
    const result = await runPythonTrace(
      { language: "python", code: "", entry: "solve", args: [] },
      {
        createPythonWorker: scriptedWorker((worker) => {
          worker.onmessage?.({
            data: { type: "TRACE_ERROR", reason: "RUNTIME_LOAD_FAILED", message: "network unavailable" },
          })
        }),
      },
    )

    expect(result.ok).toBe(false)
    if (result.ok) {
      return
    }
    expect(result.reason).toBe("RUNTIME_LOAD_FAILED")
  })

  it("terminates and reports TIMEOUT when the python worker stalls", async () => {
    let terminated = false
    const result = await runPythonTrace(
      { language: "python", code: "", entry: "solve", args: [] },
      {
        timeoutMs: 10,
        createPythonWorker: () => ({
          onmessage: null,
          onerror: null,
          postMessage() {
            /* never responds */
          },
          terminate() {
            terminated = true
          },
        }),
      },
    )

    expect(result.ok).toBe(false)
    if (result.ok) {
      return
    }
    expect(result.reason).toBe("TIMEOUT")
    expect(terminated).toBe(true)
  })

  it("rejects a non-python request without constructing a worker", async () => {
    const result = await runPythonTrace(
      { language: "javascript", code: "", entry: "solve", args: [] },
      {
        createPythonWorker: () => {
          throw new Error("python worker should not be created for javascript")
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

describe("runTrace dispatcher", () => {
  it("routes python requests through the python worker", async () => {
    const result = await runTrace(
      { language: "python", code: "def f():\n    return 1", entry: "f", args: [] },
      {
        createPythonWorker: scriptedWorker((worker) => {
          worker.onmessage?.({
            data: { type: "TRACE_RESULT", returnValue: 1, truncated: false, events: [] },
          })
        }),
      },
    )
    expect(result.ok).toBe(true)
  })
})

describe("python harness builder", () => {
  it("builds a sys.settrace harness that runs the entry and serializes events", () => {
    const harness = buildPythonHarness("twoSum", { maxProbeCalls: 500, maxEvents: 200 })
    expect(harness).toContain("sys.settrace")
    expect(harness).toContain("twoSum")
    expect(harness).toContain("json.dumps")
    expect(harness).toContain("500")
  })

  it("rejects an invalid entry identifier", () => {
    expect(() => buildPythonHarness("bad name)", { maxProbeCalls: 1, maxEvents: 1 })).toThrow()
  })
})
