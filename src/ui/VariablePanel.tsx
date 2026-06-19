export type VariablePanelProps = {
  variables: Record<string, unknown>
}

export function VariablePanel({ variables }: VariablePanelProps) {
  const entries = Object.entries(variables)

  return (
    <section className="av-panel" aria-label="Variables">
      <h2>Variables</h2>
      <dl className="av-variables">
        {entries.length > 0 ? (
          entries.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{formatValue(value)}</dd>
            </div>
          ))
        ) : (
          <div>
            <dt>state</dt>
            <dd>empty</dd>
          </div>
        )}
      </dl>
    </section>
  )
}

function formatValue(value: unknown): string {
  if (value === null) {
    return "null"
  }

  if (typeof value === "object") {
    return JSON.stringify(value)
  }

  return String(value)
}
