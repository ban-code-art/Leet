import { readProblemContext } from "./leetcodeAdapter"
import { mountOverlayRoot } from "./mountOverlay"
import type { ContentMessage } from "../shared/messageContracts"

const { shadowRoot } = mountOverlayRoot(document)
const result = readProblemContext(document, window.location)

shadowRoot.replaceChildren(createStyle(), createLauncher(result))

function createStyle() {
  const style = document.createElement("style")
  style.textContent = `
    :host {
      all: initial;
    }

    .launcher {
      position: fixed;
      right: 20px;
      bottom: 24px;
      z-index: 2147483647;
      display: grid;
      gap: 8px;
      justify-items: end;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    button {
      border: 0;
      border-radius: 6px;
      background: #111827;
      color: #ffffff;
      cursor: pointer;
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      padding: 10px 12px;
      box-shadow: 0 8px 24px rgba(17, 24, 39, 0.22);
    }

    aside {
      box-sizing: border-box;
      width: min(360px, calc(100vw - 32px));
      border: 1px solid #d1d5db;
      border-radius: 8px;
      background: #ffffff;
      color: #111827;
      padding: 12px;
      box-shadow: 0 18px 42px rgba(17, 24, 39, 0.18);
      font-size: 13px;
      line-height: 1.45;
    }

    aside[hidden] {
      display: none;
    }

    strong {
      display: block;
      margin-bottom: 4px;
      font-size: 14px;
    }

    code {
      display: block;
      max-height: 120px;
      overflow: auto;
      margin-top: 8px;
      border-radius: 6px;
      background: #f3f4f6;
      padding: 8px;
      white-space: pre-wrap;
    }
  `
  return style
}

function createLauncher(contextResult: typeof result) {
  const wrapper = document.createElement("div")
  wrapper.className = "launcher"

  const button = document.createElement("button")
  button.type = "button"
  button.textContent = "算法演示"

  const panel = document.createElement("aside")
  panel.hidden = true
  panel.append(createPanelContent(contextResult))

  button.addEventListener("click", () => {
    panel.hidden = !panel.hidden
  })

  wrapper.append(button, panel)
  return wrapper
}

function createPanelContent(contextResult: typeof result) {
  const fragment = document.createDocumentFragment()
  const title = document.createElement("strong")
  const detail = document.createElement("div")

  if (contextResult.ok) {
    title.textContent = contextResult.context.title
    detail.textContent = `${contextResult.context.slug} · ${contextResult.context.language}`
    const code = document.createElement("code")
    code.textContent = contextResult.context.code
    fragment.append(title, detail, code)
  } else {
    title.textContent = "页面识别失败"
    detail.textContent = contextResult.error.message
    fragment.append(title, detail)
  }

  return fragment
}

export function createOpenFullscreenMessage(slug: string): ContentMessage {
  return {
    type: "OPEN_FULLSCREEN",
    payload: {
      slug,
    },
  }
}
