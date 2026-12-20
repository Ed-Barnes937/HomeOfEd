import { describe, expect, it } from 'vitest'

import { seededRandom } from '../../seededRandom.ts'
import type { WordmarkSegment } from '../../wordmark.ts'
import { type Perch, type PerchField, placePerches } from './perches.ts'

const CELL = 4

type Box = [left: number, top: number, right: number, bottom: number]

const segment = (text: string, x: number, width: number, baseline: number): WordmarkSegment => ({
  text,
  style: 'bold',
  x,
  baseline,
  width,
})

const fieldOf = (
  width: number,
  height: number,
  segments: WordmarkSegment[],
  letters: Box[],
  counters: Box[] = [],
): PerchField => {
  const columns = width / CELL
  const rows = height / CELL
  const solid = new Uint8Array(columns * rows)
  const paint = ([left, top, right, bottom]: Box, value: number): void => {
    for (let y = top; y < bottom; y += CELL)
      for (let x = left; x < right; x += CELL)
        solid[Math.floor(y / CELL) * columns + Math.floor(x / CELL)] = value
  }
  for (const letter of letters) paint(letter, 1)
  for (const counter of counters) paint(counter, 0)
  return {
    wordmark: { phone: false, fontSize: 200, segments, lastBaseline: segments.at(-1)!.baseline },
    cell: CELL,
    columns,
    rows,
    solid,
  }
}

const H: Box = [200, 300, 300, 452]
const O: Box = [312, 340, 452, 452]
const O_COUNTER: Box = [340, 368, 424, 428]
const M: Box = [464, 340, 660, 452]
const E: Box = [672, 340, 780, 452]
const D: Box = [900, 300, 1020, 452]

const desktop = fieldOf(
  1440,
  600,
  [segment('home', 200, 580, 452), segment('ed', 900, 120, 452)],
  [H, O, M, E, D],
  [O_COUNTER],
)

const phone = fieldOf(
  392,
  600,
  [segment('home', 40, 312, 260), segment('of', 80, 80, 360), segment('ed', 200, 120, 360)],
  [
    [40, 180, 120, 260],
    [132, 210, 352, 260],
    [80, 290, 160, 360],
    [200, 300, 320, 360],
  ],
)

const isSolid = (field: PerchField, x: number, y: number): boolean =>
  field.solid[Math.floor(y / CELL) * field.columns + Math.floor(x / CELL)] === 1

const within = (perch: Perch, [left, top, right, bottom]: Box): boolean =>
  perch.x >= left && perch.x < right && perch.y >= top && perch.y < bottom

const phaseOf = (seed: string): number => seededRandom(seed)(0, 1)

