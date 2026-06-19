import type { AnimationStep } from "../shared/types"
import { generateBinaryTreeLevelOrderSteps } from "./binaryTreeLevelOrderTraversal"
import { generateContainerWithMostWaterSteps } from "./containerWithMostWater"
import { generateLongestIncreasingSubsequenceSteps } from "./longestIncreasingSubsequence"
import { generateLongestSubstringSteps } from "./longestSubstringWithoutRepeatingCharacters"
import { generateMergeKSortedListsSteps } from "./mergeKSortedLists"
import { generateNumberOfIslandsSteps } from "./numberOfIslands"
import { generatePermutationsSteps } from "./permutations"
import { generateReverseLinkedListSteps } from "./reverseLinkedList"
import type { ProblemTemplateId } from "./templateTypes"
import { generateTwoSumSteps } from "./twoSum"
import { generateValidParenthesesSteps } from "./validParentheses"

/**
 * Central index of every MVP template keyed by its template id. Each entry can
 * build a representative animation from a baked-in sample input, which the
 * viewer uses whenever it cannot parse the user's own input. Keying the record
 * by {@link ProblemTemplateId} makes a missing template a compile error.
 */
export type TemplateEntry = {
  id: ProblemTemplateId
  buildDefaultSteps: () => AnimationStep[]
}

export const templateRegistry: Record<ProblemTemplateId, TemplateEntry> = {
  "two-sum": {
    id: "two-sum",
    buildDefaultSteps: () => generateTwoSumSteps({ nums: [2, 7, 11, 15], target: 9 }),
  },
  "container-with-most-water": {
    id: "container-with-most-water",
    buildDefaultSteps: () => generateContainerWithMostWaterSteps({ heights: [1, 8, 6, 2, 5, 4, 8, 3, 7] }),
  },
  "longest-substring-without-repeating-characters": {
    id: "longest-substring-without-repeating-characters",
    buildDefaultSteps: () => generateLongestSubstringSteps({ s: "abcabcbb" }),
  },
  "valid-parentheses": {
    id: "valid-parentheses",
    buildDefaultSteps: () => generateValidParenthesesSteps({ s: "()[]{}" }),
  },
  "reverse-linked-list": {
    id: "reverse-linked-list",
    buildDefaultSteps: () => generateReverseLinkedListSteps({ values: [1, 2, 3, 4, 5] }),
  },
  "binary-tree-level-order-traversal": {
    id: "binary-tree-level-order-traversal",
    buildDefaultSteps: () => generateBinaryTreeLevelOrderSteps({ values: [3, 9, 20, null, null, 15, 7] }),
  },
  permutations: {
    id: "permutations",
    buildDefaultSteps: () => generatePermutationsSteps({ nums: [1, 2, 3] }),
  },
  "longest-increasing-subsequence": {
    id: "longest-increasing-subsequence",
    buildDefaultSteps: () =>
      generateLongestIncreasingSubsequenceSteps({ nums: [10, 9, 2, 5, 3, 7, 101, 18] }),
  },
  "number-of-islands": {
    id: "number-of-islands",
    buildDefaultSteps: () =>
      generateNumberOfIslandsSteps({
        grid: [
          ["1", "1", "0"],
          ["0", "1", "0"],
          ["1", "0", "1"],
        ],
      }),
  },
  "merge-k-sorted-lists": {
    id: "merge-k-sorted-lists",
    buildDefaultSteps: () =>
      generateMergeKSortedListsSteps({
        lists: [
          [1, 4, 5],
          [1, 3, 4],
          [2, 6],
        ],
      }),
  },
}

export function getTemplateEntry(templateId: string): TemplateEntry | undefined {
  return (templateRegistry as Record<string, TemplateEntry>)[templateId]
}
