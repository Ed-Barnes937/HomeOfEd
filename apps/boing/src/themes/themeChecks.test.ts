import { describe, expect, test } from 'vitest'

import { type SidePair } from './sideColours.ts'
import { failuresOf, type PairMeasure, type ThemeMeasure } from './themeChecks.ts'

const MARK = 18
const CALIBRATION = { mustFail: ['red', 'pink'], mustPass: ['orange', 'teal'] } as const
const OFFERED: SidePair[] = [
  ['orange', 'teal'],
  ['purple', 'red'],
]

function measured(pair: SidePair, sides: number, rest: Partial<PairMeasure> = {}): PairMeasure {
  const weakest = { score: sides, at: 'marble 8' }
  return {
    pair,
    sides: { normal: weakest, protan: weakest, deutan: weakest, tritan: weakest },
    marbleValues: { score: 40, at: 'marble 4 and marble 8' },
    backdrop: { score: 70, at: 'spinner' },
    fillContrast: [weakest, weakest],
    ...rest,
  }
}

function theme(...pairs: PairMeasure[]): ThemeMeasure[] {
  return [{ theme: 'toy box', pairs }]
}

describe('the theme check failures', () => {
  test('a theme where every offered pair clears the mark and red against pink does not passes', () => {
    const measures = theme(
      measured(['orange', 'teal'], 39),
      measured(['purple', 'red'], 28),
      measured(['red', 'pink'], 16),
    )

    expect(failuresOf(measures, OFFERED, MARK, CALIBRATION)).toEqual([])
  })

  test('an offered pair under the mark fails, naming the check and the weakest thing', () => {
    const measures = theme(
      measured(['orange', 'teal'], 39),
      measured(['purple', 'red'], 28, {
        marbleValues: { score: 9.5, at: 'red marble 4 and marble 8' },
      }),
      measured(['red', 'pink'], 16),
    )

    expect(failuresOf(measures, OFFERED, MARK, CALIBRATION)).toEqual([
      'toy box, purple and red: the marble values tell apart by 9.5 at red marble 4 and marble 8, under the mark 18',
    ])
  })

  test('red against pink passing means the mark is too low to trust', () => {
    const measures = theme(
      measured(['orange', 'teal'], 39),
      measured(['purple', 'red'], 28),
      measured(['red', 'pink'], 20),
    )

    expect(failuresOf(measures, OFFERED, MARK, CALIBRATION)).toEqual([
      'toy box: red and pink must fail the sides mark 18',
    ])
  })

  test('orange and teal must pass for colour-blind eyes too, and an unmeasured pair fails', () => {
    const blind = { score: 12, at: 'shot 1' }
    const firstOpen = measured(['orange', 'teal'], 39)
    const measures = theme(
      { ...firstOpen, sides: { ...firstOpen.sides, deutan: blind } },
      measured(['red', 'pink'], 16),
    )

    expect(failuresOf(measures, OFFERED, MARK, CALIBRATION)).toEqual([
      'toy box: purple and red was not measured',
      'toy box: orange and teal must pass for deutan vision, measured 12.0',
    ])
  })
})
