import { STEPS_PER_SECOND } from '../../engine/index.ts'
import { type Speed, type SteppingEngine } from '../../runner/onScreen/index.ts'

export interface FrameStats {
  readonly count: number
  readonly p50: number
  readonly p90: number
  readonly p95: number
  readonly p99: number
  readonly max: number
  readonly shareWithin40: number
  readonly shareWithin20: number
}

export interface RunStats {
  readonly frames: FrameStats
  readonly steps: number
  readonly meanStepMs: number
  readonly longestStepMs: number
  readonly simSecondsLost: number
  readonly playToFirstMovingFrameMs: number | null
}

export interface Measurement {
  playPressed(): void
  timeSteps(engine: SteppingEngine): SteppingEngine
  frame(step: number): void
  matchRestarted(): void
  result(): RunStats
}

function percentile(sorted: readonly number[], percent: number): number {
  if (sorted.length === 0) return 0
  return sorted[Math.max(0, Math.ceil((percent / 100) * sorted.length) - 1)]!
}

function shareAtMost(values: readonly number[], limit: number): number {
  if (values.length === 0) return 0
  return values.filter((value) => value <= limit).length / values.length
}

export function createMeasurement(readClock: () => number, speed: Speed): Measurement {
  const frameGaps: number[] = []
  const stepDurations: number[] = []
  let pressedAt: number | null = null
  let firstMovingAt: number | null = null
  let lastFrameAt: number | null = null

  return {
    playPressed() {
      pressedAt = readClock()
    },
    timeSteps(engine) {
      return {
        step() {
          const startedAt = readClock()
          const moments = engine.step()
          stepDurations.push(readClock() - startedAt)
          return moments
        },
        snapshot: () => engine.snapshot(),
      }
    },
    frame(step) {
      const at = readClock()
      if (lastFrameAt !== null) frameGaps.push(at - lastFrameAt)
      lastFrameAt = at
      if (firstMovingAt === null && step > 0) firstMovingAt = at
    },
    matchRestarted() {
      lastFrameAt = null
    },
    result() {
      const sortedGaps = [...frameGaps].sort((a, b) => a - b)
      const wallMs = frameGaps.reduce((sum, gap) => sum + gap, 0)
      const owedSteps = (wallMs * STEPS_PER_SECOND * speed) / 1000
      const stepTotal = stepDurations.reduce((sum, each) => sum + each, 0)
      return {
        frames: {
          count: frameGaps.length,
          p50: percentile(sortedGaps, 50),
          p90: percentile(sortedGaps, 90),
          p95: percentile(sortedGaps, 95),
          p99: percentile(sortedGaps, 99),
          max: sortedGaps.at(-1) ?? 0,
          shareWithin40: shareAtMost(frameGaps, 40),
          shareWithin20: shareAtMost(frameGaps, 20),
        },
        steps: stepDurations.length,
        meanStepMs: stepDurations.length === 0 ? 0 : stepTotal / stepDurations.length,
        longestStepMs: stepDurations.reduce((longest, each) => Math.max(longest, each), 0),
        simSecondsLost: Math.max(0, owedSteps - stepDurations.length) / STEPS_PER_SECOND,
        playToFirstMovingFrameMs:
          pressedAt === null || firstMovingAt === null ? null : firstMovingAt - pressedAt,
      }
    },
  }
}
