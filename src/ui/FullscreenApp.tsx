import { AppShell } from "./AppShell"
import { generateTwoSumSteps } from "../templates/twoSum"
import type { ProblemContext } from "../shared/types"

const demoContext: ProblemContext = {
  problemId: "1",
  slug: "two-sum",
  title: "Two Sum",
  language: "javascript",
  code: "function twoSum(nums, target) {\n  const seen = new Map();\n  return [];\n}",
  sampleInput: "nums = [2,7,11,15], target = 9",
}

export function FullscreenApp() {
  return (
    <AppShell
      algorithmType="Hash Table"
      complexity={{ time: "O(n)", space: "O(n)" }}
      context={demoContext}
      mode="fullscreen"
      steps={generateTwoSumSteps({ nums: [2, 7, 11, 15], target: 9 })}
      templateStatus="ready"
    />
  )
}
