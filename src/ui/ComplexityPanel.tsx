import type { ComplexitySummary } from "../templates/templateTypes"

export type ComplexityPanelProps = {
  complexity?: ComplexitySummary
  /** Optional AI-generated insight; labelled so users know the source. */
  aiInsight?: string
}

export function ComplexityPanel({ complexity, aiInsight }: ComplexityPanelProps) {
  return (
    <section className="av-panel av-complexity" aria-label="Complexity">
      <h2>Complexity</h2>
      <div>
        <span>Time</span>
        <strong>{complexity?.time ?? "Pending"}</strong>
      </div>
      <div>
        <span>Space</span>
        <strong>{complexity?.space ?? "Pending"}</strong>
      </div>
      {aiInsight ? (
        <p className="av-ai-insight">
          <span className="av-ai-tag">AI</span>
          {aiInsight}
        </p>
      ) : null}
    </section>
  )
}
