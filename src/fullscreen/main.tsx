import React from "react"
import { createRoot } from "react-dom/client"

import type { ProblemContext } from "../shared/types"

const placeholderProblem: ProblemContext = {
  problemId: "0",
  slug: "baseline",
  title: "Algorithm Visualizer",
  language: "javascript",
  code: "",
  sampleInput: "",
}

function App() {
  return (
    <main aria-label="Algorithm visualizer">
      <h1>{placeholderProblem.title}</h1>
    </main>
  )
}

const root = document.getElementById("root")

if (!root) {
  throw new Error("Fullscreen root element missing")
}

createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
