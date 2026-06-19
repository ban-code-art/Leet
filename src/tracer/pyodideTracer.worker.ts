import { loadPyodide, type PyodideInterface } from "pyodide"

import type { TraceFailureReason, TraceWorkerResponse } from "./jsTrace"
import { buildPythonHarness, type PythonWorkerRequest } from "./pythonTrace"
import type { TraceStatusMessage } from "./traceController"
import { resolveLimits } from "./traceGuards"
import type { TraceEvent } from "../shared/types"

/**
 * Thin Pyodide trace worker. Pyodide is loaded lazily on the first request and
 * cached; the worker emits `TRACE_STATUS` messages so the UI can show a loading
 * indicator while the multi-megabyte runtime initialises. Every failure path is
 * reported as a typed `TRACE_ERROR` so the controller can fall back to template
 * animation. User code runs entirely inside this worker, isolated from the page
 * and extension APIs.
 */
type Outbound = TraceWorkerResponse | TraceStatusMessage

type WorkerScope = {
  onmessage: ((event: { data: PythonWorkerRequest }) => void) | null
  postMessage: (response: Outbound) => void
}

/** Shape returned by the Python harness once converted back to JS. */
type HarnessResult = {
  ok?: boolean
  events?: TraceEvent[]
  returnValue?: unknown
  truncated?: boolean
  reason?: string
  message?: string
}

const ctx = self as unknown as WorkerScope

let runtime: Promise<PyodideInterface> | null = null

function loadRuntime(): Promise<PyodideInterface> {
  if (!runtime) {
    runtime = loadPyodide({ indexURL: new URL("../pyodide/", import.meta.url).href })
  }
  return runtime
}

ctx.onmessage = async (event) => {
  const request = event.data

  let pyodide: PyodideInterface
  try {
    ctx.postMessage({ type: "TRACE_STATUS", status: "loading-runtime" })
    pyodide = await loadRuntime()
  } catch (error) {
    runtime = null
    ctx.postMessage({
      type: "TRACE_ERROR",
      reason: "RUNTIME_LOAD_FAILED",
      message: error instanceof Error ? error.message : "Failed to load Pyodide",
    })
    return
  }

  const globals = pyodide.globals as unknown as {
    set: (key: string, value: unknown) => void
    delete: (key: string) => void
  }

  try {
    ctx.postMessage({ type: "TRACE_STATUS", status: "running" })
    const harness = buildPythonHarness(request.entry, resolveLimits(request.limits))
    globals.set("_AV_SOURCE", request.code)
    globals.set("_AV_ARGS", pyodide.toPy(request.args))

    const proxy = (await pyodide.runPythonAsync(harness)) as {
      toJs?: (options: unknown) => unknown
      destroy?: () => void
    }
    const result = (typeof proxy?.toJs === "function"
      ? proxy.toJs({ dict_converter: Object.fromEntries })
      : proxy) as HarnessResult
    proxy?.destroy?.()

    if (result?.ok) {
      ctx.postMessage({
        type: "TRACE_RESULT",
        events: result.events ?? [],
        returnValue: result.returnValue ?? null,
        truncated: Boolean(result.truncated),
      })
    } else {
      ctx.postMessage({
        type: "TRACE_ERROR",
        reason: (result?.reason as TraceFailureReason) ?? "RUNTIME_ERROR",
        message: result?.message ?? "Python trace failed",
      })
    }
  } catch (error) {
    ctx.postMessage({
      type: "TRACE_ERROR",
      reason: "RUNTIME_ERROR",
      message: error instanceof Error ? error.message : "Python trace failed",
    })
  } finally {
    try {
      globals.delete("_AV_SOURCE")
      globals.delete("_AV_ARGS")
    } catch {
      /* globals already cleared */
    }
  }
}
