import { executeJsTrace, type TraceWorkerRequest, type TraceWorkerResponse } from "./jsTrace"

/**
 * Thin dedicated-worker shell. All tracing logic lives in `executeJsTrace`,
 * which never throws, so the worker simply forwards the request and posts back
 * the typed response. User code therefore runs here — isolated from the page,
 * its cookies/storage, and any extension APIs.
 */
type WorkerScope = {
  onmessage: ((event: { data: TraceWorkerRequest }) => void) | null
  postMessage: (response: TraceWorkerResponse) => void
}

const ctx = self as unknown as WorkerScope

ctx.onmessage = (event) => {
  ctx.postMessage(executeJsTrace(event.data))
}
