import { describe, expect, it } from 'vitest'

import { carrySand } from './world.ts'

const grid = (rows: string[]): { cells: Uint8Array; columns: number; rows: number } => ({
  cells: Uint8Array.from(rows.join(''), (ch) => (ch === '.' ? 0 : Number(ch))),
  columns: rows[0]!.length,
  rows: rows.length,
})

describe('carrySand', () => {
  it('keeps a pile on the floor when the stage gets shorter', () => {
    const before = grid(['....', '.1..', '2131'])
    const solid = new Uint8Array(4 * 2)

    expect([...carrySand(before.cells, before.columns, 2, solid)]).toEqual([
      ...grid(['.1..', '2131']).cells,
    ])
  })

  it('keeps a pile on the floor when the stage gets taller', () => {
    const before = grid(['.1..', '2131'])
    const solid = new Uint8Array(4 * 3)

    expect([...carrySand(before.cells, before.columns, 3, solid)]).toEqual([
      ...grid(['....', '.1..', '2131']).cells,
    ])
  })

  it('drops grains that would sit inside the wordmark after the move', () => {
    const before = grid(['.1..', '2131'])
    const solid = Uint8Array.from([0, 1, 0, 0, 0, 0, 0, 0])

    expect([...carrySand(before.cells, before.columns, 2, solid)]).toEqual([
      ...grid(['....', '2131']).cells,
    ])
  })
})
