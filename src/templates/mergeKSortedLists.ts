import type { AnimationStep } from "../shared/types"
import type { ProblemTemplate } from "./templateTypes"

export type MergeKSortedListsInput = {
  lists: number[][]
}

export const mergeKSortedListsTemplate: ProblemTemplate<MergeKSortedListsInput> = {
  id: "merge-k-sorted-lists",
  generateSteps: generateMergeKSortedListsSteps,
}

export function generateMergeKSortedListsSteps(input: MergeKSortedListsInput): AnimationStep[] {
  const lists = input.lists
  const pointers = lists.map(() => 0)
  const merged: number[] = []
  const steps: AnimationStep[] = [
    {
      id: "merge-k-start",
      title: "Compare every list head",
      explanation: "Treat the front of each list as a heap candidate and repeatedly take the smallest.",
      visualState: {
        lists,
        heads: heads(lists, pointers),
        merged: [],
      },
      variables: {
        heads: heads(lists, pointers),
        merged: [],
      },
      action: "highlight",
    },
  ]

  let guard = 0
  const maxIterations = lists.reduce((total, list) => total + list.length, 0)

  while (guard < maxIterations) {
    let bestList = -1
    let bestValue = Number.POSITIVE_INFINITY

    for (let index = 0; index < lists.length; index += 1) {
      const pointer = pointers[index]
      if (pointer < lists[index].length && lists[index][pointer] < bestValue) {
        bestValue = lists[index][pointer]
        bestList = index
      }
    }

    if (bestList === -1) {
      break
    }

    pointers[bestList] += 1
    merged.push(bestValue)
    guard += 1

    steps.push({
      id: `merge-k-pop-${guard}`,
      title: `Take ${bestValue} from list ${bestList}`,
      explanation: `${bestValue} is the smallest current head, so append it to the result and advance list ${bestList}.`,
      visualState: {
        lists,
        heads: heads(lists, pointers),
        winner: bestList,
        merged: [...merged],
      },
      variables: {
        picked: bestValue,
        fromList: bestList,
        merged: [...merged],
      },
      action: "push_stack",
    })
  }

  steps.push({
    id: "merge-k-complete",
    title: "All lists merged",
    explanation: "Every list is exhausted, so the result chain is the fully merged sorted list.",
    visualState: {
      lists,
      merged,
    },
    variables: {
      merged,
    },
    action: "highlight",
  })

  return steps
}

function heads(lists: number[][], pointers: number[]): (number | null)[] {
  return lists.map((list, index) => (pointers[index] < list.length ? list[pointers[index]] : null))
}
