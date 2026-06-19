import { describe, expect, it } from "vitest"

import { generateNumberOfIslandsSteps } from "../../src/templates/numberOfIslands"
import { generateReverseLinkedListSteps } from "../../src/templates/reverseLinkedList"
import { generateTwoSumSteps } from "../../src/templates/twoSum"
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
