import {
  type BoardMap,
  createEngine,
  type EngineRules,
  type Moment,
  type Snapshot,
} from '../../engine/index.ts'
import { sharedPartsBox, type SharedPartsRules } from '../../parts/index.ts'

export const STARTING_RULES = { dropperEverySteps: 42, stillStepsToFade: 180 }
const DEFAULT_CHECKPOINT_EVERY = 300

export type HeadlessRules = SharedPartsRules & EngineRules

export interface HeadlessMatch {
  readonly map: BoardMap
  readonly seed: number
  readonly steps: number
  readonly checkpointEvery?: number
  readonly rules?: Partial<HeadlessRules>
}

export interface Fingerprint {
  readonly step: number
  readonly value: string
}

export interface HeadlessResult {
  readonly moments: readonly Moment[]
  readonly snapshot: Snapshot
  readonly fingerprints: readonly Fingerprint[]
}

export async function runHeadless(match: HeadlessMatch): Promise<HeadlessResult> {
  const rules: HeadlessRules = { ...STARTING_RULES, ...match.rules }
  const checkpointEvery = match.checkpointEvery ?? DEFAULT_CHECKPOINT_EVERY
  const engine = await createEngine({
    map: match.map,
    seed: match.seed,
    kinds: sharedPartsBox(rules),
    rules,
    sideOf: () => 0,
  })
  try {
    const moments: Moment[] = []
    const fingerprints: Fingerprint[] = []
    for (let step = 1; step <= match.steps; step++) {
      moments.push(...engine.step())
      if (step % checkpointEvery === 0 || step === match.steps) {
        fingerprints.push({ step, value: engine.fingerprint() })
      }
    }
    return { moments, snapshot: engine.snapshot(), fingerprints }
  } finally {
    engine.destroy()
  }
}
