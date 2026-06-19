import type { ProblemMetadata } from "../templates/templateTypes"

const supportedLanguages = ["javascript", "python"] as const

export const hot100MvpProblems: ProblemMetadata[] = [
  {
    problemId: "1",
    slug: "two-sum",
    title: "Two Sum",
    algorithmType: "Hash Table",
    templateId: "two-sum",
    supportedLanguages: [...supportedLanguages],
    complexity: {
      time: "O(n)",
      space: "O(n)",
    },
  },
  {
    problemId: "11",
    slug: "container-with-most-water",
    title: "Container With Most Water",
    algorithmType: "Two Pointers",
    templateId: "container-with-most-water",
    supportedLanguages: [...supportedLanguages],
    complexity: {
      time: "O(n)",
      space: "O(1)",
    },
  },
  {
    problemId: "3",
    slug: "longest-substring-without-repeating-characters",
    title: "Longest Substring Without Repeating Characters",
    algorithmType: "Sliding Window",
    templateId: "longest-substring-without-repeating-characters",
    supportedLanguages: [...supportedLanguages],
    complexity: {
      time: "O(n)",
      space: "O(min(n, m))",
    },
  },
  {
    problemId: "20",
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    algorithmType: "Stack",
    templateId: "valid-parentheses",
    supportedLanguages: [...supportedLanguages],
    complexity: {
      time: "O(n)",
      space: "O(n)",
    },
  },
  {
    problemId: "206",
    slug: "reverse-linked-list",
    title: "Reverse Linked List",
    algorithmType: "Linked List",
    templateId: "reverse-linked-list",
    supportedLanguages: [...supportedLanguages],
    complexity: {
      time: "O(n)",
      space: "O(1)",
    },
  },
  {
    problemId: "102",
    slug: "binary-tree-level-order-traversal",
    title: "Binary Tree Level Order Traversal",
    algorithmType: "Breadth-First Search",
    templateId: "binary-tree-level-order-traversal",
    supportedLanguages: [...supportedLanguages],
    complexity: {
      time: "O(n)",
      space: "O(n)",
    },
  },
  {
    problemId: "46",
    slug: "permutations",
    title: "Permutations",
    algorithmType: "Backtracking",
    templateId: "permutations",
    supportedLanguages: [...supportedLanguages],
    complexity: {
      time: "O(n!)",
      space: "O(n)",
    },
  },
  {
    problemId: "300",
    slug: "longest-increasing-subsequence",
    title: "Longest Increasing Subsequence",
    algorithmType: "Dynamic Programming",
    templateId: "longest-increasing-subsequence",
    supportedLanguages: [...supportedLanguages],
    complexity: {
      time: "O(n^2)",
      space: "O(n)",
    },
  },
  {
    problemId: "200",
    slug: "number-of-islands",
    title: "Number of Islands",
    algorithmType: "Graph Traversal",
    templateId: "number-of-islands",
    supportedLanguages: [...supportedLanguages],
    complexity: {
      time: "O(mn)",
      space: "O(mn)",
    },
  },
  {
    problemId: "23",
    slug: "merge-k-sorted-lists",
    title: "Merge K Sorted Lists",
    algorithmType: "Heap",
    templateId: "merge-k-sorted-lists",
    supportedLanguages: [...supportedLanguages],
    complexity: {
      time: "O(n log k)",
      space: "O(k)",
    },
  },
]
