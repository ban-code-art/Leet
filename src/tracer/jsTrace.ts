import type { SupportedLanguage, TraceEvent } from "../shared/types"
import { instrumentJavaScript, RETURN_HOOK, TRACE_HOOK } from "./instrumentJs"
import {
  captureValue,
  captureVariables,
  createStepBudget,
  resolveLimits,
  TraceBudgetError,
  type TraceLimits,
} from "./traceGuards"

export type TraceFailureReason =
  | "UNSUPPORTED_LANGUAGE"
  | "TIMEOUT"
  | "RUNTIME_ERROR"
  | "INSTRUMENTATION_FAILED"
  | "OUTPUT_LIMIT"
  | "RUNTIME_LOAD_FAILED"
  | "TRACE_UNAVAILABLE"

/** Public request handed to the trace controller. */
export type TraceRequest = {
  language: SupportedLanguage
  code: string
  entry: string
  args: unknown[]
  limits?: Partial<TraceLimits>
}

/** Message posted to the JS trace worker (language is already resolved). */
export type TraceWorkerRequest = {
  type: "RUN_JS_TRACE"
  code: string
  entry: string
  args: unknown[]
  limits?: Partial<TraceLimits>
}

export type TraceWorkerResponse =
  | { type: "TRACE_RESULT"; events: TraceEvent[]; returnValue: unknown; truncated: boolean }
  | { type: "TRACE_ERROR"; reason: TraceFailureReason; message: string }

const identifierPattern = /^[A-Za-z_$][\w$]*$/

/**
 * Runs the instrumented user code in-process and collects trace events. This is
 * the shared core used by both the real worker and the in-process test harness;
 * it never throws — every failure is returned as a typed `TRACE_ERROR`.
 */
export function executeJsTrace(request: TraceWorkerRequest): TraceWorkerResponse {
  if (!identifierPattern.test(request.entry)) {
    return { type: "TRACE_ERROR", reason: "TRACE_UNAVAILABLE", message: `Invalid entry name: ${request.entry}` }
  }

  const instrumented = instrumentJavaScript(request.code)
  if (!instrumented.ok) {
    return { type: "TRACE_ERROR", reason: instrumented.reason, message: instrumented.message }
  }

  const limits: TraceLimits = resolveLimits(request.limits)
  const budget = createStepBudget(limits)
  const events: TraceEvent[] = []
  let truncated = false

  const record = (event: TraceEvent) => {
    if (events.length < limits.maxEvents) {
      events.push(event)
    } else {
      truncated = true
    }
  }

  const traceHook = (type: TraceEvent["type"], line: number, variables: Record<string, unknown>) => {
    budget.tick()
    record({ type, line, variables: captureVariables(variables ?? {}, limits) })
  }

  const returnHook = <T>(line: number, value: T): T => {
    budget.tick()
    record({ type: "return", line, variables: { __return: captureValue(value, limits) } })
    return value
  }

  let entryFunction: unknown
  try {
    const body = `"use strict";\n${instrumented.code}\n;return (typeof ${request.entry} === "function") ? ${request.entry} : undefined;`
    // eslint-disable-next-line no-new-func -- intentional: user code runs in an isolated worker, never with extension APIs in scope.
    const factory = new Function(TRACE_HOOK, RETURN_HOOK, body)
    entryFunction = factory(traceHook, returnHook)
  } catch (error) {
    return {
      type: "TRACE_ERROR",
      reason: "RUNTIME_ERROR",
      message: error instanceof Error ? error.message : "Failed to evaluate code",
    }
  }

  if (typeof entryFunction !== "function") {
    return {
      type: "TRACE_ERROR",
      reason: "TRACE_UNAVAILABLE",
      message: `Could not find entry function "${request.entry}"`,
    }
  }

  try {
    const returnValue = (entryFunction as (...args: unknown[]) => unknown)(...request.args)
    return { type: "TRACE_RESULT", events, returnValue: captureValue(returnValue, limits), truncated }
  } catch (error) {
    if (error instanceof TraceBudgetError) {
      return { type: "TRACE_ERROR", reason: "TIMEOUT", message: error.message }
    }
    return {
      type: "TRACE_ERROR",
      reason: "RUNTIME_ERROR",
      message: error instanceof Error ? error.message : "User code threw during execution",
    }
  }
}
