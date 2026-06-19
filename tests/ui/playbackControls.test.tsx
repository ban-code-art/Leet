import "@testing-library/jest-dom/vitest"

import { fireEvent, render, screen } from "@testing-library/react"
import { useState } from "react"
import { describe, expect, it } from "vitest"

import { PlaybackControls } from "../../src/ui/PlaybackControls"
import type { AnimationStep } from "../../src/shared/types"

const steps: AnimationStep[] = [
  {
    id: "a",
    title: "First",
    explanation: "First step",
    visualState: {},
    variables: {},
    action: "highlight",
  },
  {
    id: "b",
    title: "Second",
    explanation: "Second step",
    visualState: {},
    variables: {},
    action: "move_pointer",
  },
  {
    id: "c",
    title: "Third",
    explanation: "Third step",
    visualState: {},
    variables: {},
    action: "highlight",
  },
]

function Harness() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [fullscreenOpened, setFullscreenOpened] = useState(false)

  return (
    <>
      <PlaybackControls
        currentIndex={currentIndex}
        isPlaying={isPlaying}
        speed={speed}
        steps={steps}
        onNext={() => setCurrentIndex((index) => Math.min(index + 1, steps.length - 1))}
        onOpenFullscreen={() => setFullscreenOpened(true)}
        onPrevious={() => setCurrentIndex((index) => Math.max(index - 1, 0))}
        onReset={() => setCurrentIndex(0)}
        onSpeedChange={setSpeed}
        onTogglePlay={() => setIsPlaying((value) => !value)}
      />
      <output data-testid="fullscreen-state">{fullscreenOpened ? "opened" : "closed"}</output>
    </>
  )
}

describe("PlaybackControls", () => {
  it("renders playback controls and drives step, speed, and fullscreen state", () => {
    render(<Harness />)

    expect(screen.getByText("1 / 3")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Previous step" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Next step" })).not.toBeDisabled()
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Next step" }))
    expect(screen.getByText("2 / 3")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Previous step" })).not.toBeDisabled()

    fireEvent.click(screen.getByRole("button", { name: "Next step" }))
    expect(screen.getByText("3 / 3")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Next step" })).toBeDisabled()

    fireEvent.click(screen.getByRole("button", { name: "Pause" }))
    expect(screen.getByRole("button", { name: "Auto" })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Playback speed"), { target: { value: "1.5" } })
    expect(screen.getByText("1.5x")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Reset playback" }))
    expect(screen.getByText("1 / 3")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Open fullscreen" }))
    expect(screen.getByTestId("fullscreen-state")).toHaveTextContent("opened")
  })
})
