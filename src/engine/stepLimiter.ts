import type { AnimationStep } from "../shared/types"

export const defaultMaxAnimationSteps = 300

export function limitAnimationSteps(
  steps: AnimationStep[],
  maxSteps: number = defaultMaxAnimationSteps,
): AnimationStep[] {
  if (maxSteps <= 0) {
    return []
  }

  if (steps.length <= maxSteps) {
    return steps
  }

  if (maxSteps === 1) {
    return [steps[steps.length - 1]]
  }

  return [...steps.slice(0, maxSteps - 1), steps[steps.length - 1]]
}
