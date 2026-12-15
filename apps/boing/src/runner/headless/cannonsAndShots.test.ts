import { describe, expect, it } from 'vitest'

import { type BoardMap, type MapPart, type Moment } from '../../engine/index.ts'
import { runHeadless } from './index.ts'

const SEED = 20261215
const ONE_MARBLE_EACH = { dropperEverySteps: 10_000 }

function part(
  id: number,
  kind: string,
  x: number,
  y: number,
  extra: Partial<MapPart> = {},
): MapPart {
  return { id, kind, x, y, turn: 0, size: 0, ...extra }
}

type Fired = Extract<Moment, { kind: 'cannonFired' }>

function firings(moments: readonly Moment[]): Fired[] {
  return moments.filter((m): m is Fired => m.kind === 'cannonFired')
}

function fifteenMarblesIntoOnePool(): MapPart[] {
  const droppers = Array.from({ length: 15 }, (_, i) => part(i + 1, 'dropper', 10 + 2 * i, 2))
  return [...droppers, part(16, 'collector', 24, 40, { size: 40 })]
}

describe('cannons', () => {
  it("take turns drawing their side's pool on the beat, in shots worth 8, 4, 2 and 1", async () => {
    const map: BoardMap = {
      parts: [
        ...fifteenMarblesIntoOnePool(),
        part(17, 'cannon', 10, 60),
        part(18, 'cannon', 10, 66),
        part(19, 'cannon', 110, 60, { turn: 12 }),
      ],
    }

    const { moments, snapshot } = await runHeadless({
      map,
      seed: SEED,
      steps: 200,
      rules: ONE_MARBLE_EACH,
    })

    const fired = firings(moments)
    expect(fired.map((m) => [m.value, m.cannon, m.side])).toEqual([
      [8, 17, 0],
      [4, 18, 0],
      [2, 17, 0],
      [1, 18, 0],
    ])
    expect(fired.map((m) => m.step - fired[0]!.step)).toEqual([0, 15, 30, 45])
    expect(fired[0]!.at).toEqual({ x: 10, y: 60 })
    expect(snapshot.pools).toEqual([0, 0])
  })
})
