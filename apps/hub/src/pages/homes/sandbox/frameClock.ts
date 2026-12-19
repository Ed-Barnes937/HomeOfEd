export const FRAME_MS = 1000 / 60
const MOST_FRAMES_PER_STEP = 3

export const frameClock = (): ((now: number) => number) => {
  let lastNow: number | null = null
  return (now) => {
    const frames = lastNow === null ? 0 : (now - lastNow) / FRAME_MS
    lastNow = now
    return Math.min(Math.max(frames, 0), MOST_FRAMES_PER_STEP)
  }
}
