import type { AnimationStep } from "../shared/types"
import type { ProblemTemplate } from "./templateTypes"

export type PermutationsInput = {
  nums: number[]
}

export const permutationsTemplate: ProblemTemplate<PermutationsInput> = {
  id: "permutations",
  generateSteps: generatePermutationsSteps,
}

export function generatePermutationsSteps(input: PermutationsInput): AnimationStep[] {
  const nums = input.nums
  const steps: AnimationStep[] = [
    {
      id: "permute-start",
      title: "Begin backtracking",
      explanation: "Build each permutation by choosing an unused number, recursing, then undoing the choice.",
      visualState: {
        nums,
        current: [],
        permutations: [],
      },
      variables: {
        current: [],
        remaining: [...nums],
      },
      action: "highlight",
    },
  ]

  const result: number[][] = []
  const current: number[] = []
  const used = nums.map(() => false)
  let counter = 0

  const backtrack = () => {
    if (current.length === nums.length) {
      result.push([...current])
      steps.push({
        id: `permute-record-${result.length}`,
        title: `Record [${current.join(", ")}]`,
        explanation: "Every position is filled, so this complete ordering is added to the result set.",
        visualState: {
          nums,
          current: [...current],
          permutations: result.map((permutation) => [...permutation]),
        },
        variables: {
          permutation: [...current],
          found: result.length,
        },
        action: "highlight",
      })
      return
    }

    for (let index = 0; index < nums.length; index += 1) {
      if (used[index]) {
        continue
      }

      used[index] = true
      current.push(nums[index])
      counter += 1
      steps.push({
        id: `permute-choose-${counter}`,
        title: `Choose ${nums[index]}`,
        explanation: `Add ${nums[index]} to the path [${current.join(", ")}] and recurse into the remaining numbers.`,
        visualState: {
          nums,
          current: [...current],
          used: [...used],
        },
        variables: {
          current: [...current],
          chose: nums[index],
        },
        action: "push_stack",
      })

      backtrack()

      const removed = current.pop()
      used[index] = false
      counter += 1
      steps.push({
        id: `permute-undo-${counter}`,
        title: `Undo ${removed}`,
        explanation: `Backtrack by removing ${removed} so the next branch can use it.`,
        visualState: {
          nums,
          current: [...current],
          used: [...used],
        },
        variables: {
          current: [...current],
          undid: removed,
        },
        action: "pop_stack",
      })
    }
  }

  backtrack()

  steps.push({
    id: "permute-complete",
    title: "All permutations found",
    explanation: "Backtracking explored every branch of the decision tree.",
    visualState: {
      nums,
      permutations: result,
    },
    variables: {
      permutations: result,
      count: result.length,
    },
    action: "highlight",
  })

  return steps
}
