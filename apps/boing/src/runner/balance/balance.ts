import { ARENA, type BoardMap, STEPS_PER_SECOND, TURNS_PER_CIRCLE } from '../../engine/index.ts'
import { type HeadlessRules, runHeadless } from '../headless/index.ts'

export const STALL_STEPS = 10 * 60 * STEPS_PER_SECOND

export type Outcome = 'A' | 'B' | 'tie' | 'stall'

export interface MatchResult {
  readonly outcome: Outcome
  readonly steps: number
}

export interface PlayOptions {
  readonly stallSteps?: number
  readonly rules?: Partial<HeadlessRules>
}

export interface Summary {
  readonly matches: number
  readonly A: number
  readonly B: number
  readonly tie: number
  readonly stall: number
  readonly seconds: {
    readonly shortest: number
    readonly middle: number
    readonly longest: number
  } | null
}

function outcomeOf(ranking: readonly (readonly number[])[], over: boolean): Outcome {
  if (!over) return 'stall'
  const [first] = ranking
  if (first!.length > 1) return 'tie'
  return first![0] === 0 ? 'A' : 'B'
}

export async function playSeeds(
  map: BoardMap,
  seeds: readonly number[],
  options: PlayOptions = {},
): Promise<MatchResult[]> {
  const stallSteps = options.stallSteps ?? STALL_STEPS
  const results: MatchResult[] = []
  for (const seed of seeds) {
    const { ranking, over, fingerprints } = await runHeadless({
      map,
      seed,
      steps: stallSteps,
      rules: options.rules,
    })
    results.push({
      outcome: outcomeOf(ranking, over),
      steps: fingerprints.at(-1)?.step ?? stallSteps,
    })
  }
  return results
}

export function summarise(results: readonly MatchResult[]): Summary {
  const count = (outcome: Outcome) => results.filter((r) => r.outcome === outcome).length
  const lengths = results
    .filter((r) => r.outcome !== 'stall')
    .map((r) => r.steps / STEPS_PER_SECOND)
    .sort((a, b) => a - b)
  const upper = Math.floor(lengths.length / 2)
  const middle =
    lengths.length % 2 === 0 ? (lengths[upper - 1]! + lengths[upper]!) / 2 : lengths[upper]!
  return {
    matches: results.length,
    A: count('A'),
    B: count('B'),
    tie: count('tie'),
    stall: count('stall'),
    seconds: lengths.length ? { shortest: lengths[0]!, middle, longest: lengths.at(-1)! } : null,
  }
}

export function swapBuilds(map: BoardMap): BoardMap {
  return {
    ...map,
    parts: map.parts.map((part) => ({
      ...part,
      x: ARENA.width - part.x,
      turn: (TURNS_PER_CIRCLE * 1.5 - part.turn) % TURNS_PER_CIRCLE,
    })),
  }
}

const MOST_ONE_SIDE_MAY_WIN = 0.6
const MOST_THAT_MAY_STALL = 0.05

export function marksBroken(summary: Summary): string[] {
  const share = (n: number) => n / summary.matches
  const percent = (n: number) => `${(share(n) * 100).toFixed(1)}%`
  const broken: string[] = []
  if (share(summary.A) > MOST_ONE_SIDE_MAY_WIN) broken.push(`side A won ${percent(summary.A)}`)
  if (share(summary.B) > MOST_ONE_SIDE_MAY_WIN) broken.push(`side B won ${percent(summary.B)}`)
  if (share(summary.stall) > MOST_THAT_MAY_STALL) broken.push(`${percent(summary.stall)} stall`)
  return broken
}

export function seedCountOf(text: string): number | null {
  return /^[1-9]\d*$/.test(text) ? Number(text) : null
}

export function seedsFrom(first: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => first + i)
}

function lengths(summary: Summary): string {
  const { seconds } = summary
  if (!seconds) return 'no match ended'
  const show = (n: number) => `${n.toFixed(1)}s`
  return `shortest ${show(seconds.shortest)}, middle ${show(seconds.middle)}, longest ${show(seconds.longest)}`
}

export function formatReport(name: string, asBuilt: Summary, swapped: Summary): string {
  const row = (label: string, s: Summary) =>
    [label.padEnd(8), ...[s.A, s.B, s.tie, s.stall].map((n) => String(n).padStart(7))].join(' ')
  return [
    `${name} - ${asBuilt.matches} seeds`,
    [''.padEnd(8), ...['side A', 'side B', 'tie', 'stall'].map((h) => h.padStart(7))].join(' '),
    row('as built', asBuilt),
    row('swapped', swapped),
    `as built: ${lengths(asBuilt)}`,
    `swapped:  ${lengths(swapped)}`,
  ].join('\n')
}
