import type { AnimationStep } from "../shared/types"
import type { ProblemTemplate } from "./templateTypes"

export type TwoSumInput = {
  nums: number[]
  target: number
}

export const twoSumTemplate: ProblemTemplate<TwoSumInput> = {
  id: "two-sum",
  generateSteps: generateTwoSumSteps,
}

export function generateTwoSumSteps(input: TwoSumInput): AnimationStep[] {
  const seen: Record<number, number> = {}
  const steps: AnimationStep[] = [
    {
      id: "two-sum-start",
      title: "Start hash table scan",
      explanation: "Scan the array once while remembering values that can complete a future pair.",
      visualState: {
        nums: input.nums,
        activeIndex: null,
        matchedIndices: [],
      },
      variables: {
        target: input.target,
        seen: {},
      },
      action: "highlight",
    },
  ]

  for (let index = 0; index < input.nums.length; index += 1) {
    const current = input.nums[index]
    const complement = input.target - current
    const seenSnapshot = { ...seen }

    steps.push({
      id: `two-sum-inspect-${index}`,
      title: `Inspect nums[${index}]`,
      explanation: `Check whether ${complement} was seen before the current value ${current}.`,
      visualState: {
        nums: input.nums,
        activeIndex: index,
        complement,
        matchedIndices: [],
      },
      variables: {
        index,
        current,
        complement,
        seen: seenSnapshot,
      },
      action: "move_pointer",
    })

    if (Object.prototype.hasOwnProperty.call(seen, complement)) {
      const result = [seen[complement], index]
      steps.push({
        id: "two-sum-match",
        title: "Match found",
        explanation: `${complement} was already stored, so the two indices form the target sum.`,
        visualState: {
          nums: input.nums,
          activeIndex: index,
          matchedIndices: result,
        },
        variables: {
          result,
          seen: seenSnapshot,
        },
        action: "highlight",
      })
      return steps
    }

    seen[current] = index
    steps.push({
      id: `two-sum-store-${index}`,
      title: `Store nums[${index}]`,
      explanation: `Store ${current} at index ${index} for later complement checks.`,
      visualState: {
        nums: input.nums,
        activeIndex: index,
        matchedIndices: [],
      },
      variables: {
        index,
        seen: { ...seen },
      },
      action: "highlight",
    })
  }

  steps.push({
    id: "two-sum-no-match",
    title: "No match found",
    explanation: "The scan finished without finding two values that add up to the target.",
    visualState: {
      nums: input.nums,
      activeIndex: null,
      matchedIndices: [],
    },
    variables: {
      seen,
    },
    action: "highlight",
  })
  return steps
}
