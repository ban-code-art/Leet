import type { ComplexitySummary } from "../templates/templateTypes"

export type ComplexityPanelProps = {
  complexity?: ComplexitySummary
}

export function ComplexityPanel({ complexity }: ComplexityPanelProps) {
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
    </section>
  )
}
