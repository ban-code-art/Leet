export type CodePanelProps = {
  code: string
  activeLine?: number
}

export function CodePanel({ code, activeLine }: CodePanelProps) {
  const lines = code ? code.split("\n") : ["No code detected."]

  return (
    <section className="av-panel" aria-label="Code">
      <h2>Code</h2>
      <pre className="av-code">
        {lines.map((line, index) => {
          const lineNumber = index + 1
          return (
            <span className={lineNumber === activeLine ? "av-code-line av-code-line-active" : "av-code-line"} key={lineNumber}>
              <span>{lineNumber}</span>
              <code>{line}</code>
            </span>
          )
        })}
      </pre>
    </section>
  )
}
