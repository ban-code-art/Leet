import type { AnimationStep } from "../shared/types"
import type { ProblemTemplate } from "./templateTypes"

export type NumberOfIslandsInput = {
  grid: string[][]
}

type Cell = [number, number]

export const numberOfIslandsTemplate: ProblemTemplate<NumberOfIslandsInput> = {
  id: "number-of-islands",
  generateSteps: generateNumberOfIslandsSteps,
}

export function generateNumberOfIslandsSteps(input: NumberOfIslandsInput): AnimationStep[] {
  const visited = input.grid.map((row) => row.map(() => false))
  const steps: AnimationStep[] = [
    {
      id: "islands-start",
      title: "Scan grid",
      explanation: "Scan each cell. A new unvisited land cell starts a new island traversal.",
      visualState: {
        grid: input.grid,
        visited: [],
      },
      variables: {
        islands: 0,
      },
      action: "highlight",
    },
  ]
  let islands = 0

  for (let row = 0; row < input.grid.length; row += 1) {
    for (let col = 0; col < input.grid[row].length; col += 1) {
      if (input.grid[row][col] !== "1" || visited[row][col]) {
        continue
      }

      islands += 1
      steps.push({
        id: `islands-start-${islands}`,
        title: `Start island ${islands} at (${row}, ${col})`,
        explanation: "This land cell has not been visited, so it begins a new connected component.",
        visualState: {
          grid: input.grid,
          activeCell: [row, col],
          visited: visitedCells(visited),
        },
        variables: {
          islands,
          cell: [row, col],
        },
        action: "visit_node",
      })

      visitIsland(input.grid, visited, [row, col], islands, steps)
    }
  }

  steps.push({
    id: "islands-complete",
    title: "Island count complete",
    explanation: "Every connected land component has been visited exactly once.",
    visualState: {
      grid: input.grid,
      visited: visitedCells(visited),
    },
    variables: {
      islands,
    },
    action: "highlight",
  })

  return steps
}

function visitIsland(
  grid: string[][],
  visited: boolean[][],
  start: Cell,
  islands: number,
  steps: AnimationStep[],
) {
  const stack: Cell[] = [start]
  const directions: Cell[] = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ]

  while (stack.length > 0) {
    const [row, col] = stack.pop() as Cell
    if (!isLand(grid, row, col) || visited[row][col]) {
      continue
    }

    visited[row][col] = true
    steps.push({
      id: `islands-visit-${row}-${col}`,
      title: `Visit land (${row}, ${col})`,
      explanation: "Mark this land cell as visited and continue through its four neighbors.",
      visualState: {
        grid,
        activeCell: [row, col],
        visited: visitedCells(visited),
      },
      variables: {
        islands,
        cell: [row, col],
      },
      action: "fill_cell",
    })

    for (const [rowDelta, colDelta] of directions) {
      stack.push([row + rowDelta, col + colDelta])
    }
  }
}

function isLand(grid: string[][], row: number, col: number) {
  return row >= 0 && row < grid.length && col >= 0 && col < grid[row].length && grid[row][col] === "1"
}

function visitedCells(visited: boolean[][]): Cell[] {
  const cells: Cell[] = []
  for (let row = 0; row < visited.length; row += 1) {
    for (let col = 0; col < visited[row].length; col += 1) {
      if (visited[row][col]) {
        cells.push([row, col])
      }
    }
  }
  return cells
}
