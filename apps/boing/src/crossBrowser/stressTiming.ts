const WINDOW_STEPS = 250
const TRIPWIRE_FACTOR = 2

export interface TimedStress {
  readonly windowMeans: readonly number[]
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

export function tripwireLimit(recordedMeanMillis: number): number {
  return recordedMeanMillis * TRIPWIRE_FACTOR
}
