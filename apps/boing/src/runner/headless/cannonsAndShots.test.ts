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

const oneShot: BoardMap = {
  parts: [part(1, 'dropper', 20, 2), part(2, 'collector', 20, 40), part(3, 'cannon', 20, 60)],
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

  it('hold back at the shot cap, leaving the value waiting in the pool', async () => {
    const map: BoardMap = { parts: [...fifteenMarblesIntoOnePool(), part(17, 'cannon', 10, 60)] }
    const rules = { ...ONE_MARBLE_EACH, shotFlightSteps: 40, caps: { shots: 2 } }

    const { moments } = await runHeadless({ map, seed: SEED, steps: 200, rules })
    const fired = firings(moments)
    const first = fired[0]!.step
    const waiting = await runHeadless({ map, seed: SEED, steps: first + 30, rules })

    expect(fired.map((m) => [m.step - first, m.value])).toEqual([
      [0, 8],
      [15, 4],
      [40, 2],
      [55, 1],
    ])
    expect(waiting.snapshot.shots).toHaveLength(2)
    expect(waiting.snapshot.pools).toEqual([3, 0])
  })

  it('swing around the aim the builder set, 20 degrees each way, there and back every 4 seconds, resting at the aim for 30% of that and at each end for 10%, sweeping evenly between, even idle with an empty pool', async () => {
    const map: BoardMap = { parts: [part(1, 'cannon', 50, 10, { turn: 6 })] }
    const degrees: Record<number, number> = {}

    const { moments, snapshot } = await runHeadless({
      map,
      seed: SEED,
      steps: 480,
      afterStep: (step, look) => {
        degrees[step] = (look().cannons[0]!.angle * 180) / Math.PI
      },
    })

    expect(firings(moments)).toEqual([])
    expect(snapshot.pools).toEqual([0, 0])
    const expected: [number, number][] = [
      [1, 90],
      [36, 90],
      [42, 94],
      [51, 100],
      [60, 106],
      [66, 110],
      [78, 110],
      [90, 110],
      [96, 106],
      [105, 100],
      [114, 94],
      [120, 90],
      [138, 90],
      [156, 90],
      [171, 80],
      [186, 70],
      [210, 70],
      [225, 80],
      [240, 90],
      [306, 110],
      [360, 90],
      [440, 70],
      [480, 90],
    ]
    for (const [step, angle] of expected) expect(degrees[step]).toBeCloseTo(angle, 9)
    for (let step = 1; step <= 480; step++) {
      expect(Math.abs(degrees[step]! - 90)).toBeLessThanOrEqual(20 + 1e-9)
    }
  })

  it('rest at the aim the builder set before the match starts', async () => {
    const map: BoardMap = { parts: [part(1, 'cannon', 50, 10, { turn: 6 })] }

    const { snapshot } = await runHeadless({ map, seed: SEED, steps: 0 })

    expect((snapshot.cannons[0]!.angle * 180) / Math.PI).toBeCloseTo(90, 9)
  })

  it('stand at the same angle after the same number of steps', async () => {
    const map: BoardMap = { parts: [part(1, 'cannon', 50, 10, { turn: 6 })] }
    const angleAfter = async (steps: number) =>
      (await runHeadless({ map, seed: SEED, steps })).snapshot.cannons[0]!.angle

    expect(await angleAfter(171)).toBe(await angleAfter(171))
    expect(await angleAfter(171)).not.toBe(await angleAfter(172))
  })

  it('fire each shot along the angle the barrel has at the step it fires', async () => {
    const map: BoardMap = {
      parts: [...fifteenMarblesIntoOnePool(), part(17, 'cannon', 50, 10, { turn: 6 })],
    }
    const barrel: number[] = []
    const shotsAt: Map<number, { x: number; y: number }>[] = []

    const { moments } = await runHeadless({
      map,
      seed: SEED,
      steps: 400,
      rules: ONE_MARBLE_EACH,
      afterStep: (step, look) => {
        const { cannons, shots } = look()
        barrel[step] = cannons[0]!.angle
        shotsAt[step] = new Map(shots.map(({ id, x, y }) => [id, { x, y }]))
      },
    })

    const fired = firings(moments)
    expect(fired).toHaveLength(4)
    const headings = fired.map(({ step, shot }) => {
      const from = shotsAt[step]!.get(shot)!
      const to = shotsAt[step + 1]!.get(shot)!
      return Math.atan2(to.y - from.y, to.x - from.x)
    })
    fired.forEach(({ step }, i) => expect(headings[i]).toBeCloseTo(barrel[step]!, 9))
    expect(new Set(headings.map((h) => h.toFixed(3))).size).toBeGreaterThan(1)
  })
})

