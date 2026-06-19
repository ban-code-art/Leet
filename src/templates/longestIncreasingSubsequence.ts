import type { AnimationStep } from "../shared/types"
import type { ProblemTemplate } from "./templateTypes"

export type LongestIncreasingSubsequenceInput = {
  nums: number[]
}

export const longestIncreasingSubsequenceTemplate: ProblemTemplate<LongestIncreasingSubsequenceInput> = {
  id: "longest-increasing-subsequence",
  generateSteps: generateLongestIncreasingSubsequenceSteps,
}

export function generateLongestIncreasingSubsequenceSteps(
  input: LongestIncreasingSubsequenceInput,
): AnimationStep[] {
  const nums = input.nums
  const dp = nums.map(() => 1)
  const steps: AnimationStep[] = [
    {
      id: "lis-start",
      title: "Initialise dp with ones",
      explanation: "dp[i] is the longest increasing subsequence ending at i; each element alone has length 1.",
      visualState: {
        nums,
        dp: [...dp],
        active: null,
      },
      variables: {
        dp: [...dp],
        best: nums.length > 0 ? 1 : 0,
      },
      action: "highlight",
    },
  ]

  let best = nums.length > 0 ? 1 : 0

  for (let i = 0; i < nums.length; i += 1) {
    let from = -1
    for (let j = 0; j < i; j += 1) {
      if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
        dp[i] = dp[j] + 1
        from = j
      }
    }
    best = Math.max(best, dp[i])

    steps.push({
      id: `lis-fill-${i}`,
      title: `Fill dp[${i}] = ${dp[i]}`,
      explanation:
        from === -1
          ? `No earlier element is smaller than ${nums[i]}, so dp[${i}] stays 1.`
          : `Extend the subsequence ending at index ${from} (value ${nums[from]}), so dp[${i}] = ${dp[i]}.`,
      visualState: {
        nums,
        dp: [...dp],
        active: i,
        from,
      },
      variables: {
        i,
        value: nums[i],
        from,
        dp: [...dp],
        best,
      },
      action: "fill_cell",
    })
  }

  steps.push({
    id: "lis-complete",
    title: "Longest length found",
    explanation: "The answer is the largest value in the dp table.",
    visualState: {
      nums,
      dp,
      best,
    },
    variables: {
      best,
      dp,
    },
    action: "highlight",
  })

  return steps
}
