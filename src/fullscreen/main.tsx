import React from "react"
import { createRoot } from "react-dom/client"

import { FullscreenApp } from "../ui/FullscreenApp"
import "../ui/viewer.css"

const root = document.getElementById("root")

if (!root) {
  throw new Error("Fullscreen root element missing")
}

createRoot(root).render(
  <React.StrictMode>
    <FullscreenApp />
  </React.StrictMode>,
)
