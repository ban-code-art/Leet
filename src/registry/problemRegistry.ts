import { hot100MvpProblems } from "./hot100Mvp"
import type { ProblemMetadata } from "../templates/templateTypes"

export type ProblemLookupResult =
  | {
      ok: true
      problem: ProblemMetadata
    }
  | {
      ok: false
      reason: "UNSUPPORTED_PROBLEM"
      slug: string
    }

export function listMvpProblems(): ProblemMetadata[] {
  return hot100MvpProblems.map((problem) => ({ ...problem, supportedLanguages: [...problem.supportedLanguages] }))
}

export function findProblemBySlug(slug: string): ProblemLookupResult {
  const problem = hot100MvpProblems.find((entry) => entry.slug === slug)

  if (!problem) {
    return {
      ok: false,
      reason: "UNSUPPORTED_PROBLEM",
      slug,
    }
  }

  return {
    ok: true,
    problem: {
      ...problem,
      supportedLanguages: [...problem.supportedLanguages],
    },
  }
}
