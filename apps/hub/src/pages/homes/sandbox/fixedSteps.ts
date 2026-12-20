const MOST_STEPS_PER_FRAME = 3
const HALF_STEP = 0.5

export const fixedSteps = (): ((frames: number) => number) => {
  let owed = HALF_STEP
  return (frames) => {
    owed += frames
    const steps = Math.min(Math.floor(owed), MOST_STEPS_PER_FRAME)
    owed = owed - steps >= 1 ? HALF_STEP : owed - steps
    return steps
  }
}
