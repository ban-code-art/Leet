import { describe, expect, it } from "vitest"

import { defaultMaxAnimationSteps } from "../../src/engine/stepLimiter"
import { listMvpProblems } from "../../src/registry/problemRegistry"
import { generateBinaryTreeLevelOrderSteps } from "../../src/templates/binaryTreeLevelOrderTraversal"
import { generateContainerWithMostWaterSteps } from "../../src/templates/containerWithMostWater"
import { generateLongestIncreasingSubsequenceSteps } from "../../src/templates/longestIncreasingSubsequence"
import { generateLongestSubstringSteps } from "../../src/templates/longestSubstringWithoutRepeatingCharacters"
import { generateMergeKSortedListsSteps } from "../../src/templates/mergeKSortedLists"
import { generateNumberOfIslandsSteps } from "../../src/templates/numberOfIslands"
import { generatePermutationsSteps } from "../../src/templates/permutations"
import { generateReverseLinkedListSteps } from "../../src/templates/reverseLinkedList"
import { getTemplateEntry, templateRegistry } from "../../src/templates/templateRegistry"
import { generateTwoSumSteps } from "../../src/templates/twoSum"
import { generateValidParenthesesSteps } from "../../src/templates/validParentheses"
import type { AnimationStep } from "../../src/shared/types"
import { mvpInputs } from "../fixtures/mvpInputs"

function expectValidStep(step: {
  id?: unknown
  title?: unknown
  explanation?: unknown
  variables?: unknown
  visualState?: unknown
  action?: unknown
}) {
  expect(step.id).toEqual(expect.any(String))
  expect(step.title).toEqual(expect.any(String))
  expect(step.explanation).toEqual(expect.any(String))
  expect(step.variables).toEqual(expect.any(Object))
  expect(step.visualState).toEqual(expect.any(Object))
  expect(step.action).toEqual(expect.any(String))
}

/**
 * Every template must produce a playable sequence: an initial framing step, at
 * least one algorithm action step in the middle, and a completion step — all
 * within the default step budget.
 */
function expectPlayableSequence(steps: AnimationStep[]) {
  expect(steps.length).toBeGreaterThanOrEqual(3)
  expect(steps.length).toBeLessThanOrEqual(defaultMaxAnimationSteps)
  steps.forEach(expectValidStep)

  const ids = steps.map((step) => step.id)
  expect(new Set(ids).size).toBe(ids.length)

  const middle = steps.slice(1, -1)
  expect(middle.some((step) => step.action !== "highlight")).toBe(true)
}

describe("first MVP templates", () => {
  it("generates deterministic Two Sum steps for the fixed input", () => {
    const steps = generateTwoSumSteps(mvpInputs.twoSum)

    expect(steps).toHaveLength(5)
    expect(steps.map((step) => [step.title, step.action, step.variables])).toEqual([
      ["Start hash table scan", "highlight", { target: 9, seen: {} }],
      ["Inspect nums[0]", "move_pointer", { index: 0, current: 2, complement: 7, seen: {} }],
      ["Store nums[0]", "highlight", { index: 0, seen: { 2: 0 } }],
      ["Inspect nums[1]", "move_pointer", { index: 1, current: 7, complement: 2, seen: { 2: 0 } }],
      ["Match found", "highlight", { result: [0, 1], seen: { 2: 0 } }],
    ])
    steps.forEach(expectValidStep)
  })

  it("generates deterministic Reverse Linked List pointer rewiring steps", () => {
    const steps = generateReverseLinkedListSteps(mvpInputs.reverseLinkedList)

    expect(steps.map((step) => step.action)).toContain("link_node")
    expect(steps[0]).toMatchObject({
      title: "Start reversal",
      variables: {
        prev: null,
        curr: 1,
      },
    })
    expect(steps.at(-1)).toMatchObject({
      title: "Reversal complete",
      variables: {
        head: 3,
        order: [3, 2, 1],
      },
    })
    steps.forEach(expectValidStep)
  })

  it("generates deterministic Number of Islands visit and count steps", () => {
    const steps = generateNumberOfIslandsSteps(mvpInputs.numberOfIslands)

    expect(steps.map((step) => step.title)).toContain("Start island 1 at (0, 0)")
    expect(steps.filter((step) => step.action === "fill_cell")).toHaveLength(5)
    expect(steps.at(-1)).toMatchObject({
      title: "Island count complete",
      variables: {
        islands: 3,
      },
    })
    steps.forEach(expectValidStep)
  })
})

describe("remaining MVP templates", () => {
  it("Container With Most Water moves the shorter pointer and tracks best area", () => {
    const steps = generateContainerWithMostWaterSteps(mvpInputs.containerWithMostWater)
    expectPlayableSequence(steps)
    expect(steps.some((step) => step.action === "move_pointer")).toBe(true)
    expect(steps.at(-1)).toMatchObject({ variables: { best: 49 } })
  })

  it("Longest Substring tracks window expansion, shrink, and best length", () => {
    const steps = generateLongestSubstringSteps(mvpInputs.longestSubstring)
    expectPlayableSequence(steps)
    expect(steps.at(-1)).toMatchObject({ variables: { best: 3 } })
  })

  it("Valid Parentheses pushes and pops a stack to a verdict", () => {
    const steps = generateValidParenthesesSteps(mvpInputs.validParentheses)
    expectPlayableSequence(steps)
    expect(steps.some((step) => step.action === "push_stack")).toBe(true)
    expect(steps.some((step) => step.action === "pop_stack")).toBe(true)
    expect(steps.at(-1)).toMatchObject({ variables: { valid: true } })
  })

  it("Binary Tree Level Order groups nodes per level", () => {
    const steps = generateBinaryTreeLevelOrderSteps(mvpInputs.binaryTreeLevelOrder)
    expectPlayableSequence(steps)
    expect(steps.at(-1)).toMatchObject({
      variables: {
        levels: [[3], [9, 20], [15, 7]],
      },
    })
  })

  it("Permutations explores a decision tree and collects every ordering", () => {
    const steps = generatePermutationsSteps(mvpInputs.permutations)
    expectPlayableSequence(steps)
    const result = steps.at(-1)?.variables as { permutations?: number[][] }
    expect(result.permutations).toHaveLength(6)
  })

  it("Longest Increasing Subsequence fills DP cells to a best length", () => {
    const steps = generateLongestIncreasingSubsequenceSteps(mvpInputs.longestIncreasingSubsequence)
    expectPlayableSequence(steps)
    expect(steps.some((step) => step.action === "fill_cell")).toBe(true)
    expect(steps.at(-1)).toMatchObject({ variables: { best: 4 } })
  })

  it("Merge K Sorted Lists pops the smallest head into a result chain", () => {
    const steps = generateMergeKSortedListsSteps(mvpInputs.mergeKSortedLists)
    expectPlayableSequence(steps)
    expect(steps.at(-1)).toMatchObject({
      variables: {
        merged: [1, 1, 2, 3, 4, 4, 5, 6],
      },
    })
  })
})

describe("template registry completeness", () => {
  it("maps every registered MVP problem to a playable template", () => {
    const problems = listMvpProblems()
    expect(problems).toHaveLength(10)

    for (const problem of problems) {
      const entry = getTemplateEntry(problem.templateId)
      expect(entry, `missing template for ${problem.slug}`).toBeDefined()
      expectPlayableSequence(entry!.buildDefaultSteps())
    }
  })

  it("exposes exactly the ten MVP templates", () => {
    expect(Object.keys(templateRegistry)).toHaveLength(10)
  })
})
