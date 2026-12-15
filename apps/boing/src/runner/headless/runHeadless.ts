import {
  type BoardMap,
  createEngine,
  type Moment,
  type Ranking,
  type Snapshot,
} from '../../engine/index.ts'
import { coreDestruction, type CoreDestructionRules } from '../../modes/index.ts'
import { coreDestructionParts, sharedPartsBox } from '../../parts/index.ts'

const DEFAULT_CHECKPOINT_EVERY = 300

export type HeadlessRules = CoreDestructionRules

export interface HeadlessMatch {
  readonly map: BoardMap
  readonly seed: number
  readonly steps: number
  readonly checkpointEvery?: number
  readonly rules?: Partial<HeadlessRules>
  readonly afterStep?: (step: number, look: () => Snapshot) => void
}

export interface Fingerprint {
  readonly step: number
  readonly value: string
}

export interface HeadlessResult {
  readonly moments: readonly Moment[]
  readonly snapshot: Snapshot
  readonly fingerprints: readonly Fingerprint[]
  readonly stepMillis: readonly number[]
  readonly over: boolean
  readonly ranking: Ranking
}

export async function runHeadless(match: HeadlessMatch): Promise<HeadlessResult> {
  const mode = coreDestruction(match.rules)
  const checkpointEvery = match.checkpointEvery ?? DEFAULT_CHECKPOINT_EVERY
  const engine = await createEngine({
    map: match.map,
    seed: match.seed,
    kinds: [...sharedPartsBox(mode.rules), ...coreDestructionParts(mode.rules)].filter((kind) =>
      mode.parts.includes(kind.name),
    ),
    mode,
  })
  try {
    const moments: Moment[] = []
    const fingerprints: Fingerprint[] = []
    const stepMillis: number[] = []
    for (let step = 1; step <= match.steps; step++) {
      const startedAt = performance.now()
      moments.push(...engine.step())
      stepMillis.push(performance.now() - startedAt)
      match.afterStep?.(step, () => engine.snapshot())
      const over = mode.isOver()
      if (over || step % checkpointEvery === 0 || step === match.steps) {
        fingerprints.push({ step, value: engine.fingerprint() })
      }
      if (over) break
    }
    return {
      moments,
      snapshot: engine.snapshot(),
      fingerprints,
      stepMillis,
      over: mode.isOver(),
      ranking: mode.ranking(),
    }
  } finally {
    engine.destroy()
  }
}
