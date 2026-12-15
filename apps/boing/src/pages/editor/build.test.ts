import { describe, expect, it } from 'vitest'

import { type BoardMap } from '../../engine/index.ts'
import { coreDestruction } from '../../modes/index.ts'
import { partKindsFor } from '../../parts/index.ts'
import { stamp } from './build.ts'

const EMPTY_SPOT = { x: 60, y: 70 }

function pegs(count: number): BoardMap {
  return {
    parts: Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      kind: 'peg',
      x: 1 + (i % 100),
      y: 1 + Math.floor(i / 100),
      turn: 0,
      size: 0,
    })),
  }
}

describe('stamping', () => {
  const mode = coreDestruction()
  const peg = partKindsFor(mode).find((kind) => kind.name === 'peg')!

  it('refuses a part over the engine cap of 500', () => {
    expect(stamp(pegs(499), peg, EMPTY_SPOT, mode)?.parts).toHaveLength(500)
    expect(stamp(pegs(500), peg, EMPTY_SPOT, mode)).toBeNull()
  })

  it('refuses a part over a lower cap the mode asks for', () => {
    const lowered = coreDestruction({ caps: { parts: 3 } })

    expect(stamp(pegs(2), peg, EMPTY_SPOT, lowered)?.parts).toHaveLength(3)
    expect(stamp(pegs(3), peg, EMPTY_SPOT, lowered)).toBeNull()
  })
})
