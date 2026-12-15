import type { Ranking } from '../engine/index.ts'

export interface RunRecord {
  readonly fingerprints: readonly { readonly step: number; readonly value: string }[]
  readonly ranking: Ranking
}

export interface PlayedMatch extends RunRecord {
  readonly over: boolean
}

export type Difference =
  | { kind: 'checkpoint'; step: number; first: string; second: string }
  | { kind: 'length'; firstCount: number; secondCount: number; step: number }
  | { kind: 'ranking'; first: Ranking; second: Ranking }

export type Comparison = { same: true } | { same: false; difference: Difference }

export function compareRuns(first: RunRecord, second: RunRecord): Comparison {
  const shared = Math.min(first.fingerprints.length, second.fingerprints.length)
  for (let i = 0; i < shared; i++) {
    const a = first.fingerprints[i]!
    const b = second.fingerprints[i]!
    if (a.step !== b.step || a.value !== b.value) {
      return {
        same: false,
        difference: {
          kind: 'checkpoint',
          step: Math.min(a.step, b.step),
          first: a.value,
          second: b.value,
        },
      }
    }
  }
  if (first.fingerprints.length !== second.fingerprints.length) {
    const longer = first.fingerprints.length > second.fingerprints.length ? first : second
    return {
      same: false,
      difference: {
        kind: 'length',
        firstCount: first.fingerprints.length,
        secondCount: second.fingerprints.length,
        step: longer.fingerprints[shared]!.step,
      },
    }
  }
  if (JSON.stringify(first.ranking) !== JSON.stringify(second.ranking)) {
    return {
      same: false,
      difference: { kind: 'ranking', first: first.ranking, second: second.ranking },
    }
  }
  return { same: true }
}

export function describeDifference(
  difference: Difference,
  names: readonly [string, string],
): string {
  const [a, b] = names
  switch (difference.kind) {
    case 'checkpoint':
      return `first differing checkpoint: step ${difference.step} (${a} ${difference.first}, ${b} ${difference.second})`
    case 'length':
      return `checkpoint counts differ: ${a} ${difference.firstCount}, ${b} ${difference.secondCount} (first missing at step ${difference.step})`
    case 'ranking':
      return `rankings differ: ${a} ${JSON.stringify(difference.first)}, ${b} ${JSON.stringify(difference.second)}`
  }
}
