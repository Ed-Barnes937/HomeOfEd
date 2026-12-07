import { describe, expect, it } from 'vitest'

import { hitTest } from './hitTest.ts'
import type { Disc } from './hitTest.ts'

const small: Disc = { planet: 0, x: 100, y: 100, radius: 40 }
const large: Disc = { planet: 1, x: 500, y: 100, radius: 100 }

describe('hit testing', () => {
  it.each([
    { where: 'the centre of a disc', x: 100, y: 100, hit: 0 },
    { where: 'just inside 16px beyond a small disc', x: 155, y: 100, hit: 0 },
    { where: 'just outside 16px beyond a small disc', x: 157, y: 100, hit: null },
    { where: 'just inside 1.25x a large disc', x: 624, y: 100, hit: 1 },
    { where: 'just outside 1.25x a large disc', x: 626, y: 100, hit: null },
  ])('a tap at $where hits planet $hit', ({ x, y, hit }) => {
    const tap = hitTest([small, large], { x, y }, null, 2)

    expect(tap).toEqual(hit === null ? { kind: 'space' } : { kind: 'planet', planet: hit })
  })

  it('picks the nearest planet when reaches overlap', () => {
    const left: Disc = { planet: 0, x: 100, y: 100, radius: 40 }
    const right: Disc = { planet: 1, x: 160, y: 100, radius: 40 }

    expect(hitTest([left, right], { x: 125, y: 100 }, null, 2)).toMatchObject({ planet: 0 })
    expect(hitTest([left, right], { x: 135, y: 100 }, null, 2)).toMatchObject({ planet: 1 })
  })

  it('hits the selected planet at 1.35x its radius', () => {
    expect(hitTest([small], { x: 169, y: 100 }, null, 2)).toEqual({ kind: 'space' })
    expect(hitTest([small], { x: 169, y: 100 }, 0, 2)).toMatchObject({ planet: 0 })
  })

  it.each([
    { cut: 4 as const, dx: 10, dy: -20, slice: 0 },
    { cut: 4 as const, dx: 20, dy: 10, slice: 1 },
    { cut: 4 as const, dx: -10, dy: 20, slice: 2 },
    { cut: 4 as const, dx: -20, dy: -10, slice: 3 },
    { cut: 2 as const, dx: 20, dy: 5, slice: 0 },
    { cut: 2 as const, dx: -20, dy: -5, slice: 1 },
    { cut: 8 as const, dx: 5, dy: -20, slice: 0 },
    { cut: 8 as const, dx: -5, dy: -20, slice: 7 },
  ])(
    'counts the selected planet slices clockwise from the top: ($dx, $dy) in cut $cut is slice $slice',
    ({ cut, dx, dy, slice }) => {
      const tap = hitTest([small], { x: small.x + dx, y: small.y + dy }, 0, cut)

      expect(tap).toEqual({ kind: 'planet', planet: 0, slice })
    },
  )
})
