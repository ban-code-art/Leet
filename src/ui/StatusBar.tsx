import type { SupportedLanguage } from "../shared/types"

export type StatusBarProps = {
  title: string
  problemId?: string
  language: SupportedLanguage
  mode: "overlay" | "fullscreen"
  algorithmType?: string
  templateStatus: "ready" | "fallback" | "unsupported"
  aiActive?: boolean
}

export function StatusBar({ title, problemId, language, mode, algorithmType, templateStatus, aiActive }: StatusBarProps) {
  return (
    <header className="av-status">
      <div>
        <div className="av-kicker">{problemId ? `#${problemId}` : "Problem"}</div>
        <h1>{title}</h1>
      </div>
      <div className="av-status-pills" aria-label="Viewer status">
        <span>{language}</span>
        <span>{mode === "overlay" ? "Overlay" : "Fullscreen"}</span>
        <span>{algorithmType ?? "General"}</span>
        <span>{templateStatus}</span>
        <span>{aiActive ? "AI on" : "AI off"}</span>
      </div>
    </header>
  )
}
