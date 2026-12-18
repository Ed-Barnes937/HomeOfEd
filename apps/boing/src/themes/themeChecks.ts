import { type PartKind, type Snapshot } from '../engine/index.ts'
import { EMPTY_BOARD, everythingDrawn } from './everythingDrawn.ts'
import { type SidePair } from './sideColours.ts'
import { fillContrast, type Picture, tellApart, type Vision, VISIONS } from './tellApart.ts'

export type Painter = (snapshot: Snapshot) => Picture

export interface Weakest {
  readonly score: number
  readonly at: string
}

export interface PairMeasure {
  readonly pair: SidePair
  readonly sides: Readonly<Record<Vision, Weakest>>
  readonly marbleValues: Weakest
  readonly backdrop: Weakest
  readonly fillContrast: readonly [Weakest, Weakest]
}

interface Shown {
  readonly name: string
  readonly isPart: boolean
  readonly snapshot: Snapshot
}

const SIDES = [0, 1] as const

const SIDE_COLOURED_PARTS: readonly string[] = [
  'dropper',
  'collector',
  'doubler',
  'cannon',
  'block',
  'core',
]

function onSide(snapshot: Snapshot, side: number): Snapshot {
  return {
    ...snapshot,
    parts: snapshot.parts.map((part) => ({ ...part, side })),
    marbles: snapshot.marbles.map((marble) => ({ ...marble, side })),
    shots: snapshot.shots.map((shot) => ({ ...shot, side })),
  }
}

function weakestOf(scores: readonly Weakest[]): Weakest {
  return scores.reduce((weakest, score) => (score.score < weakest.score ? score : weakest), {
    score: Infinity,
    at: 'nothing measured',
  })
}

function shownThings(kinds: readonly PartKind[]): Shown[] {
  return everythingDrawn(kinds).flatMap(({ thing, states }) => {
    const isPart = thing !== 'marble' && thing !== 'shot'
    return states
      .filter(({ state }) => !isPart || state === 'placed')
      .map(({ state, snapshot }) => ({
        name: isPart ? thing : `${thing} ${state}`,
        isPart,
        snapshot,
      }))
  })
}

export function measurePair(
  pair: SidePair,
  kinds: readonly PartKind[],
  paint: Painter,
): PairMeasure {
  const empty = paint(EMPTY_BOARD)
  const shown = shownThings(kinds).map((thing) => ({
    ...thing,
    on: SIDES.map((side) => paint(onSide(thing.snapshot, side))),
  }))
  const sideColoured = shown.filter(
    ({ isPart, name }) => !isPart || SIDE_COLOURED_PARTS.includes(name),
  )
  const marbles = shown.filter(({ name }) => name.startsWith('marble'))
  const parts = shown.filter(({ isPart }) => isPart)

  const sides = Object.fromEntries(
    VISIONS.map((vision) => [
      vision,
      weakestOf(
        sideColoured.map(({ name, on }) => ({
          score: tellApart(on[0]!, on[1]!, vision),
          at: name,
        })),
      ),
    ]),
  ) as Record<Vision, Weakest>

  const marbleValues = weakestOf(
    SIDES.flatMap((side) =>
      marbles.flatMap((one, at) =>
        marbles.slice(at + 1).map((other) => ({
          score: tellApart(one.on[side]!, other.on[side]!),
          at: `${pair[side]} ${one.name} and ${other.name}`,
        })),
      ),
    ),
  )

  const backdrop = weakestOf(
    SIDES.flatMap((side) =>
      parts.map(({ name, on }) => ({
        score: tellApart(on[side]!, empty),
        at: `${pair[side]} ${name}`,
      })),
    ),
  )

  const fills = SIDES.map((side) =>
    weakestOf(
      sideColoured
        .filter(({ isPart }) => isPart)
        .map(({ name, on }) => ({
          score: fillContrast(on[side]!, on[1 - side]!, empty),
          at: name,
        })),
    ),
  )

  return { pair, sides, marbleValues, backdrop, fillContrast: [fills[0]!, fills[1]!] }
}

export interface ThemeMeasure {
  readonly theme: string
  readonly pairs: readonly PairMeasure[]
}

const CHECKS = ['sides', 'marbleValues', 'backdrop'] as const

const CHECK_NAMES: Readonly<Record<(typeof CHECKS)[number], string>> = {
  sides: 'the two sides',
  marbleValues: 'the marble values',
  backdrop: 'parts against the backdrop',
}

function samePair(one: SidePair, other: SidePair): boolean {
  return one[0] === other[0] && one[1] === other[1]
}

function named(pair: SidePair): string {
  return pair.join(' and ')
}

function scoreOf(weakest: Weakest): string {
  return weakest.score.toFixed(1)
}

function scoreIn(check: (typeof CHECKS)[number], measure: PairMeasure): Weakest {
  return check === 'sides' ? measure.sides.normal : measure[check]
}

