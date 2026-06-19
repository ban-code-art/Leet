import { describe, expect, it } from "vitest"

import {
  adapterErrorToReason,
  describeDegradation,
  traceFailureToReason,
} from "../../src/shared/errors"

describe("degradation notices", () => {
  it("describes every degradation reason with non-empty user-facing copy", () => {
    const reasons = [
      "PAGE_UNREADABLE",
      "UNSUPPORTED_PROBLEM",
      "UNSUPPORTED_LANGUAGE",
      "TEMPLATE_FALLBACK",
      "TRACE_FAILED",
      "RUNTIME_LOAD_FAILED",
      "AI_UNAVAILABLE",
    ] as const

    for (const reason of reasons) {
      const notice = describeDegradation(reason)
      expect(notice.reason).toBe(reason)
      expect(notice.title.length).toBeGreaterThan(0)
      expect(notice.detail.length).toBeGreaterThan(0)
      expect(["info", "warning"]).toContain(notice.severity)
    }
  })

  it("lets callers override the detail copy", () => {
    const notice = describeDegradation("TRACE_FAILED", "custom detail")
    expect(notice.detail).toBe("custom detail")
  })

  it("maps adapter error codes to degradation reasons", () => {
    expect(adapterErrorToReason("NOT_LEETCODE_PROBLEM_PAGE")).toBe("PAGE_UNREADABLE")
    expect(adapterErrorToReason("CODE_NOT_FOUND")).toBe("PAGE_UNREADABLE")
    expect(adapterErrorToReason("UNSUPPORTED_LANGUAGE")).toBe("UNSUPPORTED_LANGUAGE")
  })

  it("maps trace failure reasons to degradation reasons", () => {
    expect(traceFailureToReason("TIMEOUT")).toBe("TRACE_FAILED")
    expect(traceFailureToReason("RUNTIME_ERROR")).toBe("TRACE_FAILED")
    expect(traceFailureToReason("RUNTIME_LOAD_FAILED")).toBe("RUNTIME_LOAD_FAILED")
    expect(traceFailureToReason("UNSUPPORTED_LANGUAGE")).toBe("UNSUPPORTED_LANGUAGE")
  })
})
