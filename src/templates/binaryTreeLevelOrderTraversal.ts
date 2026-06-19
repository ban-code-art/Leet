import type { AnimationStep } from "../shared/types"
import type { ProblemTemplate } from "./templateTypes"

export type BinaryTreeLevelOrderInput = {
  values: (number | null)[]
}

type TreeNode = {
  val: number
  left: TreeNode | null
  right: TreeNode | null
}

export const binaryTreeLevelOrderTemplate: ProblemTemplate<BinaryTreeLevelOrderInput> = {
  id: "binary-tree-level-order-traversal",
  generateSteps: generateBinaryTreeLevelOrderSteps,
}

function buildTree(values: (number | null)[]): TreeNode | null {
  if (values.length === 0 || values[0] === null) {
    return null
  }

  const root: TreeNode = { val: values[0], left: null, right: null }
  const queue: TreeNode[] = [root]
  let index = 1

  while (queue.length > 0 && index < values.length) {
    const node = queue.shift() as TreeNode

    const leftValue = values[index]
    index += 1
    if (leftValue !== null && leftValue !== undefined) {
      node.left = { val: leftValue, left: null, right: null }
      queue.push(node.left)
    }

    const rightValue = values[index]
    index += 1
    if (rightValue !== null && rightValue !== undefined) {
      node.right = { val: rightValue, left: null, right: null }
      queue.push(node.right)
    }
  }

  return root
}

export function generateBinaryTreeLevelOrderSteps(input: BinaryTreeLevelOrderInput): AnimationStep[] {
  const root = buildTree(input.values)
  const steps: AnimationStep[] = [
    {
      id: "level-order-start",
      title: "Seed the queue with the root",
      explanation: "Breadth-first search visits the tree level by level using a queue.",
      visualState: {
        values: input.values,
        queue: root ? [root.val] : [],
        levels: [],
      },
      variables: {
        queue: root ? [root.val] : [],
      },
      action: "highlight",
    },
  ]

  const levels: number[][] = []
  let queue: TreeNode[] = root ? [root] : []
  let depth = 0

  while (queue.length > 0) {
    const levelValues = queue.map((node) => node.val)
    levels.push(levelValues)

    const next: TreeNode[] = []
    for (const node of queue) {
      if (node.left) {
        next.push(node.left)
      }
      if (node.right) {
        next.push(node.right)
      }
    }

    steps.push({
      id: `level-order-level-${depth}`,
      title: `Read level ${depth}`,
      explanation: `Drain the queue for this level to output [${levelValues.join(", ")}], enqueueing each node's children.`,
      visualState: {
        values: input.values,
        currentLevel: levelValues,
        nextQueue: next.map((node) => node.val),
        levels: levels.map((level) => [...level]),
      },
      variables: {
        depth,
        level: levelValues,
        queue: next.map((node) => node.val),
      },
      action: "visit_node",
    })

    queue = next
    depth += 1
  }

  steps.push({
    id: "level-order-complete",
    title: "All levels collected",
    explanation: "The queue is empty, so every level has been output in order.",
    visualState: {
      values: input.values,
      levels,
    },
    variables: {
      levels,
    },
    action: "highlight",
  })

  return steps
}
