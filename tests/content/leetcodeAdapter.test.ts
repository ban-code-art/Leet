import { describe, expect, it } from "vitest"

import { readProblemContext } from "../../src/content/leetcodeAdapter"
import { mountOverlayRoot } from "../../src/content/mountOverlay"
import fixture from "../fixtures/leetcodeTwoSumPage.html?raw"

function fixtureDocument() {
  return new DOMParser().parseFromString(fixture, "text/html")
}

describe("leetcode adapter", () => {
  it("extracts problem context from a leetcode.cn problem page", () => {
    const result = readProblemContext(
      fixtureDocument(),
      new URL("https://leetcode.cn/problems/two-sum/description/"),
    )

    expect(result).toEqual({
      ok: true,
      context: {
        problemId: "1",
        slug: "two-sum",
        title: "两数之和",
        language: "javascript",
        code: "function twoSum(nums, target) {\n  const seen = new Map();\n  return [];\n}",
        sampleInput: "nums = [2,7,11,15], target = 9\n输出：[0,1]",
      },
    })
  })

  it("returns a typed error when editor code cannot be read", () => {
    const document = fixtureDocument()
    document.querySelector(".monaco-editor")?.remove()

    const result = readProblemContext(document, new URL("https://leetcode.cn/problems/two-sum/"))

    expect(result).toEqual({
      ok: false,
      error: {
        code: "CODE_NOT_FOUND",
        message: "Could not read code from the LeetCode editor.",
        recoverable: true,
      },
    })
  })

  it("returns a typed error instead of pretending unsupported languages are supported", () => {
    const document = fixtureDocument()
    const languageSelector = document.querySelector("[data-testid='language-selector']")
    if (languageSelector) {
      languageSelector.textContent = "C++"
    }

    const result = readProblemContext(document, new URL("https://leetcode.cn/problems/two-sum/"))

    expect(result).toEqual({
      ok: false,
      error: {
        code: "UNSUPPORTED_LANGUAGE",
        message: "Unsupported or unreadable language: C++.",
        recoverable: true,
      },
    })
  })
})

describe("overlay mount root", () => {
  it("injects a stable shadow DOM root without duplicating hosts", () => {
    const document = fixtureDocument()

    const first = mountOverlayRoot(document)
    const second = mountOverlayRoot(document)

    expect(first.host).toBe(second.host)
    expect(first.host.id).toBe("algorithm-visualizer-plugin-root")
    expect(first.shadowRoot).toBe(first.host.shadowRoot)
    expect(first.shadowRoot.mode).toBe("open")
    expect(document.querySelectorAll("#algorithm-visualizer-plugin-root")).toHaveLength(1)
  })
})
