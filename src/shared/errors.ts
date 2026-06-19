import type { LeetCodeAdapterErrorCode } from "../content/leetcodeAdapter"
import type { TraceFailureReason } from "../tracer/jsTrace"

/**
 * Unified degradation model. Every recoverable failure — page parsing, missing
 * template, trace failure, Pyodide load failure, or AI unavailability — maps to
 * one of these reasons so the UI can always show a clear, non-blank notice
 * instead of an empty panel.
 */
export type DegradationReason =
  | "PAGE_UNREADABLE"
  | "UNSUPPORTED_PROBLEM"
  | "UNSUPPORTED_LANGUAGE"
  | "TEMPLATE_FALLBACK"
  | "TRACE_FAILED"
  | "RUNTIME_LOAD_FAILED"
  | "AI_UNAVAILABLE"

export type DegradationSeverity = "info" | "warning"

export type DegradationNotice = {
  reason: DegradationReason
  title: string
  detail: string
  severity: DegradationSeverity
}

const degradationCopy: Record<DegradationReason, { title: string; detail: string; severity: DegradationSeverity }> = {
  PAGE_UNREADABLE: {
    title: "页面识别失败",
    detail: "无法读取当前力扣题目，请刷新页面或确认这是题目页。",
    severity: "warning",
  },
  UNSUPPORTED_PROBLEM: {
    title: "暂不支持该题",
    detail: "该题目还没有内置动画模板，仍可查看通用提示与代码面板。",
    severity: "warning",
  },
  UNSUPPORTED_LANGUAGE: {
    title: "暂不支持该语言",
    detail: "代码追踪目前仅支持 JavaScript 与 Python，已使用模板动画演示。",
    severity: "warning",
  },
  TEMPLATE_FALLBACK: {
    title: "使用模板动画",
    detail: "代码追踪不可用，已回退到题目模板动画继续演示。",
    severity: "info",
  },
  TRACE_FAILED: {
    title: "代码追踪失败",
    detail: "无法追踪当前代码，已使用模板动画继续演示。",
    severity: "info",
  },
  RUNTIME_LOAD_FAILED: {
    title: "Python 运行时加载失败",
    detail: "Pyodide 未能加载，已回退到模板动画。",
    severity: "info",
  },
  AI_UNAVAILABLE: {
    title: "AI 解释不可用",
    detail: "AI 增强未启用或调用失败，已显示离线解释。",
    severity: "info",
  },
}

export function describeDegradation(reason: DegradationReason, detailOverride?: string): DegradationNotice {
  const base = degradationCopy[reason]
  return {
    reason,
    title: base.title,
    detail: detailOverride ?? base.detail,
    severity: base.severity,
  }
}

export function adapterErrorToReason(code: LeetCodeAdapterErrorCode): DegradationReason {
  if (code === "UNSUPPORTED_LANGUAGE") {
    return "UNSUPPORTED_LANGUAGE"
  }
  return "PAGE_UNREADABLE"
}

export function traceFailureToReason(reason: TraceFailureReason): DegradationReason {
  if (reason === "UNSUPPORTED_LANGUAGE") {
    return "UNSUPPORTED_LANGUAGE"
  }
  if (reason === "RUNTIME_LOAD_FAILED") {
    return "RUNTIME_LOAD_FAILED"
  }
  return "TRACE_FAILED"
}
