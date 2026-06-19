import type { TraceEvent } from "../shared/types"
import type { TraceFailureReason, TraceRequest, TraceWorkerRequest, TraceWorkerResponse } from "./jsTrace"

export type TraceResult =
  | { ok: true; events: TraceEvent[]; returnValue: unknown; truncated: boolean }
  | { ok: false; reason: TraceFailureReason; message: string }

/** The subset of the Worker interface the controller depends on. */
export type TraceWorkerLike = {
  onmessage: ((event: { data: TraceWorkerResponse }) => void) | null
  onerror: ((event: { message?: string }) => void) | null
  postMessage: (request: TraceWorkerRequest) => void
  terminate: () => void
}

export type TraceControllerDeps = {
  /** Injectable worker factory; defaults to the real module worker. */
  createJsWorker?: () => TraceWorkerLike
  /** Wall-clock ceiling before the worker is terminated and TIMEOUT returned. */
  timeoutMs?: number
}

const defaultTimeoutMs = 2_000

function defaultCreateJsWorker(): TraceWorkerLike {
  return new Worker(new URL("./jsTracer.worker.ts", import.meta.url), { type: "module" }) as unknown as TraceWorkerLike
}

function toResult(response: TraceWorkerResponse): TraceResult {
  if (response.type === "TRACE_RESULT") {
    return { ok: true, events: response.events, returnValue: response.returnValue, truncated: response.truncated }
  }
  return { ok: false, reason: response.reason, message: response.message }
}

/**
 * Runs a JavaScript trace through a worker, enforcing a wall-clock timeout and
 * mapping every outcome to a typed {@link TraceResult}. Tracing is best effort:
 * callers fall back to template animation whenever `ok` is false.
 */
export function runJsTrace(request: TraceRequest, deps: TraceControllerDeps = {}): Promise<TraceResult> {
  if (request.language !== "javascript") {
    return Promise.resolve({
      ok: false,
      reason: "UNSUPPORTED_LANGUAGE",
      message: `JavaScript tracer cannot run language "${request.language}"`,
    })
  }

  const createWorker = deps.createJsWorker ?? defaultCreateJsWorker
  const timeoutMs = deps.timeoutMs ?? defaultTimeoutMs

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

    worker.onmessage = (event) => finish(toResult(event.data))
    worker.onerror = (event) =>
      finish({ ok: false, reason: "RUNTIME_ERROR", message: event.message ?? "Trace worker error" })

    worker.postMessage({
      type: "RUN_JS_TRACE",
      code: request.code,
      entry: request.entry,
      args: request.args,
      limits: request.limits,
    })
  })
}
