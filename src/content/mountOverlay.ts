export const overlayRootId = "algorithm-visualizer-plugin-root"

export type OverlayRoot = {
  host: HTMLElement
  shadowRoot: ShadowRoot
}

export function mountOverlayRoot(document: Document): OverlayRoot {
  let host = document.getElementById(overlayRootId)

  if (!host) {
    host = document.createElement("div")
    host.id = overlayRootId
    document.documentElement.append(host)
  }

  return {
    host,
    shadowRoot: host.shadowRoot ?? host.attachShadow({ mode: "open" }),
  }
}
