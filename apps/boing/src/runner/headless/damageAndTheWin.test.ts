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

function kindsOf(moments: readonly Moment[]): string[] {
  return moments.filter((m) => m.kind !== 'marbleReleased').map((m) => m.kind)
}

const oneShotRight: MapPart[] = [
  part(1, 'dropper', 20, 2),
  part(2, 'collector', 20, 40),
  part(3, 'cannon', 20, 60),
]

describe('a shot', () => {
  it('cracks the first enemy block it hits and pops once its value is spent', async () => {
    const map: BoardMap = { parts: [...oneShotRight, part(4, 'block', 70, 60)] }

    const { moments, snapshot } = await runHeadless({
      map,
      seed: SEED,
      steps: 300,
      rules: ONE_MARBLE_EACH,
    })

    expect(kindsOf(moments)).toEqual(['marbleCollected', 'cannonFired', 'blockCracked'])
    expect(moments.at(-1)).toMatchObject({
      kind: 'blockCracked',
      side: 1,
      at: { x: 70, y: 60 },
      part: 4,
      shot: 1,
      damage: 1,
      health: 3,
    })
    expect(snapshot.shots).toEqual([])
    expect(snapshot.parts.find((p) => p.id === 4)).toMatchObject({ damage: 1, health: 3 })
  })

  it("passes through its own side's blocks and cores", async () => {
    const map: BoardMap = {
      parts: [
        ...oneShotRight,
        part(4, 'block', 35, 60),
        part(5, 'core', 45, 60),
        part(6, 'block', 70, 60),
      ],
    }

    const { moments, snapshot } = await runHeadless({
      map,
      seed: SEED,
      steps: 300,
      rules: ONE_MARBLE_EACH,
    })

    expect(moments.at(-1)).toMatchObject({ kind: 'blockCracked', part: 6 })
    expect(snapshot.parts.map((p) => [p.id, p.damage])).toEqual([
      [1, undefined],
      [2, undefined],
      [3, undefined],
      [4, 0],
      [5, 0],
      [6, 1],
    ])
  })

  it('that breaks something carries on with the value it has left', async () => {
    const map: BoardMap = {
      parts: [
        ...fifteenMarblesIntoOnePool(),
        part(17, 'cannon', 20, 60),
        part(18, 'block', 70, 60),
        part(19, 'block', 80, 60),
        part(20, 'core', 100, 60),
      ],
    }

    const { moments } = await runHeadless({ map, seed: SEED, steps: 300, rules: ONE_MARBLE_EACH })

    const firstShot = moments.filter((m) => 'shot' in m && m.shot === 1)
    expect(firstShot.map((m) => [m.kind, 'part' in m && m.part, 'damage' in m && m.damage])).toEqual(
      [
        ['cannonFired', false, false],
        ['blockBroke', 18, 3],
        ['blockBroke', 19, 3],
        ['coreCracked', 20, 2],
      ],
    )
  })
})

function fifteenMarblesIntoOnePool(): MapPart[] {
  const droppers = Array.from({ length: 15 }, (_, i) => part(i + 1, 'dropper', 10 + 2 * i, 2))
  return [...droppers, part(16, 'collector', 24, 40, { size: 40 })]
}
