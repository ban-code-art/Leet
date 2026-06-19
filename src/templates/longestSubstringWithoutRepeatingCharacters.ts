import type { AnimationStep } from "../shared/types"
import type { ProblemTemplate } from "./templateTypes"

export type LongestSubstringInput = {
  s: string
}

export const longestSubstringTemplate: ProblemTemplate<LongestSubstringInput> = {
  id: "longest-substring-without-repeating-characters",
  generateSteps: generateLongestSubstringSteps,
}

export function generateLongestSubstringSteps(input: LongestSubstringInput): AnimationStep[] {
  const s = input.s
  const steps: AnimationStep[] = [
    {
      id: "lswr-start",
      title: "Open a sliding window",
      explanation: "Grow a window to the right and shrink it from the left whenever a character repeats.",
      visualState: {
        s,
        left: 0,
        right: -1,
        window: "",
        best: 0,
      },
      variables: {
        left: 0,
        best: 0,
        seen: [],
      },
      action: "highlight",
    },
  ]

  const lastIndex = new Map<string, number>()
  let left = 0
  let best = 0
  let bestStart = 0

  for (let right = 0; right < s.length; right += 1) {
    const char = s[right]
    const previous = lastIndex.get(char)

    if (previous !== undefined && previous >= left) {
      left = previous + 1
      steps.push({
        id: `lswr-shrink-${right}`,
        title: `Shrink past repeat "${char}"`,
        explanation: `"${char}" was already inside the window, so move left to ${left} to drop the earlier copy.`,
        visualState: {
          s,
          left,
          right,
          window: s.slice(left, right + 1),
          best,
        },
        variables: {
          left,
          right,
          char,
        },
        action: "move_pointer",
      })
    }

    lastIndex.set(char, right)
    const length = right - left + 1
    if (length > best) {
      best = length
      bestStart = left
    }

    steps.push({
      id: `lswr-extend-${right}`,
      title: `Extend with "${char}"`,
      explanation: `Add "${char}". The window is "${s.slice(left, right + 1)}" with length ${length}; best so far is ${best}.`,
      visualState: {
        s,
        left,
        right,
        window: s.slice(left, right + 1),
        best,
      },
      variables: {
        left,
        right,
        length,
        best,
      },
      action: "fill_cell",
    })
  }

  steps.push({
    id: "lswr-complete",
    title: "Longest window found",
    explanation: "After scanning every character, the best window length is the answer.",
    visualState: {
      s,
      best,
      bestWindow: s.slice(bestStart, bestStart + best),
    },
    variables: {
      best,
      bestWindow: s.slice(bestStart, bestStart + best),
    },
    action: "highlight",
  })

  return steps
}
