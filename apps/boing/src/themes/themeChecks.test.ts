import { describe, expect, test } from 'vitest'

import { coreDestruction } from '../modes/index.ts'
import { partKindsFor } from '../parts/index.ts'
import { CALIBRATION, TELL_APART_MARK } from './passMarks.ts'
import { type SidePair } from './sideColours.ts'
import { type Picture } from './tellApart.ts'
import {
  failuresOf,
  measurePair,
  type PairMeasure,
  type Painter,
  type ThemeMeasure,
} from './themeChecks.ts'

const CLEARS = TELL_APART_MARK + 10
const FALLS_SHORT = TELL_APART_MARK - 2
const OFFERED: SidePair[] = [CALIBRATION.mustPass, ['purple', 'red']]

function measured(pair: SidePair, sides: number, rest: Partial<PairMeasure> = {}): PairMeasure {
  const weakest = { score: sides, at: 'marble 8' }
  return {
    pair,
    sides: { normal: weakest, protan: weakest, deutan: weakest, tritan: weakest },
    marbleValues: { score: CLEARS, at: 'marble 4 and marble 8' },
    backdrop: { score: CLEARS, at: 'spinner' },
    fillContrast: [weakest, weakest],
    ...rest,
  }
}

function theme(...pairs: PairMeasure[]): ThemeMeasure[] {
  return [{ theme: 'toy box', pairs }]
}

describe('the theme check failures', () => {
  test('a theme where every offered pair clears the mark and red against pink does not, passes', () => {
    const measures = theme(
      measured(CALIBRATION.mustPass, CLEARS),
      measured(['purple', 'red'], CLEARS),
      measured(CALIBRATION.mustFail, FALLS_SHORT),
    )

    expect(failuresOf(measures, OFFERED, TELL_APART_MARK, CALIBRATION)).toEqual([])
  })

  test('an offered pair under the mark fails, naming the check and the weakest thing', () => {
    const measures = theme(
      measured(CALIBRATION.mustPass, CLEARS),
      measured(['purple', 'red'], CLEARS, {
        marbleValues: { score: 9.5, at: 'red marble 4 and marble 8' },
      }),
      measured(CALIBRATION.mustFail, FALLS_SHORT),
    )

    expect(failuresOf(measures, OFFERED, TELL_APART_MARK, CALIBRATION)).toEqual([
      `toy box, purple and red: the marble values tell apart by 9.5 at red marble 4 and marble 8, under the mark ${TELL_APART_MARK}`,
    ])
  })

  test('a part that does not stand out from the backdrop fails', () => {
    const measures = theme(
      measured(CALIBRATION.mustPass, CLEARS, {
        backdrop: { score: 9.5, at: 'teal collector' },
      }),
      measured(['purple', 'red'], CLEARS),
      measured(CALIBRATION.mustFail, FALLS_SHORT),
    )

    expect(failuresOf(measures, OFFERED, TELL_APART_MARK, CALIBRATION)).toEqual([
      `toy box, orange and teal: parts against the backdrop tell apart by 9.5 at teal collector, under the mark ${TELL_APART_MARK}`,
    ])
  })

  test('red against pink passing means the mark is too low to trust', () => {
    const measures = theme(
      measured(CALIBRATION.mustPass, CLEARS),
      measured(['purple', 'red'], CLEARS),
      measured(CALIBRATION.mustFail, TELL_APART_MARK + 2),
    )

    expect(failuresOf(measures, OFFERED, TELL_APART_MARK, CALIBRATION)).toEqual([
      `toy box: red and pink must fail the sides mark ${TELL_APART_MARK}`,
    ])
  })

  test('orange and teal must pass for colour-blind eyes too, and an unmeasured pair fails', () => {
    const blind = { score: 12, at: 'shot 1' }
    const firstOpen = measured(CALIBRATION.mustPass, CLEARS)
    const measures = theme(
      { ...firstOpen, sides: { ...firstOpen.sides, deutan: blind } },
      measured(CALIBRATION.mustFail, FALLS_SHORT),
    )

    expect(failuresOf(measures, OFFERED, TELL_APART_MARK, CALIBRATION)).toEqual([
      'toy box: purple and red was not measured',
      'toy box: orange and teal must pass for deutan vision, measured 12.0',
    ])
  })
})

describe('measuring a pair', () => {
  const SIDE_TONES = [
    [255, 128, 0],
    [0, 160, 160],
  ] as const
  const GREY = [128, 128, 128] as const
  const WHITE = [255, 255, 255] as const

  function filled([r, g, b]: readonly [number, number, number]): Picture {
    return {
      width: 2,
      height: 2,
      data: Uint8ClampedArray.from({ length: 16 }, (_, at) => [r, g, b, 255][at % 4]!),
    }
  }

  const coreLeftUncoloured: Painter = ({ parts, marbles, shots }) => {
    const [thing] = [...parts, ...marbles, ...shots]
    if (!thing) return filled(WHITE)
    if ('kind' in thing && thing.kind === 'core') return filled(GREY)
    return filled(SIDE_TONES[thing.side]!)
  }

  test('a side-coloured part drawn the same on both sides is the weakest in the sides check', () => {
    const measure = measurePair(
      CALIBRATION.mustPass,
      partKindsFor(coreDestruction()),
      coreLeftUncoloured,
    )

    expect(measure.sides.normal).toEqual({ score: 0, at: 'core' })
  })
})
