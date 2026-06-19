import { describe, expect, it } from "vitest"

import { findProblemBySlug, listMvpProblems } from "../../src/registry/problemRegistry"

const expectedMvpEntries = [
  ["two-sum", "two-sum"],
  ["container-with-most-water", "container-with-most-water"],
  ["longest-substring-without-repeating-characters", "longest-substring-without-repeating-characters"],
  ["valid-parentheses", "valid-parentheses"],
  ["reverse-linked-list", "reverse-linked-list"],
  ["binary-tree-level-order-traversal", "binary-tree-level-order-traversal"],
  ["permutations", "permutations"],
  ["longest-increasing-subsequence", "longest-increasing-subsequence"],
  ["number-of-islands", "number-of-islands"],
  ["merge-k-sorted-lists", "merge-k-sorted-lists"],
]

describe("MVP problem registry", () => {
  it("registers the exact 10 MVP slugs and template ids", () => {
    const entries = listMvpProblems().map((problem) => [problem.slug, problem.templateId])

    expect(entries).toEqual(expectedMvpEntries)
  })

  it("stores complete metadata for every MVP problem", () => {
    for (const problem of listMvpProblems()) {
      expect(problem.problemId).toMatch(/^\d+$/)
      expect(problem.title).not.toHaveLength(0)
      expect(problem.algorithmType).not.toHaveLength(0)
      expect(problem.supportedLanguages).toEqual(["javascript", "python"])
      expect(problem.complexity.time).toMatch(/^O\(/)
      expect(problem.complexity.space).toMatch(/^O\(/)
    }
  })

  it("finds supported problems by slug", () => {
    const result = findProblemBySlug("two-sum")

    expect(result).toEqual({
      ok: true,
      problem: expect.objectContaining({
        problemId: "1",
        slug: "two-sum",
        title: "Two Sum",
        algorithmType: "Hash Table",
        templateId: "two-sum",
      }),
    })
  })

  it("returns a typed unsupported result for missing slugs", () => {
    const result = findProblemBySlug("median-of-two-sorted-arrays")

    expect(result).toEqual({
      ok: false,
      reason: "UNSUPPORTED_PROBLEM",
      slug: "median-of-two-sorted-arrays",
    })
  })
})
