import type { ProblemContext, SupportedLanguage } from "../shared/types"

export type LeetCodeAdapterErrorCode =
  | "NOT_LEETCODE_PROBLEM_PAGE"
  | "PROBLEM_TITLE_NOT_FOUND"
  | "CODE_NOT_FOUND"
  | "UNSUPPORTED_LANGUAGE"
  | "SAMPLE_INPUT_NOT_FOUND"

export type LeetCodeAdapterError = {
  code: LeetCodeAdapterErrorCode
  message: string
  recoverable: boolean
}

export type ProblemContextResult =
  | {
      ok: true
      context: ProblemContext
    }
  | {
      ok: false
      error: LeetCodeAdapterError
    }

type LocationLike = Pick<Location, "pathname"> | URL

export function readProblemContext(document: Document, location: LocationLike): ProblemContextResult {
  const slug = readSlug(location)
  if (!slug) {
    return recoverableError("NOT_LEETCODE_PROBLEM_PAGE", "Current page is not a LeetCode CN problem page.")
  }

  const title = readTitle(document)
  if (!title) {
    return recoverableError("PROBLEM_TITLE_NOT_FOUND", "Could not read the LeetCode problem title.")
  }

  const languageText = readLanguageText(document)
  const language = parseSupportedLanguage(languageText)
  if (!language) {
    return recoverableError(
      "UNSUPPORTED_LANGUAGE",
      `Unsupported or unreadable language: ${languageText || "unknown"}.`,
    )
  }

  const code = readEditorCode(document)
  if (!code) {
    return recoverableError("CODE_NOT_FOUND", "Could not read code from the LeetCode editor.")
  }

  const sampleInput = readSampleInput(document)
  if (!sampleInput) {
    return recoverableError("SAMPLE_INPUT_NOT_FOUND", "Could not read the example input from the problem page.")
  }

  return {
    ok: true,
    context: {
      problemId: title.problemId,
      slug,
      title: title.title,
      language,
      code,
      sampleInput,
    },
  }
}

function recoverableError(code: LeetCodeAdapterErrorCode, message: string): ProblemContextResult {
  return {
    ok: false,
    error: {
      code,
      message,
      recoverable: true,
    },
  }
}

function readSlug(location: LocationLike): string | undefined {
  const match = location.pathname.match(/\/problems\/([^/?#]+)/)
  return match?.[1]
}

function readTitle(document: Document): { problemId: string; title: string } | undefined {
  const titleText = readFirstText(document, [
    "[data-cy='question-title']",
    "[data-testid='question-title']",
    ".question-title",
    "h1",
  ])
  if (!titleText) {
    return undefined
  }

  const numberedTitle = titleText.match(/^\s*(\d+)\.\s*(.+?)\s*$/)
  if (numberedTitle) {
    return {
      problemId: numberedTitle[1],
      title: numberedTitle[2],
    }
  }

  return {
    problemId: "",
    title: titleText,
  }
}

function readLanguageText(document: Document): string | undefined {
  return readFirstText(document, [
    "[data-testid='language-selector']",
    "[data-cy='lang-select']",
    "[data-testid='lang-select']",
    ".ant-select-selection-item",
    "button[aria-haspopup='listbox']",
  ])
}

function parseSupportedLanguage(languageText: string | undefined): SupportedLanguage | undefined {
  const normalized = languageText?.toLowerCase().replace(/\s+/g, "")
  if (!normalized) {
    return undefined
  }

  if (normalized.includes("javascript") || normalized === "js") {
    return "javascript"
  }

  if (normalized.includes("python")) {
    return "python"
  }

  return undefined
}

function readEditorCode(document: Document): string | undefined {
  const monacoLines = Array.from(document.querySelectorAll(".monaco-editor .view-lines .view-line"))
    .map((line) => line.textContent ?? "")
    .join("\n")
    .trim()
  if (monacoLines) {
    return monacoLines
  }

  const valueElement = document.querySelector<HTMLTextAreaElement | HTMLInputElement>(
    "[data-editor-code], [data-testid='code-editor'], textarea[name='code'], .monaco-editor textarea",
  )
  if (valueElement?.value.trim()) {
    return valueElement.value.trim()
  }

  return readFirstText(document, ["pre code[data-language]", "pre code"])
}

function readSampleInput(document: Document): string | undefined {
  const sample = readFirstText(document, [
    "[data-testid='sample-input']",
    "[data-cy='sample-input']",
    "[data-cy='sample-testcase']",
    "pre",
  ])

  return sample?.replace(/^\s*输入[:：]\s*/, "")
}

function readFirstText(document: Document, selectors: string[]): string | undefined {
  for (const selector of selectors) {
    const element = document.querySelector(selector)
    const text = normalizeBlockText(element?.textContent)
    if (text) {
      return text
    }
  }

  return undefined
}

function normalizeBlockText(text: string | null | undefined): string | undefined {
  const normalized = text
    ?.replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n")

  return normalized || undefined
}
