export const WINDOW_STEPS = 250
const TRIPWIRE_FACTOR = 2

export interface TimedStress {
  readonly windowMeans: readonly number[]
  readonly calibrationMeans: readonly number[]
  readonly parts: number
  readonly marbles: number
  readonly shots: number
}

export function meanOfWindows(millis: readonly number[], windowSteps = WINDOW_STEPS): number[] {
  const means: number[] = []
  for (let start = 0; start + windowSteps <= millis.length; start += windowSteps) {
    const window = millis.slice(start, start + windowSteps)
    means.push(window.reduce((sum, each) => sum + each, 0) / windowSteps)
  }
  return means
}

export function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2
}

export function tripwireLimit(recordedRatio: number): number {
  return recordedRatio * TRIPWIRE_FACTOR
}

export interface CalibratedStress {
  readonly windowMeans: readonly number[]
  readonly calibrationMeans: readonly number[]
}

export interface StressJudgement {
  readonly stressMillis: number
  readonly calibrationMillis: number
  readonly windowRatios: readonly number[]
  readonly ratio: number
  readonly recordedRatio: number
  readonly tripsAbove: number
  readonly trips: boolean
}

export function judgeStress(timed: CalibratedStress, recordedRatio: number): StressJudgement {
  const { windowMeans, calibrationMeans } = timed
  if (calibrationMeans.length !== windowMeans.length + 1) {
    throw new Error(
      `${windowMeans.length} stress windows need ${windowMeans.length + 1} calibrations, got ${calibrationMeans.length}`,
    )
  }
  const windowRatios = windowMeans.map(
    (window, index) => window / Math.min(calibrationMeans[index]!, calibrationMeans[index + 1]!),
  )
  const ratio = median(windowRatios)
  const tripsAbove = tripwireLimit(recordedRatio)
  return {
    stressMillis: median(windowMeans),
    calibrationMillis: median(calibrationMeans),
    windowRatios,
    ratio,
    recordedRatio,
    tripsAbove,
    trips: !(ratio <= tripsAbove),
  }
}