export function failuresOf(
  measures: readonly ThemeMeasure[],
  offered: readonly SidePair[],
  mark: number,
  calibration: { readonly mustFail: SidePair; readonly mustPass: SidePair },
): string[] {
  return measures.flatMap(({ theme, pairs }) => {
    const find = (pair: SidePair) => pairs.find((measure) => samePair(measure.pair, pair))
    const failures: string[] = []
    const knownBad = find(calibration.mustFail)
    if (!knownBad || knownBad.sides.normal.score >= mark) {
      failures.push(`${theme}: ${named(calibration.mustFail)} must fail the sides mark ${mark}`)
    }
    for (const pair of offered) {
      const measure = find(pair)
      if (!measure) {
        failures.push(`${theme}: ${named(pair)} was not measured`)
        continue
      }
      for (const check of CHECKS) {
        const weakest = scoreIn(check, measure)
        if (weakest.score < mark) {
          failures.push(
            `${theme}, ${named(pair)}: ${CHECK_NAMES[check]} tell apart by ${scoreOf(weakest)} at ${weakest.at}, under the mark ${mark}`,
          )
        }
      }
    }
    const firstOpen = find(calibration.mustPass)
    for (const vision of VISIONS) {
      const weakest = firstOpen?.sides[vision]
      if (!weakest || weakest.score < mark) {
        failures.push(
          `${theme}: ${named(calibration.mustPass)} must pass for ${vision} vision, measured ${weakest ? scoreOf(weakest) : 'nothing'}`,
        )
      }
    }
    return failures
  })
}

const KNOWN_RISKS: readonly SidePair[] = [
  ['orange', 'green'],
  ['green', 'red'],
]

export function reportOf(
  measures: readonly ThemeMeasure[],
  offered: readonly SidePair[],
  mark: number,
  calibration: { readonly mustFail: SidePair; readonly mustPass: SidePair },
): string {
  const lines = [
    '# boing theme checks',
    '',
    'Written by `src/themeChecks.iwft.tsx` on every run; do not edit by hand. The method and the',
    'calibration are in ADR 0140; the mark is in `src/themes/passMarks.ts`.',
    '',
    `Pass mark: ${mark} (CIEDE2000, strongest difference over a 2 x 2 CSS px patch, at the Air's`,
    'size). The weakest thing decides each figure. Colour-blind figures are the two sides only,',
    'simulated with Machado et al. (2009) at full severity, and do not block, except',
    `${named(calibration.mustPass)} in every theme.`,
  ]
  for (const { theme, pairs } of measures) {
    const find = (pair: SidePair) => pairs.find((measure) => samePair(measure.pair, pair))
    const knownBad = find(calibration.mustFail)
    const firstOpen = find(calibration.mustPass)
    lines.push(
      '',
      `## ${theme}`,
      '',
      `Calibration: ${named(calibration.mustFail)} ${knownBad ? scoreOf(knownBad.sides.normal) : '-'} (must fail), ${named(calibration.mustPass)} ${firstOpen ? scoreOf(firstOpen.sides.normal) : '-'} (must pass).`,
      '',
      '| pair | sides | marble values | parts on backdrop | protan | deutan | tritan | lowest fill contrast |',
      '| --- | --- | --- | --- | --- | --- | --- | --- |',
    )
    for (const pair of offered) {
      const measure = find(pair)
      if (!measure) continue
      const cells = [
        named(pair),
        `${scoreOf(measure.sides.normal)} (${measure.sides.normal.at})`,
        `${scoreOf(measure.marbleValues)} (${measure.marbleValues.at})`,
        `${scoreOf(measure.backdrop)} (${measure.backdrop.at})`,
        ...(['protan', 'deutan', 'tritan'] as const).map((vision) => {
          const score = scoreOf(measure.sides[vision])
          return measure.sides[vision].score < mark ? `**${score}**` : score
        }),
        measure.fillContrast
          .map((fill, side) => `${pair[side]} ${fill.score.toFixed(2)}:1 (${fill.at})`)
          .join(', '),
      ]
      lines.push(`| ${cells.join(' | ')} |`)
    }
    lines.push('', 'Colour-blind risks (two sides under the mark):', '')
    for (const vision of ['protan', 'deutan', 'tritan'] as const) {
      const under = offered.filter((pair) => (find(pair)?.sides[vision].score ?? 0) < mark)
      lines.push(`- ${vision}: ${under.length === 0 ? 'none' : under.map(named).join(', ')}`)
    }
    lines.push(
      `- known risks: ${KNOWN_RISKS.map((pair) => {
        const sides = find(pair)?.sides
        return `${named(pair)} (protan ${sides ? scoreOf(sides.protan) : '-'}, deutan ${sides ? scoreOf(sides.deutan) : '-'})`
      }).join('; ')}`,
    )
  }
  return `${lines.join('\n')}\n`
}
