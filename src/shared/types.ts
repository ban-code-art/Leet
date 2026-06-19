export type SupportedLanguage = "javascript" | "python"

export type ProblemContext = {
  problemId: string
  slug: string
  title: string
  language: SupportedLanguage
  code: string
  sampleInput: string
  templateId?: string
}

export type TraceEvent = {
  type: "function_call" | "loop" | "variable_change" | "return" | "custom"
  line?: number
  variables: Record<string, unknown>
  payload?: unknown
}

export type AnimationAction =
  | "highlight"
  | "move_pointer"
  | "push_stack"
  | "pop_stack"
  | "link_node"
  | "fill_cell"
  | "visit_node"

export type AnimationStep = {
  id: string
  title: string
  explanation: string
  codeLine?: number
  visualState: unknown
  variables: Record<string, unknown>
  action: AnimationAction
}
