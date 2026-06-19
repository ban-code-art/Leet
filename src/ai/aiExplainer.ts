import type { AiSettings } from "./aiSettings"

/**
 * Optional AI explanation enhancement. The core animation never depends on this
 * module: when AI is disabled, unauthorized, unreachable, or returns malformed
 * data, the caller always receives a usable `text` (the offline explanation).
 */
export type AiExplanationRequest = {
  title: string
  explanation: string
  code?: string
  language?: string
  variables?: Record<string, unknown>
}

export type AiDisabledReason = "MISSING_API_KEY"

export type AiExplanationOutcome =
  | { status: "offline"; text: string }
  | { status: "disabled"; reason: AiDisabledReason; text: string }
  | { status: "ai"; text: string }
  | { status: "fallback"; text: string; error: string }

export type AiExplainerDeps = {
  fetch: typeof fetch
}

export async function requestAiExplanation(
  request: AiExplanationRequest,
  settings: AiSettings,
  deps: AiExplainerDeps,
): Promise<AiExplanationOutcome> {
  const offline = request.explanation

  if (!settings.enabled) {
    return { status: "offline", text: offline }
  }
  if (!settings.apiKey.trim()) {
    return { status: "disabled", reason: "MISSING_API_KEY", text: offline }
  }

  try {
    const response = await deps.fetch(settings.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${settings.apiKey}`,
      },
      body: JSON.stringify(buildPayload(request, settings)),
    })

    if (!response.ok) {
      const detail = await safeText(response)
      return {
        status: "fallback",
        text: offline,
        error: `AI request failed with status ${response.status}${detail ? `: ${detail}` : ""}`,
      }
    }

    const data: unknown = await response.json()
    const text = extractText(data)
    if (!text) {
      return { status: "fallback", text: offline, error: "AI response did not contain any explanation text" }
    }
    return { status: "ai", text }
  } catch (error) {
    return {
      status: "fallback",
      text: offline,
      error: error instanceof Error ? error.message : "AI request failed",
    }
  }
}

function buildPayload(request: AiExplanationRequest, settings: AiSettings) {
  return {
    model: settings.model,
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content:
          "You explain a single algorithm animation step to a student in one or two concise, intuitive sentences. Reply with only the explanation.",
      },
      { role: "user", content: buildUserPrompt(request, settings) },
    ],
  }
}

function buildUserPrompt(request: AiExplanationRequest, settings: AiSettings): string {
  const lines = [`Step: ${request.title}`, `Current explanation: ${request.explanation}`]
  if (request.language) {
    lines.push(`Language: ${request.language}`)
  }
  if (request.variables && Object.keys(request.variables).length > 0) {
    lines.push(`Variables: ${JSON.stringify(request.variables)}`)
  }
  // Privacy: only include the user's code when they have explicitly opted in.
  if (settings.sendCode && request.code) {
    lines.push(`User code:\n${request.code}`)
  }
  lines.push("Rewrite the explanation to be clearer for a learner.")
  return lines.join("\n")
}

function extractText(data: unknown): string | null {
  if (!data || typeof data !== "object") {
    return null
  }
  const choices = (data as { choices?: unknown }).choices
  if (!Array.isArray(choices) || choices.length === 0) {
    return null
  }
  const message = (choices[0] as { message?: unknown }).message
  const content = message && typeof message === "object" ? (message as { content?: unknown }).content : undefined
  return typeof content === "string" && content.trim() ? content.trim() : null
}

async function safeText(response: { text: () => Promise<string> }): Promise<string> {
  try {
    return (await response.text()).slice(0, 200)
  } catch {
    return ""
  }
}
