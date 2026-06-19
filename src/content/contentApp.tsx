const rootId = "algorithm-visualizer-plugin-root"

if (!document.getElementById(rootId)) {
  const root = document.createElement("div")
  root.id = rootId
  root.hidden = true
  document.documentElement.append(root)
}
