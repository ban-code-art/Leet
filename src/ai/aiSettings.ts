/**
 * AI settings storage. The plugin is offline-first: AI is disabled by default,
 * the API key lives only in extension storage, and code is never transmitted
 * unless the user explicitly opts in. Nothing here performs network requests.
 */
export type AiSettings = {
  enabled: boolean
  apiKey: string
  endpoint: string
  model: string
  /** When false, user code is never included in AI requests. */
  sendCode: boolean
}

export const defaultAiSettings: AiSettings = {
  enabled: false,
  apiKey: "",
  endpoint: "https://api.openai.com/v1/chat/completions",
  model: "gpt-4o-mini",
  sendCode: false,
}

const STORAGE_KEY = "algorithmVisualizer.aiSettings"

/** Minimal storage surface so settings can be tested without the chrome API. */
export type SettingsStorageArea = {
  get: (key: string) => Promise<Record<string, unknown>>
  set: (items: Record<string, unknown>) => Promise<void>
}

function resolveStorage(storage?: SettingsStorageArea): SettingsStorageArea | null {
  if (storage) {
    return storage
  }
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return chrome.storage.local as unknown as SettingsStorageArea
  }
  return null
}

export function normalizeAiSettings(value: unknown): AiSettings {
  if (!value || typeof value !== "object") {
    return { ...defaultAiSettings }
  }
  const record = value as Record<string, unknown>
  return {
    enabled: typeof record.enabled === "boolean" ? record.enabled : defaultAiSettings.enabled,
    apiKey: typeof record.apiKey === "string" ? record.apiKey : defaultAiSettings.apiKey,
    endpoint: typeof record.endpoint === "string" && record.endpoint ? record.endpoint : defaultAiSettings.endpoint,
    model: typeof record.model === "string" && record.model ? record.model : defaultAiSettings.model,
    sendCode: typeof record.sendCode === "boolean" ? record.sendCode : defaultAiSettings.sendCode,
  }
}

export async function loadAiSettings(storage?: SettingsStorageArea): Promise<AiSettings> {
  const area = resolveStorage(storage)
  if (!area) {
    return { ...defaultAiSettings }
  }
  try {
    const stored = await area.get(STORAGE_KEY)
    return normalizeAiSettings(stored?.[STORAGE_KEY])
  } catch {
    return { ...defaultAiSettings }
  }
}

export async function saveAiSettings(settings: AiSettings, storage?: SettingsStorageArea): Promise<void> {
  const area = resolveStorage(storage)
  if (!area) {
    return
  }
  await area.set({ [STORAGE_KEY]: settings })
}

/**
 * Converts an endpoint URL into an origin match pattern suitable for
 * `chrome.permissions.request`. Returns null for malformed endpoints so the
 * background never requests a bogus host permission.
 */
export function originFromEndpoint(endpoint: string): string | null {
  try {
    const url = new URL(endpoint)
    return `${url.protocol}//${url.host}/*`
  } catch {
    return null
  }
}
