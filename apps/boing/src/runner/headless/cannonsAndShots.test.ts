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

  it('aim where the builder turned them, with a small sweep', async () => {
    const map: BoardMap = {
      parts: [...fifteenMarblesIntoOnePool(), part(17, 'cannon', 50, 10, { turn: 6 })],
    }
    const { moments } = await runHeadless({ map, seed: SEED, steps: 200, rules: ONE_MARBLE_EACH })
    const first = firings(moments)[0]!.step

    const { snapshot } = await runHeadless({
      map,
      seed: SEED,
      steps: first + 50,
      rules: ONE_MARBLE_EACH,
    })

    const degreesOffDown = (x: number, y: number) =>
      (Math.atan2(y - 10, x - 50) * 180) / Math.PI - 90
    const headings = snapshot.shots.map((shot) => degreesOffDown(shot.x, shot.y))
    expect(headings).toHaveLength(4)
    for (const heading of headings) expect(Math.abs(heading)).toBeLessThanOrEqual(7.5 + 1e-9)
    expect(new Set(headings.map((h) => h.toFixed(3))).size).toBeGreaterThan(1)
    const [cannon] = snapshot.cannons
    expect(cannon).toMatchObject({ id: 17, side: 0 })
    expect(Math.abs((cannon!.angle * 180) / Math.PI - 90)).toBeLessThanOrEqual(7.5 + 1e-9)
  })
})

describe('a shot', () => {
  async function firedAt(map: BoardMap, rules = {}): Promise<number> {
    const { moments } = await runHeadless({
      map,
      seed: SEED,
      steps: 120,
      rules: { ...ONE_MARBLE_EACH, ...rules },
    })
    return firings(moments)[0]!.step
  }

  it('flies straight along its aim at the set speed', async () => {
    const fired = await firedAt(oneShot)

    const { snapshot } = await runHeadless({
      map: oneShot,
      seed: SEED,
      steps: fired + 10,
      rules: ONE_MARBLE_EACH,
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
        rules: { ...ONE_MARBLE_EACH, shotFlightSteps: 10_000 },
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
      rules: ONE_MARBLE_EACH,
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
      rules: { ...ONE_MARBLE_EACH, ...rules },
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
      rules: ONE_MARBLE_EACH,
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
        rules: { ...ONE_MARBLE_EACH, shotFlightSteps: 20 },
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
