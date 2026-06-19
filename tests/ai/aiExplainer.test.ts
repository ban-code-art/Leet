import { describe, expect, it, vi } from "vitest"

import { requestAiExplanation } from "../../src/ai/aiExplainer"
import { defaultAiSettings, originFromEndpoint } from "../../src/ai/aiSettings"

const baseRequest = {
  title: "Inspect nums[1]",
  explanation: "Check whether the complement was seen before.",
  code: "function twoSum(nums, target) { return []; }",
  variables: { index: 1, complement: 2 },
}

function okResponse(content: string) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ choices: [{ message: { content } }] }),
    text: async () => content,
  }
}

describe("requestAiExplanation", () => {
  it("returns the offline explanation when AI is disabled", async () => {
    const fetchMock = vi.fn()
    const result = await requestAiExplanation(baseRequest, { ...defaultAiSettings, enabled: false }, { fetch: fetchMock })

    expect(result.status).toBe("offline")
    expect(result.text).toBe(baseRequest.explanation)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("returns a typed disabled state when enabled without an API key", async () => {
    const fetchMock = vi.fn()
    const result = await requestAiExplanation(
      baseRequest,
      { ...defaultAiSettings, enabled: true, apiKey: "  " },
      { fetch: fetchMock },
    )

    expect(result.status).toBe("disabled")
    if (result.status === "disabled") {
      expect(result.reason).toBe("MISSING_API_KEY")
    }
    expect(result.text).toBe(baseRequest.explanation)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("returns AI text on a successful response", async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse("A clearer explanation."))
    const result = await requestAiExplanation(
      baseRequest,
      { ...defaultAiSettings, enabled: true, apiKey: "sk-test" },
      { fetch: fetchMock },
    )

    expect(result.status).toBe("ai")
    expect(result.text).toBe("A clearer explanation.")
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it("does not transmit user code unless sendCode is explicitly enabled", async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse("ok"))
    await requestAiExplanation(
      baseRequest,
      { ...defaultAiSettings, enabled: true, apiKey: "sk-test", sendCode: false },
      { fetch: fetchMock },
    )

    const init = fetchMock.mock.calls[0][1] as { body: string }
    expect(init.body).not.toContain("function twoSum")
  })

  it("transmits user code when sendCode is enabled", async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse("ok"))
    await requestAiExplanation(
      baseRequest,
      { ...defaultAiSettings, enabled: true, apiKey: "sk-test", sendCode: true },
      { fetch: fetchMock },
    )

    const init = fetchMock.mock.calls[0][1] as { body: string }
    expect(init.body).toContain("function twoSum")
  })

  it("falls back to the offline explanation when the API returns an error status", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 500, text: async () => "server error", json: async () => ({}) })
    const result = await requestAiExplanation(
      baseRequest,
      { ...defaultAiSettings, enabled: true, apiKey: "sk-test" },
      { fetch: fetchMock },
    )

    expect(result.status).toBe("fallback")
    expect(result.text).toBe(baseRequest.explanation)
  })

  it("falls back when fetch rejects", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("network down"))
    const result = await requestAiExplanation(
      baseRequest,
      { ...defaultAiSettings, enabled: true, apiKey: "sk-test" },
      { fetch: fetchMock },
    )

    expect(result.status).toBe("fallback")
    expect(result.text).toBe(baseRequest.explanation)
  })

  it("falls back when the response shape is invalid", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ unexpected: true }), text: async () => "" })
    const result = await requestAiExplanation(
      baseRequest,
      { ...defaultAiSettings, enabled: true, apiKey: "sk-test" },
      { fetch: fetchMock },
    )

    expect(result.status).toBe("fallback")
    expect(result.text).toBe(baseRequest.explanation)
  })
})

describe("AI privacy defaults", () => {
  it("ships disabled and does not send code by default", () => {
    expect(defaultAiSettings.enabled).toBe(false)
    expect(defaultAiSettings.sendCode).toBe(false)
    expect(defaultAiSettings.apiKey).toBe("")
  })

  it("derives a host-permission origin pattern from the endpoint", () => {
    expect(originFromEndpoint("https://api.openai.com/v1/chat/completions")).toBe("https://api.openai.com/*")
    expect(originFromEndpoint("not a url")).toBeNull()
  })
})
