import { type BoardMap, createEngine, type Moment, type Snapshot } from '../../engine/index.ts'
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
