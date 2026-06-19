import type { TraceLimits } from "./traceGuards"

/** Message posted to the Pyodide trace worker. */
export type PythonWorkerRequest = {
  type: "RUN_PYTHON_TRACE"
  code: string
  entry: string
  args: unknown[]
  limits?: Partial<TraceLimits>
}

const pythonIdentifier = /^[A-Za-z_][A-Za-z0-9_]*$/

export type PythonHarnessLimits = Pick<TraceLimits, "maxProbeCalls" | "maxEvents">

/**
 * Builds a Python program that traces the user's solution with `sys.settrace`.
 * The worker sets `_AV_SOURCE` (user code) and `_AV_ARGS` (entry arguments) as
 * globals before running this program; the program compiles the user code under
 * the `<user>` filename so the tracer only records user frames, invokes the
 * entry function, and returns a JSON-serialisable result dict.
 *
 * The probe budget mirrors the JavaScript tracer: exceeding `maxProbeCalls`
 * raises, which surfaces as a typed TIMEOUT instead of hanging the runtime.
 */
export function buildPythonHarness(entry: string, limits: PythonHarnessLimits): string {
  if (!pythonIdentifier.test(entry)) {
    throw new Error(`Invalid python entry identifier: ${entry}`)
  }

  return `
import sys, json

_AV_EVENTS = []
_AV_MAX_CALLS = ${limits.maxProbeCalls}
_AV_MAX_EVENTS = ${limits.maxEvents}
_AV_CALLS = [0]
_AV_TRUNCATED = [False]


def _av_safe(value):
    try:
        json.dumps(value)
        return value
    except Exception:
        try:
            return repr(value)
        except Exception:
            return "<unserializable>"


def _av_locals(frame):
    snapshot = {}
    for key, value in list(frame.f_locals.items()):
        if key.startswith("_av") or key.startswith("__av"):
            continue
        snapshot[key] = _av_safe(value)
    return snapshot


def _av_record(event):
    if len(_AV_EVENTS) < _AV_MAX_EVENTS:
        _AV_EVENTS.append(event)
    else:
        _AV_TRUNCATED[0] = True


def _av_trace(frame, event, arg):
    if frame.f_code.co_filename != "<user>":
        return _av_trace
    _AV_CALLS[0] += 1
    if _AV_CALLS[0] > _AV_MAX_CALLS:
        raise RuntimeError("trace budget exceeded")
    line = frame.f_lineno
    if event == "call":
        _av_record({"type": "function_call", "line": line, "variables": _av_locals(frame)})
    elif event == "line":
        _av_record({"type": "variable_change", "line": line, "variables": _av_locals(frame)})
    elif event == "return":
        _av_record({"type": "return", "line": line, "variables": {"__return": _av_safe(arg)}})
    return _av_trace


def _av_run(user_args):
    namespace = {}
    try:
        compiled = compile(_AV_SOURCE, "<user>", "exec")
        exec(compiled, namespace)
    except Exception as error:
        return {"ok": False, "reason": "RUNTIME_ERROR", "message": str(error)}
    fn = namespace.get("${entry}")
    if not callable(fn):
        return {"ok": False, "reason": "TRACE_UNAVAILABLE", "message": "entry function ${entry} not found"}
    sys.settrace(_av_trace)
    try:
        result = fn(*list(user_args))
    except RuntimeError as error:
        if str(error) == "trace budget exceeded":
            return {"ok": False, "reason": "TIMEOUT", "message": "trace budget exceeded"}
        return {"ok": False, "reason": "RUNTIME_ERROR", "message": str(error)}
    except Exception as error:
        return {"ok": False, "reason": "RUNTIME_ERROR", "message": str(error)}
    finally:
        sys.settrace(None)
    return {
        "ok": True,
        "events": _AV_EVENTS,
        "returnValue": _av_safe(result),
        "truncated": _AV_TRUNCATED[0],
    }


_av_run(_AV_ARGS)
`
}