describe('a shot', () => {
  const BARREL_HELD_STILL = { ...ONE_MARBLE_EACH, cannonSwingDegrees: 0 }

  async function firedAt(map: BoardMap, rules = {}): Promise<number> {
    const { moments } = await runHeadless({
      map,
      seed: SEED,
      steps: 120,
      rules: { ...BARREL_HELD_STILL, ...rules },
    })
    return firings(moments)[0]!.step
  }

  it('flies straight along its aim at the set speed', async () => {
    const fired = await firedAt(oneShot)

    const { snapshot } = await runHeadless({
      map: oneShot,
      seed: SEED,
      steps: fired + 10,
      rules: BARREL_HELD_STILL,
    })

    expect(snapshot.shots).toEqual([{ id: 1, side: 0, cannon: 3, value: 1, x: 27.5, y: 60 }])
  })

  it('vanishes at the arena edge', async () => {
    const fired = await firedAt(oneShot)
    const run = (steps: number) =>
      runHeadless({
        map: oneShot,
        seed: SEED,
        steps,
        rules: { ...BARREL_HELD_STILL, shotFlightSteps: 10_000 },
      })

    expect((await run(fired + 130)).snapshot.shots).toHaveLength(1)
    expect((await run(fired + 140)).snapshot.shots).toEqual([])
  })

  it('bounces off a wall', async () => {
    const map: BoardMap = {
      parts: [...oneShot.parts, part(4, 'wall', 40, 60, { turn: 3, size: 10 })],
    }
    const fired = await firedAt(map)
    const wallFaceAt = 40 - 0.7 * Math.SQRT2

    const { snapshot } = await runHeadless({
      map,
      seed: SEED,
      steps: fired + 30,
      rules: BARREL_HELD_STILL,
    })

    const [shot] = snapshot.shots
    expect(shot!.x).toBeCloseTo(wallFaceAt, 6)
    expect(shot!.y).toBeCloseTo(60 + 30 * 0.75 - (wallFaceAt - 20), 6)
  })

  it('cannot tunnel through a thin wall however fast it flies', async () => {
    const map: BoardMap = {
      parts: [...oneShot.parts, part(4, 'wall', 40, 60, { turn: 6, size: 10 })],
    }
    const rules = { shotSpeed: 30 }
    const fired = await firedAt(map, rules)

    const { snapshot } = await runHeadless({
      map,
      seed: SEED,
      steps: fired + 1,
      rules: { ...BARREL_HELD_STILL, ...rules },
    })

    const [shot] = snapshot.shots
    expect(shot!.x).toBeCloseTo(39.3 - (30 - 19.3), 6)
    expect(shot!.y).toBeCloseTo(60, 6)
  })

  it('cannot pass through a wall it starts right beside', async () => {
    const map: BoardMap = {
      parts: [...oneShot.parts, part(4, 'wall', 20.5, 60, { turn: 6, size: 10 })],
    }
    const fired = await firedAt(map)

    const { snapshot } = await runHeadless({
      map,
      seed: SEED,
      steps: fired + 10,
      rules: BARREL_HELD_STILL,
    })

    const [shot] = snapshot.shots
    expect(shot!.x).toBeCloseTo(20 - 10 * 0.75, 6)
    expect(shot!.y).toBeCloseTo(60, 6)
  })

  it('fades after the set number of steps in flight', async () => {
    const fired = await firedAt(oneShot)
    const run = (steps: number) =>
      runHeadless({
        map: oneShot,
        seed: SEED,
        steps,
        rules: { ...BARREL_HELD_STILL, shotFlightSteps: 20 },
      })

    expect((await run(fired + 19)).snapshot.shots).toHaveLength(1)
    expect((await run(fired + 20)).snapshot.shots).toEqual([])
  })
})

describe('the fingerprint', () => {
  it('covers shots: the same match twice agrees, a different shot speed parts once a shot flies', async () => {
    const run = (shotSpeed: number) =>
      runHeadless({
        map: oneShot,
        seed: SEED,
        steps: 120,
        checkpointEvery: 30,
        rules: { ...ONE_MARBLE_EACH, shotSpeed },
      })
    const [first, again, slower] = await Promise.all([run(0.75), run(0.75), run(0.5)])

    expect(firings(first.moments)[0]!.step).toBeGreaterThan(30)
    expect(again.fingerprints).toEqual(first.fingerprints)
    expect(slower.fingerprints[0]).toEqual(first.fingerprints[0])
    expect(slower.fingerprints.at(-1)).not.toEqual(first.fingerprints.at(-1))
  })
})
