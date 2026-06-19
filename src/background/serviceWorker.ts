import { requestAiExplanation, type AiExplanationOutcome, type AiExplanationRequest } from "../ai/aiExplainer"
import { loadAiSettings, originFromEndpoint } from "../ai/aiSettings"

/**
 * Background service worker. It owns the only privileged AI surface: the AI
 * network request and the optional host-permission grant both happen here, not
 * in the content script. The content overlay stays fully functional without
 * ever talking to this worker.
 */
type AiEnhanceMessage = { type: "AI_ENHANCE"; request: AiExplanationRequest }
type AiPermissionMessage = { type: "AI_REQUEST_PERMISSION"; endpoint: string }
type BackgroundMessage = AiEnhanceMessage | AiPermissionMessage

chrome.runtime.onInstalled.addListener(() => undefined)

chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
  if (!message || typeof message !== "object" || !("type" in message)) {
    return undefined
  }
  const typed = message as BackgroundMessage

  if (typed.type === "AI_ENHANCE") {
    void handleEnhance(typed.request).then(sendResponse)
    return true // keep the message channel open for the async response
  }

  if (typed.type === "AI_REQUEST_PERMISSION") {
    void handlePermission(typed.endpoint).then(sendResponse)
    return true
  }

  return undefined
})

async function handleEnhance(request: AiExplanationRequest): Promise<AiExplanationOutcome> {
  const settings = await loadAiSettings()
  return requestAiExplanation(request, settings, { fetch: (input, init) => fetch(input, init) })
}

async function handlePermission(endpoint: string): Promise<{ granted: boolean }> {
  const origin = originFromEndpoint(endpoint)
  if (!origin) {
    return { granted: false }
  }
  try {
    const granted = await chrome.permissions.request({ origins: [origin] })
    return { granted }
  } catch {
    return { granted: false }
  }
}
