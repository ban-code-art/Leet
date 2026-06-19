import type { AnimationStep } from "../shared/types"
import type { ProblemTemplate } from "./templateTypes"

export type ValidParenthesesInput = {
  s: string
}

const closeToOpen: Record<string, string> = {
  ")": "(",
  "]": "[",
  "}": "{",
}

export const validParenthesesTemplate: ProblemTemplate<ValidParenthesesInput> = {
  id: "valid-parentheses",
  generateSteps: generateValidParenthesesSteps,
}

export function generateValidParenthesesSteps(input: ValidParenthesesInput): AnimationStep[] {
  const s = input.s
  const steps: AnimationStep[] = [
    {
      id: "parens-start",
      title: "Prepare a stack",
      explanation: "Push every opening bracket; each closing bracket must match the most recent opening one.",
      visualState: {
        s,
        index: -1,
        stack: [],
      },
      variables: {
        stack: [],
      },
      action: "highlight",
    },
  ]

  const stack: string[] = []
  let valid = true

  for (let index = 0; index < s.length; index += 1) {
    const char = s[index]

    if (char === "(" || char === "[" || char === "{") {
      stack.push(char)
      steps.push({
        id: `parens-push-${index}`,
        title: `Push "${char}"`,
        explanation: `"${char}" is an opening bracket, so push it and wait for its match.`,
        visualState: {
          s,
          index,
          stack: [...stack],
        },
        variables: {
          index,
          char,
          stack: [...stack],
        },
        action: "push_stack",
      })
      continue
    }

    const expected = closeToOpen[char]
    const top = stack[stack.length - 1]

    if (top === expected) {
      stack.pop()
      steps.push({
        id: `parens-pop-${index}`,
        title: `Match "${char}"`,
        explanation: `"${char}" closes "${expected}", so pop the matching opening bracket.`,
        visualState: {
          s,
          index,
          stack: [...stack],
        },
        variables: {
          index,
          char,
          stack: [...stack],
        },
        action: "pop_stack",
      })
      continue
    }

    valid = false
    steps.push({
      id: `parens-mismatch-${index}`,
      title: `Mismatch at "${char}"`,
      explanation: `"${char}" expected "${expected}" on top of the stack but found "${top ?? "nothing"}". The string is invalid.`,
      visualState: {
        s,
        index,
        stack: [...stack],
      },
      variables: {
        index,
        char,
        expected,
        valid,
      },
      action: "highlight",
    })
    break
  }

  if (valid && stack.length > 0) {
    valid = false
  }

  steps.push({
    id: "parens-complete",
    title: valid ? "Valid sequence" : "Invalid sequence",
    explanation: valid
      ? "The stack is empty and every bracket matched, so the string is valid."
      : "A bracket was unmatched, so the string is invalid.",
    visualState: {
      s,
      stack: [...stack],
      valid,
    },
    variables: {
      valid,
    },
    action: "highlight",
  })

  return steps
}
