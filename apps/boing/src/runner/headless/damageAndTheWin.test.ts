import { describe, expect, it } from 'vitest'

import { type BoardMap, createEngine, type MapPart, type Moment } from '../../engine/index.ts'
import { coreDestruction } from '../../modes/index.ts'
import { coreDestructionParts, sharedPartsBox } from '../../parts/index.ts'
import { runHeadless } from './index.ts'

const SEED = 20261215
const ONE_MARBLE_EACH_STILL_BARRELS = { dropperEverySteps: 10_000, cannonSwingDegrees: 0 }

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
      rules: ONE_MARBLE_EACH_STILL_BARRELS,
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
      rules: ONE_MARBLE_EACH_STILL_BARRELS,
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

    const { moments } = await runHeadless({
      map,
      seed: SEED,
      steps: 300,
      rules: ONE_MARBLE_EACH_STILL_BARRELS,
    })

    const firstShot = moments.filter((m) => 'shot' in m && m.shot === 1)
    expect(
      firstShot.map((m) => [m.kind, 'part' in m && m.part, 'damage' in m && m.damage]),
    ).toEqual([
      ['cannonFired', false, false],
      ['blockBroke', 18, 3],
      ['blockBroke', 19, 3],
      ['coreCracked', 20, 2],
    ])
  })
})

describe('opposing shots that meet', () => {
  function faceOff(leftDroppers: number): MapPart[] {
    const left = Array.from({ length: leftDroppers }, (_, i) =>
      part(1 + i, 'dropper', 19 + 2 * i, 2),
    )
    return [
      ...left,
      part(10, 'collector', 20, 40),
      part(11, 'cannon', 20, 60),
      part(12, 'block', 10, 60),
      part(20, 'dropper', 100, 2),
      part(21, 'collector', 100, 40),
      part(22, 'cannon', 100, 60, { turn: 12 }),
      part(23, 'block', 110, 60),
    ]
  }

  it('pop the smaller and shrink the bigger by that much', async () => {
    const { moments, snapshot } = await runHeadless({
      map: { parts: faceOff(2) },
      seed: SEED,
      steps: 300,
      rules: ONE_MARBLE_EACH_STILL_BARRELS,
    })

    const fired = moments.filter((m) => m.kind === 'cannonFired')
    expect(fired.map((m) => [m.side, m.value])).toEqual([
      [0, 2],
      [1, 1],
    ])
    expect(kindsOf(moments).slice(-2)).toEqual(['shotsMet', 'blockCracked'])
    expect(moments.find((m) => m.kind === 'shotsMet')).toMatchObject({
      side: 0,
      at: { x: 60, y: 60 },
      shot: 1,
      value: 2,
      other: 2,
      otherValue: 1,
    })
    expect(moments.at(-1)).toMatchObject({ part: 23, shot: 1, damage: 1 })
    expect(snapshot.parts.find((p) => p.id === 12)!.damage).toBe(0)
  })

  it('both pop when they are equal', async () => {
    const { moments, snapshot } = await runHeadless({
      map: { parts: faceOff(1) },
      seed: SEED,
      steps: 300,
      rules: ONE_MARBLE_EACH_STILL_BARRELS,
    })

    expect(kindsOf(moments).slice(-1)).toEqual(['shotsMet'])
    expect(moments.at(-1)).toMatchObject({ value: 1, otherValue: 1 })
    expect(snapshot.shots).toEqual([])
    expect(snapshot.parts.filter((p) => p.damage)).toEqual([])
  })

  it('still meet when they fly fast enough to cross within one step', async () => {
    const { moments } = await runHeadless({
      map: { parts: faceOff(1) },
      seed: SEED,
      steps: 300,
      rules: { ...ONE_MARBLE_EACH_STILL_BARRELS, shotSpeed: 30 },
    })

    expect(kindsOf(moments).slice(-1)).toEqual(['shotsMet'])
    expect(moments.at(-1)!.at).toEqual({ x: 60, y: 60 })
  })
})

