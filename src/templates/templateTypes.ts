import type { AnimationStep, SupportedLanguage } from "../shared/types"

export type ComplexitySummary = {
  time: string
  space: string
}

export type ProblemTemplateId =
  | "two-sum"
  | "container-with-most-water"
  | "longest-substring-without-repeating-characters"
  | "valid-parentheses"
  | "reverse-linked-list"
  | "binary-tree-level-order-traversal"
  | "permutations"
  | "longest-increasing-subsequence"
  | "number-of-islands"
  | "merge-k-sorted-lists"

export type ProblemMetadata = {
  problemId: string
  slug: ProblemTemplateId
  title: string
  algorithmType: string
  templateId: ProblemTemplateId
  supportedLanguages: SupportedLanguage[]
  complexity: ComplexitySummary
}

export type TemplateInput = Record<string, unknown>

export type ProblemTemplate<TInput extends TemplateInput = TemplateInput> = {
  id: ProblemTemplateId
  generateSteps(input: TInput): AnimationStep[]
}
