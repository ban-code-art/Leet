import "@testing-library/jest-dom/vitest"

import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AppShell } from "../../src/ui/AppShell"
import { describeDegradation } from "../../src/shared/errors"
import type { AnimationStep, ProblemContext } from "../../src/shared/types"

const context: ProblemContext = {
  problemId: "9999",
  slug: "some-unsupported-problem",
  title: "Some Unsupported Problem",
  language: "javascript",
  code: "function solve() {}",
  sampleInput: "n = 1",
}

const fallbackSteps: AnimationStep[] = [
  {
    id: "fallback-some-unsupported-problem",
    title: "Template fallback",
    explanation: "No template yet.",
    visualState: { slug: "some-unsupported-problem" },
    variables: { language: "javascript" },
    action: "highlight",
  },
]

describe("AppShell degradation states", () => {
  it("renders a degradation banner while still showing playback controls (no blank panel)", () => {
    render(
      <AppShell
        context={context}
        steps={fallbackSteps}
        mode="overlay"
        templateStatus="unsupported"
        notice={describeDegradation("UNSUPPORTED_PROBLEM")}
      />,
    )

    const banner = screen.getByRole("status")
    expect(banner).toHaveTextContent("暂不支持该题")
    expect(screen.getByRole("button", { name: "Auto" })).toBeInTheDocument()
    expect(screen.getByLabelText("Playback controls")).toBeInTheDocument()
  })

  it("does not render a banner when there is no notice", () => {
    render(<AppShell context={context} steps={fallbackSteps} mode="overlay" templateStatus="ready" />)
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })
})
