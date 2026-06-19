import type { AnimationStep } from "../shared/types"
import type { ProblemTemplate } from "./templateTypes"

export type ReverseLinkedListInput = {
  values: number[]
}

export const reverseLinkedListTemplate: ProblemTemplate<ReverseLinkedListInput> = {
  id: "reverse-linked-list",
  generateSteps: generateReverseLinkedListSteps,
}

export function generateReverseLinkedListSteps(input: ReverseLinkedListInput): AnimationStep[] {
  const steps: AnimationStep[] = [
    {
      id: "reverse-list-start",
      title: "Start reversal",
      explanation: "Keep prev behind curr so each link can be rewired one node at a time.",
      visualState: {
        original: input.values,
        reversed: [],
        currentIndex: 0,
      },
      variables: {
        prev: null,
        curr: input.values[0] ?? null,
      },
      action: "highlight",
    },
  ]
  const reversed: number[] = []
  let prev: number | null = null

  for (let index = 0; index < input.values.length; index += 1) {
    const curr = input.values[index]
    const next = input.values[index + 1] ?? null

    steps.push({
      id: `reverse-list-save-next-${index}`,
      title: `Save next for node ${curr}`,
      explanation: "Save the next pointer before changing the current node link.",
      visualState: {
        original: input.values,
        reversed: [...reversed],
        currentIndex: index,
      },
      variables: {
        prev,
        curr,
        next,
      },
      action: "move_pointer",
    })

    reversed.unshift(curr)
    steps.push({
      id: `reverse-list-link-${index}`,
      title: `Reverse link for node ${curr}`,
      explanation: `Point ${curr} back to ${prev ?? "null"}, then move prev and curr forward.`,
      visualState: {
        original: input.values,
        reversed: [...reversed],
        currentIndex: index,
      },
      variables: {
        prev: curr,
        curr: next,
        next,
        order: [...reversed],
      },
      action: "link_node",
    })

    prev = curr
  }

  steps.push({
    id: "reverse-list-complete",
    title: "Reversal complete",
    explanation: "When curr reaches null, prev points at the new head of the reversed list.",
    visualState: {
      original: input.values,
      reversed,
      currentIndex: null,
    },
    variables: {
      head: prev,
      order: reversed,
    },
    action: "highlight",
  })

  return steps
}
