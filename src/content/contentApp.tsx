import React from "react"
import { createRoot } from "react-dom/client"

import { findProblemBySlug } from "../registry/problemRegistry"
import { adapterErrorToReason, describeDegradation, type DegradationNotice } from "../shared/errors"
import type { AnimationStep, ProblemContext } from "../shared/types"
import { generateNumberOfIslandsSteps } from "../templates/numberOfIslands"
import { generateReverseLinkedListSteps } from "../templates/reverseLinkedList"
import { generateTwoSumSteps } from "../templates/twoSum"
import { getTemplateEntry } from "../templates/templateRegistry"
import { AppShell } from "../ui/AppShell"
import viewerStyles from "../ui/viewer.css?inline"
import { readProblemContext } from "./leetcodeAdapter"
import { mountOverlayRoot } from "./mountOverlay"
import type { ContentMessage } from "../shared/messageContracts"

const { shadowRoot } = mountOverlayRoot(document)
const result = readProblemContext(document, window.location)

const appRoot = document.createElement("div")
shadowRoot.replaceChildren(createStyle(), createLauncher(result, appRoot))

if (result.ok) {
  const viewerModel = createViewerModel(result.context)
  createRoot(appRoot).render(
    <React.StrictMode>
      <AppShell
        algorithmType={viewerModel.algorithmType}
        complexity={viewerModel.complexity}
        context={result.context}
        mode="overlay"
        steps={viewerModel.steps}
        templateStatus={viewerModel.templateStatus}
        notice={viewerModel.notice}
        onOpenFullscreen={openFullscreen}
      />
    </React.StrictMode>,
  )
}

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
      padding: 0;
      border: 0;
      background: transparent;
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

    ${viewerStyles}
  `
  return style
}

function createLauncher(contextResult: typeof result, appRoot: HTMLElement) {
  const wrapper = document.createElement("div")
  wrapper.className = "launcher"

  const button = document.createElement("button")
  button.type = "button"
  button.textContent = "算法演示"

  const panel = document.createElement("aside")
  panel.hidden = true
  panel.append(contextResult.ok ? appRoot : createPanelContent(contextResult))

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
    const notice = describeDegradation(adapterErrorToReason(contextResult.error.code))
    title.textContent = notice.title
    detail.textContent = notice.detail
    fragment.append(title, detail)
  }

  return fragment
}

function createViewerModel(context: ProblemContext): {
  algorithmType?: string
  complexity?: { time: string; space: string }
  steps: AnimationStep[]
  templateStatus: "ready" | "fallback" | "unsupported"
  notice?: DegradationNotice
} {
  const registryResult = findProblemBySlug(context.slug)
  if (!registryResult.ok) {
    return {
      steps: [fallbackStep(context, "This problem is not in the MVP template registry.")],
      templateStatus: "unsupported",
      notice: describeDegradation("UNSUPPORTED_PROBLEM"),
    }
  }

  const metadata = registryResult.problem
  const steps = createTemplateSteps(context)
  const isFallback = steps[0]?.id.startsWith("fallback") ?? false
  return {
    algorithmType: metadata.algorithmType,
    complexity: metadata.complexity,
    steps,
    templateStatus: isFallback ? "fallback" : "ready",
    notice: isFallback ? describeDegradation("TEMPLATE_FALLBACK") : undefined,
  }
}

function createTemplateSteps(context: ProblemContext): AnimationStep[] {
  if (context.slug === "two-sum") {
    return generateTwoSumSteps(parseTwoSumInput(context.sampleInput) ?? { nums: [2, 7, 11, 15], target: 9 })
  }

  if (context.slug === "reverse-linked-list") {
    return generateReverseLinkedListSteps({ values: parseListInput(context.sampleInput) ?? [1, 2, 3] })
  }

  if (context.slug === "number-of-islands") {
    return generateNumberOfIslandsSteps({
      grid: [
        ["1", "1", "0"],
        ["0", "1", "0"],
        ["1", "0", "1"],
      ],
    })
  }

  // Any other registered MVP problem animates from its template's sample input.
  const entry = getTemplateEntry(context.templateId ?? context.slug)
  if (entry) {
    return entry.buildDefaultSteps()
  }

  return [fallbackStep(context, "The template is registered, but its animation will be added in the MVP template completion pass.")]
}

function parseTwoSumInput(sampleInput: string): { nums: number[]; target: number } | undefined {
  const numsMatch = sampleInput.match(/nums\s*=\s*(\[[^\]]+\])/)
  const targetMatch = sampleInput.match(/target\s*=\s*(-?\d+)/)
  if (!numsMatch || !targetMatch) {
    return undefined
  }

  try {
    const nums = JSON.parse(numsMatch[1]) as unknown
    if (Array.isArray(nums) && nums.every((item) => typeof item === "number")) {
      return {
        nums,
        target: Number(targetMatch[1]),
      }
    }
  } catch {
    return undefined
  }

  return undefined
}

function parseListInput(sampleInput: string): number[] | undefined {
  const listMatch = sampleInput.match(/(?:head|list)\s*=\s*(\[[^\]]+\])/)
  if (!listMatch) {
    return undefined
  }

  try {
    const values = JSON.parse(listMatch[1]) as unknown
    if (Array.isArray(values) && values.every((item) => typeof item === "number")) {
      return values
    }
  } catch {
    return undefined
  }

  return undefined
}

function fallbackStep(context: ProblemContext, explanation: string): AnimationStep {
  return {
    id: `fallback-${context.slug}`,
    title: "Template fallback",
    explanation,
    visualState: {
      slug: context.slug,
    },
    variables: {
      language: context.language,
    },
    action: "highlight",
  }
}

function openFullscreen() {
  const url =
    typeof chrome !== "undefined" && chrome.runtime?.getURL ? chrome.runtime.getURL("fullscreen.html") : "/fullscreen.html"
  window.open(url, "_blank", "noopener")
}

export function createOpenFullscreenMessage(slug: string): ContentMessage {
  return {
    type: "OPEN_FULLSCREEN",
    payload: {
      slug,
    },
  }
}