describe('placePerches', () => {
  it('puts every perch on the top edge of a letter, never on the floor of a letter hole', () => {
    const perches = placePerches(desktop, 38, 12, phaseOf('perches'))

    expect(perches).toHaveLength(38)
    for (const perch of perches) {
      expect(isSolid(desktop, perch.x, perch.y)).toBe(true)
      expect(isSolid(desktop, perch.x, perch.y - CELL)).toBe(false)
      expect(within(perch, O_COUNTER)).toBe(false)
    }
    expect(perches.filter((perch) => perch.y === O_COUNTER[3])).toEqual([])
  })

  it('keeps every two perches at least a bird apart', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e']) {
      const perches = placePerches(desktop, 38, 12, phaseOf(seed))
      for (const [i, a] of perches.entries())
        for (const b of perches.slice(i + 1))
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(12)
    }
  })

  it('spreads the birds along every letter', () => {
    const perches = placePerches(desktop, 38, 12, phaseOf('perches'))

    for (const letter of [H, O, M, E, D])
      expect(
        perches.filter((perch) => perch.x >= letter[0] && perch.x < letter[2]).length,
      ).toBeGreaterThan(1)
  })

  it('places the same perches for the same phase, and others for another phase', () => {
    const once = placePerches(desktop, 38, 12, phaseOf('one'))

    expect(placePerches(desktop, 38, 12, phaseOf('one'))).toEqual(once)
    expect(placePerches(desktop, 38, 12, phaseOf('two'))).not.toEqual(once)
  })

  it('perches on the tops of both lines of a two-line wordmark', () => {
    const perches = placePerches(phone, 22, 10, phaseOf('phone'))

    expect(perches).toHaveLength(22)
    expect(perches.filter((perch) => perch.y < 260).length).toBeGreaterThan(4)
    expect(perches.filter((perch) => perch.y >= 260).length).toBeGreaterThan(4)
    for (const perch of perches) {
      expect(isSolid(phone, perch.x, perch.y)).toBe(true)
      expect(isSolid(phone, perch.x, perch.y - CELL)).toBe(false)
    }
  })

  it('gives fewer perches than birds when the letters have no room for them all', () => {
    const narrow = fieldOf(400, 400, [segment('i', 100, 40, 300)], [[100, 200, 140, 300]])

    const perches = placePerches(narrow, 22, 12, phaseOf('narrow'))

    expect(perches.length).toBeGreaterThan(0)
    expect(perches.length).toBeLessThanOrEqual(4)
  })

  it('keeps off the steep sides of a round letter and the very ends of a flat one', () => {
    const steps: Box[] = Array.from({ length: 10 }, (_, k) => [
      100 + k * CELL,
      300 - k * 3 * CELL,
      104 + k * CELL,
      400,
    ])
    const flat: Box = [140, 180, 240, 400]
    const round = fieldOf(400, 480, [segment('o', 100, 140, 400)], [...steps, flat])

    const perches = placePerches(round, 10, 8, phaseOf('round'))

    expect(perches.length).toBeGreaterThan(4)
    for (const perch of perches) {
      expect(perch.y).toBe(180)
      expect(perch.x).toBeGreaterThan(144)
      expect(perch.x).toBeLessThan(236)
    }
  })

  it('packs perches a bird apart along the letters when they have room for fewer than the birds', () => {
    const bar = fieldOf(400, 400, [segment('l', 100, 100, 300)], [[100, 200, 200, 300]])

    for (const seed of ['a', 'b', 'c']) {
      const perches = placePerches(bar, 22, 12, phaseOf(seed))
      expect(perches).toHaveLength(8)
      for (const [i, a] of perches.entries())
        for (const b of perches.slice(i + 1))
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(12)
    }
  })

  it('perches on round letter tops only once the flat tops run out', () => {
    const steps: Box[] = Array.from({ length: 10 }, (_, k) => [
      100 + k * CELL,
      300 - k * 3 * CELL,
      104 + k * CELL,
      400,
    ])
    const roundOnly = fieldOf(400, 480, [segment('o', 100, 40, 400)], steps)
    const flat: Box = [140, 180, 240, 400]
    const round = fieldOf(400, 480, [segment('o', 100, 140, 400)], [...steps, flat])
    const flatOnly = fieldOf(400, 480, [segment('o', 140, 100, 400)], [flat])

    const onRound = placePerches(roundOnly, 10, 8, phaseOf('round'))
    const crowded = placePerches(round, 40, 8, phaseOf('round'))

    expect(onRound).toHaveLength(10)
    for (const perch of [...onRound, ...crowded]) {
      expect(isSolid(round, perch.x, perch.y)).toBe(true)
      expect(isSolid(round, perch.x, perch.y - CELL)).toBe(false)
    }
    expect(crowded.filter((perch) => perch.y === 180)).toHaveLength(
      placePerches(flatOnly, 40, 8, phaseOf('round')).length,
    )
    expect(crowded.filter((perch) => perch.x < 140).length).toBeGreaterThan(4)
    for (const [i, a] of crowded.entries())
      for (const b of crowded.slice(i + 1))
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(8)
  })

  it('has no perches without a wordmark', () => {
    const blank = { ...desktop, wordmark: { ...desktop.wordmark, segments: [] } }

    expect(placePerches(blank, 38, 12, phaseOf('blank'))).toEqual([])
  })
})
