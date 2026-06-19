/**
 * Pure guard helpers shared by the JavaScript tracer. They keep tracing
 * "best effort": every helper bounds runtime, recursion depth, and serialized
 * output size so that user code can never make the tracer hang or balloon the
 * trace payload that crosses the worker boundary.
 */

export type TraceLimits = {
  /** Hard ceiling on probe invocations. Exceeding it aborts as a timeout. */
  maxProbeCalls: number
  /** Wall-clock ceiling in milliseconds for a single trace execution. */
  maxRuntimeMs: number
  /** Maximum number of recorded events; further events are dropped. */
  maxEvents: number
  /** Maximum recursion depth when capturing a single value. */
  maxValueDepth: number
  /** Maximum entries captured from an array, object, Map, or Set. */
  maxValueEntries: number
  /** Maximum captured string length before truncation. */
  maxStringLength: number
}

export const defaultTraceLimits: TraceLimits = {
  maxProbeCalls: 200_000,
  maxRuntimeMs: 1_500,
  maxEvents: 1_500,
  maxValueDepth: 4,
  maxValueEntries: 50,
  maxStringLength: 200,
}

export function resolveLimits(overrides?: Partial<TraceLimits>): TraceLimits {
  return { ...defaultTraceLimits, ...overrides }
}

/** Thrown when probe calls or wall-clock runtime exceed the configured budget. */
export class TraceBudgetError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "TraceBudgetError"
  }
}

/**
 * Tracks probe invocations and elapsed time. `tick()` is called on every probe;
 * it throws a {@link TraceBudgetError} once either budget is exhausted, which is
 * how infinite loops are caught deterministically without a real worker thread.
 */
export function createStepBudget(limits: TraceLimits, now: () => number = Date.now) {
  const start = now()
  let calls = 0

  return {
    tick(): void {
      calls += 1
      if (calls > limits.maxProbeCalls) {
        throw new TraceBudgetError(`Exceeded ${limits.maxProbeCalls} traced steps`)
      }
      if (now() - start > limits.maxRuntimeMs) {
        throw new TraceBudgetError(`Exceeded ${limits.maxRuntimeMs}ms trace runtime`)
      }
    },
    get count(): number {
      return calls
    },
  }
}

/**
 * Converts an arbitrary runtime value into a JSON-safe snapshot, bounding depth,
 * breadth, and string length. Circular references and unsupported types degrade
 * to readable placeholders rather than throwing.
 */
export function captureValue(value: unknown, limits: TraceLimits, depth = 0, seen = new WeakSet<object>()): unknown {
  if (value === null) {
    return null
  }

  const valueType = typeof value
  if (valueType === "number" || valueType === "boolean") {
    return value
  }
  if (valueType === "bigint") {
    return `${(value as bigint).toString()}n`
  }
  if (valueType === "string") {
    const text = value as string
    return text.length > limits.maxStringLength ? `${text.slice(0, limits.maxStringLength)}…` : text
  }
  if (valueType === "undefined") {
    return "undefined"
  }
  if (valueType === "function") {
    return `[Function ${(value as { name?: string }).name || "anonymous"}]`
  }
  if (valueType === "symbol") {
    return (value as symbol).toString()
  }

  // Object-like values below this point.
  const objectValue = value as object
  if (seen.has(objectValue)) {
    return "[Circular]"
  }
  if (depth >= limits.maxValueDepth) {
    return "[MaxDepth]"
  }
  seen.add(objectValue)

  try {
    if (Array.isArray(value)) {
      const items = value.slice(0, limits.maxValueEntries).map((item) => captureValue(item, limits, depth + 1, seen))
      if (value.length > limits.maxValueEntries) {
        items.push(`…(+${value.length - limits.maxValueEntries})`)
      }
      return items
    }

    if (value instanceof Map) {
      const entries: Record<string, unknown> = { __type: "Map" }
      let count = 0
      for (const [key, item] of value.entries()) {
        if (count >= limits.maxValueEntries) {
          entries["…"] = `(+${value.size - count})`
          break
        }
        entries[String(key)] = captureValue(item, limits, depth + 1, seen)
        count += 1
      }
      return entries
    }

    if (value instanceof Set) {
      const items = [...value].slice(0, limits.maxValueEntries).map((item) => captureValue(item, limits, depth + 1, seen))
      return { __type: "Set", values: items }
    }

    const record = value as Record<string, unknown>
    const result: Record<string, unknown> = {}
    const keys = Object.keys(record).slice(0, limits.maxValueEntries)
    for (const key of keys) {
      result[key] = captureValue(record[key], limits, depth + 1, seen)
    }
    return result
  } finally {
    seen.delete(objectValue)
  }
}

export function captureVariables(
  variables: Record<string, unknown>,
  limits: TraceLimits,
): Record<string, unknown> {
  const captured: Record<string, unknown> = {}
  for (const key of Object.keys(variables)) {
    captured[key] = captureValue(variables[key], limits)
  }
  return captured
}
