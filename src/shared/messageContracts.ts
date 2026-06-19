export type OpenFullscreenMessage = {
  type: "OPEN_FULLSCREEN"
  payload: {
    slug: string
  }
}

export type ContentMessage = OpenFullscreenMessage
