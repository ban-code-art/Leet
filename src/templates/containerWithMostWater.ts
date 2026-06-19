import type { AnimationStep } from "../shared/types"
import type { ProblemTemplate } from "./templateTypes"

export type ContainerWithMostWaterInput = {
  heights: number[]
}

export const containerWithMostWaterTemplate: ProblemTemplate<ContainerWithMostWaterInput> = {
  id: "container-with-most-water",
  generateSteps: generateContainerWithMostWaterSteps,
}

export function generateContainerWithMostWaterSteps(input: ContainerWithMostWaterInput): AnimationStep[] {
  const heights = input.heights
  const steps: AnimationStep[] = [
    {
      id: "container-start",
      title: "Place two pointers",
      explanation: "Start with the widest container and move the shorter wall inward to look for a taller one.",
      visualState: {
        heights,
        left: 0,
        right: Math.max(heights.length - 1, 0),
        best: 0,
      },
      variables: {
        left: 0,
        right: Math.max(heights.length - 1, 0),
        best: 0,
      },
      action: "highlight",
    },
  ]

  let left = 0
  let right = heights.length - 1
  let best = 0

  while (left < right) {
    const width = right - left
    const area = Math.min(heights[left], heights[right]) * width
    best = Math.max(best, area)
    const movedSide = heights[left] < heights[right] ? "left" : "right"

    steps.push({
      id: `container-evaluate-${left}-${right}`,
      title: `Measure (${left}, ${right})`,
      explanation: `Area is min(${heights[left]}, ${heights[right]}) × ${width} = ${area}. Move the ${movedSide} wall because it is the shorter side.`,
      visualState: {
        heights,
        left,
        right,
        area,
        best,
      },
      variables: {
        left,
        right,
        area,
        best,
      },
      action: "move_pointer",
    })

    if (heights[left] < heights[right]) {
      left += 1
    } else {
      right -= 1
    }
  }

  steps.push({
    id: "container-complete",
    title: "Best container found",
    explanation: "The pointers met, so no wider-or-taller pair remains. The best area is the answer.",
    visualState: {
      heights,
      left,
      right,
      best,
    },
    variables: {
      best,
    },
    action: "highlight",
  })

  return steps
}