describe('the match', () => {
  const ONE_HIT_CORES = { ...ONE_MARBLE_EACH_STILL_BARRELS, coreHealth: 1 }

  it('ends with a win when a side loses its last core, and ranks the winner first', async () => {
    const map: BoardMap = { parts: [...oneShotRight, part(4, 'core', 70, 60)] }

    const { moments, snapshot, fingerprints, ranking, over } = await runHeadless({
      map,
      seed: SEED,
      steps: 300,
      rules: ONE_HIT_CORES,
    })

    expect(kindsOf(moments).slice(-2)).toEqual(['coreBroke', 'matchWon'])
    const broke = moments.at(-2)!
    expect(broke).toMatchObject({ side: 1, part: 4, damage: 1, health: 1 })
    expect(moments.at(-1)).toEqual({
      step: broke.step,
      kind: 'matchWon',
      side: 0,
      at: { x: 70, y: 60 },
    })
    expect(over).toBe(true)
    expect(ranking).toEqual([[0], [1]])
    expect(snapshot.step).toBe(broke.step)
    expect(fingerprints.at(-1)!.step).toBe(broke.step)
  })

  it('goes on while the side that was hit still has a core', async () => {
    const map: BoardMap = {
      parts: [...oneShotRight, part(4, 'core', 70, 60), part(5, 'core', 100, 20)],
    }

    const { moments, snapshot, ranking, over } = await runHeadless({
      map,
      seed: SEED,
      steps: 300,
      rules: ONE_HIT_CORES,
    })

    expect(kindsOf(moments).slice(-1)).toEqual(['coreBroke'])
    expect(over).toBe(false)
    expect(ranking).toEqual([[0, 1]])
    expect(snapshot.step).toBe(300)
  })

  it('is a tie when both last cores break on one step', async () => {
    const map: BoardMap = {
      parts: [
        ...oneShotRight,
        part(4, 'core', 30, 50),
        part(5, 'dropper', 100, 2),
        part(6, 'collector', 100, 40),
        part(7, 'cannon', 100, 50, { turn: 12 }),
        part(8, 'core', 90, 60),
      ],
    }

    const { moments, snapshot, ranking, over } = await runHeadless({
      map,
      seed: SEED,
      steps: 300,
      rules: ONE_HIT_CORES,
    })

    const broke = moments.filter((m) => m.kind === 'coreBroke')
    expect(broke.map((m) => m.side)).toEqual([1, 0])
    expect(broke[0]!.step).toBe(broke[1]!.step)
    expect(kindsOf(moments)).not.toContain('matchWon')
    expect(over).toBe(true)
    expect(ranking).toEqual([[0, 1]])
    expect(snapshot.step).toBe(broke[0]!.step)
  })
  it("stays won when the loser's shot still in flight breaks the winner's last core", async () => {
    const map: BoardMap = {
      parts: [
        ...oneShotRight,
        part(4, 'core', 50, 50),
        part(5, 'dropper', 100, 2),
        part(6, 'collector', 100, 40),
        part(7, 'cannon', 100, 50, { turn: 12 }),
        part(8, 'core', 90, 60),
      ],
    }
    const mode = coreDestruction(ONE_HIT_CORES)
    const engine = await createEngine({
      map,
      seed: SEED,
      kinds: [...sharedPartsBox(mode.rules), ...coreDestructionParts(mode.rules)],
      mode,
    })
    try {
      const moments: Moment[] = []
      for (let step = 0; step < 300; step++) moments.push(...engine.step())

      const broke = moments.filter((m) => m.kind === 'coreBroke')
      expect(broke.map((m) => m.side)).toEqual([0, 1])
      expect(broke[1]!.step).toBeGreaterThan(broke[0]!.step)
      expect(moments.filter((m) => m.kind === 'matchWon')).toMatchObject([{ side: 1 }])
      expect(mode.ranking()).toEqual([[1], [0]])
      expect(mode.isOut(1)).toBe(false)
      expect(mode.state).toEqual({ side0OutAt: broke[0]!.step, side1OutAt: 0 })
    } finally {
      engine.destroy()
    }
  })
})

describe('the fingerprint', () => {
  it('tells apart two matches whose only lasting difference is a cracked block', async () => {
    const run = (blockAt: number) =>
      runHeadless({
        map: { parts: [...oneShotRight, part(4, 'block', blockAt, 60)] },
        seed: SEED,
        steps: 300,
        rules: { ...ONE_MARBLE_EACH_STILL_BARRELS, shotFlightSteps: 100 },
      })
    const [hit, missed] = await Promise.all([run(70), run(10)])

    expect(hit.snapshot.shots).toEqual([])
    expect(missed.snapshot.shots).toEqual([])
    expect(hit.snapshot.parts.at(-1)!.damage).toBe(1)
    expect(missed.snapshot.parts.at(-1)!.damage).toBe(0)
    expect(hit.fingerprints.at(-1)).not.toEqual(missed.fingerprints.at(-1))
  })

  it('tells apart a side that is out from one that still has a core', async () => {
    const run = (spareCoreAt: number, steps: number) =>
      runHeadless({
        map: {
          parts: [...oneShotRight, part(4, 'core', 70, 60), part(5, 'core', spareCoreAt, 20)],
        },
        seed: SEED,
        steps,
        rules: { ...ONE_MARBLE_EACH_STILL_BARRELS, coreHealth: 1 },
      })
    const ended = (await run(20, 300)).snapshot.step

    const [out, stillIn] = await Promise.all([run(20, ended), run(100, ended)])

    expect([out.over, stillIn.over]).toEqual([true, false])
    expect(stillIn.snapshot.step).toBe(ended)
    expect(out.fingerprints.at(-1)).not.toEqual(stillIn.fingerprints.at(-1))
  })
})

function fifteenMarblesIntoOnePool(): MapPart[] {
  const droppers = Array.from({ length: 15 }, (_, i) => part(i + 1, 'dropper', 10 + 2 * i, 2))
  return [...droppers, part(16, 'collector', 24, 40, { size: 40 })]
}
