import type { TraceEvent } from "../shared/types"
import type { TraceFailureReason, TraceRequest, TraceWorkerRequest, TraceWorkerResponse } from "./jsTrace"
import type { PythonWorkerRequest } from "./pythonTrace"

export type TraceResult =
  | { ok: true; events: TraceEvent[]; returnValue: unknown; truncated: boolean }
  | { ok: false; reason: TraceFailureReason; message: string }

/** Runtime status surfaced while a trace runs (e.g. Pyodide initialisation). */
export type TraceRuntimeStatus = "loading-runtime" | "running"

export type TraceStatusMessage = { type: "TRACE_STATUS"; status: TraceRuntimeStatus }

/** Messages a worker may post back: a final response or an interim status. */
export type TraceWorkerOutbound = TraceWorkerResponse | TraceStatusMessage

/** Messages a worker may receive. */
export type TraceWorkerInbound = TraceWorkerRequest | PythonWorkerRequest

/** The subset of the Worker interface the controller depends on. */
export type TraceWorkerLike = {
  onmessage: ((event: { data: TraceWorkerOutbound }) => void) | null
  onerror: ((event: { message?: string }) => void) | null
  postMessage: (request: TraceWorkerInbound) => void
  terminate: () => void
}

export type TraceControllerDeps = {
  /** Injectable JS worker factory; defaults to the real module worker. */
  createJsWorker?: () => TraceWorkerLike
  /** Injectable Python worker factory; defaults to the real module worker. */
  createPythonWorker?: () => TraceWorkerLike
  /** Wall-clock ceiling before the worker is terminated and TIMEOUT returned. */
  timeoutMs?: number
  /** Called with interim runtime status (e.g. Pyodide loading). */
  onStatus?: (status: TraceRuntimeStatus) => void
}

const defaultTimeoutMs = 2_000

function defaultCreateJsWorker(): TraceWorkerLike {
  return new Worker(new URL("./jsTracer.worker.ts", import.meta.url), { type: "module" }) as unknown as TraceWorkerLike
}

function defaultCreatePythonWorker(): TraceWorkerLike {
  return new Worker(new URL("./pyodideTracer.worker.ts", import.meta.url), {
    type: "module",
  }) as unknown as TraceWorkerLike
}

function toResult(response: TraceWorkerResponse): TraceResult {
  if (response.type === "TRACE_RESULT") {
    return { ok: true, events: response.events, returnValue: response.returnValue, truncated: response.truncated }
  }
  return { ok: false, reason: response.reason, message: response.message }
}

/**
 * Shared worker orchestration: posts a request, forwards interim status, and
 * enforces a wall-clock timeout that terminates the worker. Every outcome maps
 * to a typed {@link TraceResult}; the promise never rejects.
 */
function runWithWorker(
  createWorker: () => TraceWorkerLike,
  message: TraceWorkerInbound,
  timeoutMs: number,
  onStatus?: (status: TraceRuntimeStatus) => void,
): Promise<TraceResult> {
  let worker: TraceWorkerLike
  try {
    worker = createWorker()
  } catch (error) {
    return Promise.resolve({
      ok: false,
      reason: "TRACE_UNAVAILABLE",
      message: error instanceof Error ? error.message : "Failed to start trace worker",
    })
  }

  return new Promise<TraceResult>((resolve) => {
    let settled = false

    const finish = (result: TraceResult) => {
      if (settled) {
        return
      }
      settled = true
      clearTimeout(timer)
      worker.terminate()
      resolve(result)
    }

    const timer = setTimeout(() => {
      finish({ ok: false, reason: "TIMEOUT", message: `Trace exceeded ${timeoutMs}ms` })
    }, timeoutMs)

    worker.onmessage = (event) => {
      const data = event.data
      if (data.type === "TRACE_STATUS") {
        onStatus?.(data.status)
        return
      }
      finish(toResult(data))
    }
    worker.onerror = (event) =>
      finish({ ok: false, reason: "RUNTIME_ERROR", message: event.message ?? "Trace worker error" })

    worker.postMessage(message)
  })
}

/** Runs a JavaScript trace. Returns UNSUPPORTED_LANGUAGE for other languages. */
export function runJsTrace(request: TraceRequest, deps: TraceControllerDeps = {}): Promise<TraceResult> {
  if (request.language !== "javascript") {
    return Promise.resolve({
      ok: false,
      reason: "UNSUPPORTED_LANGUAGE",
      message: `JavaScript tracer cannot run language "${request.language}"`,
    })
  }

  return runWithWorker(
    deps.createJsWorker ?? defaultCreateJsWorker,
    { type: "RUN_JS_TRACE", code: request.code, entry: request.entry, args: request.args, limits: request.limits },
    deps.timeoutMs ?? defaultTimeoutMs,
    deps.onStatus,
  )
}

/** Runs a Python trace via Pyodide. Returns UNSUPPORTED_LANGUAGE otherwise. */
export function runPythonTrace(request: TraceRequest, deps: TraceControllerDeps = {}): Promise<TraceResult> {
  if (request.language !== "python") {
    return Promise.resolve({
      ok: false,
      reason: "UNSUPPORTED_LANGUAGE",
      message: `Python tracer cannot run language "${request.language}"`,
    })
  }

  return runWithWorker(
    deps.createPythonWorker ?? defaultCreatePythonWorker,
    { type: "RUN_PYTHON_TRACE", code: request.code, entry: request.entry, args: request.args, limits: request.limits },
    deps.timeoutMs ?? defaultTimeoutMs,
    deps.onStatus,
  )
}

/** Dispatches a trace request to the worker for its language. */
export function runTrace(request: TraceRequest, deps: TraceControllerDeps = {}): Promise<TraceResult> {
  if (request.language === "javascript") {
    return runJsTrace(request, deps)
  }
  if (request.language === "python") {
    return runPythonTrace(request, deps)
  }
  return Promise.resolve({
    ok: false,
    reason: "UNSUPPORTED_LANGUAGE",
    message: `Unsupported trace language "${request.language}"`,
  })
}
