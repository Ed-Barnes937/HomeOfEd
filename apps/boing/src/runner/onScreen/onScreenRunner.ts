import {
  type MarbleView,
  type Moment,
  type Snapshot,
  STEPS_PER_SECOND,
} from '../../engine/index.ts'

const STEP_BUDGET_SHARE = 0.6
const SHORTEST_FRAME_MS = 1000 / 60
const LONGEST_FRAME_MS = 1000 / 30
const LONGEST_CATCH_UP_MS = 100
const WHOLE_STEP = 1 - 1e-6

export interface SteppingEngine {
  step(): readonly Moment[]
  snapshot(): Snapshot
}

export function listening(
  engine: SteppingEngine,
  onMoments: (moments: readonly Moment[]) => void,
): SteppingEngine {
  return {
    step() {
      const moments = engine.step()
      onMoments(moments)
      return moments
    },
    snapshot: () => engine.snapshot(),
  }
}

export type Speed = 1 | 2 | 4

export const SPEEDS: readonly Speed[] = [1, 2, 4]

export interface OnScreenRunner {
  frame(at: number): Snapshot
  snapshot(): Snapshot
  setSpeed(speed: Speed): void
  pause(): void
  resume(): void
}

export function createOnScreenRunner(
  engine: SteppingEngine,
  readClock: () => number,
  isOver: () => boolean = () => false,
  onStrain: () => void = () => {},
): OnScreenRunner {
  let previous = engine.snapshot()
  let current = previous
  let owedSteps = 0
  let lastFrameAt: number | null = null
  let speed: Speed = 1
  let paused = false

  function stepWithin(budgetMs: number): void {
    const startedAt = readClock()
    let lastStepMs = 0
    let stepped = 0
    while (owedSteps >= WHOLE_STEP && !isOver()) {
      if (stepped > 0 && readClock() - startedAt + lastStepMs > budgetMs) {
        owedSteps %= 1
        onStrain()
        return
      }
      const stepStartedAt = readClock()
      engine.step()
      lastStepMs = readClock() - stepStartedAt
      previous = current
      current = engine.snapshot()
      owedSteps = Math.max(0, owedSteps - 1)
      stepped++
    }
  }

  return {
    frame(at) {
      if (lastFrameAt !== null && !paused && !isOver()) {
        const elapsedMs = Math.min(at - lastFrameAt, LONGEST_CATCH_UP_MS)
        const frameMs = Math.min(Math.max(elapsedMs, SHORTEST_FRAME_MS), LONGEST_FRAME_MS)
        owedSteps += (elapsedMs * STEPS_PER_SECOND * speed) / 1000
        stepWithin(frameMs * STEP_BUDGET_SHARE)
      }
      lastFrameAt = at
      return isOver() ? current : between(previous, current, owedSteps)
    },
    snapshot: () => current,
    setSpeed(next) {
      speed = next
    },
    pause() {
      paused = true
    },
    resume() {
      paused = false
    },
  }
}

function between(previous: Snapshot, current: Snapshot, alpha: number): Snapshot {
  if (previous === current) return current
  const before = new Map(previous.marbles.map((marble) => [marble.id, marble]))
  return {
    ...current,
    marbles: current.marbles.map((marble): MarbleView => {
      const was = before.get(marble.id)
      if (!was) return marble
      return {
        ...marble,
        x: was.x + (marble.x - was.x) * alpha,
        y: was.y + (marble.y - was.y) * alpha,
      }
    }),
  }
}
