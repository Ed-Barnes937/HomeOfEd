import { describe, expect, it } from 'vitest'

import { type BoardMap, type MapPart } from '../../engine/index.ts'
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

const oneShot: MapPart[] = [
  part(1, 'dropper', 20, 2),
  part(2, 'collector', 20, 40),
  part(3, 'cannon', 20, 60),
]

const FLIGHT_STEPS = 30

async function shotXAfterFlying(parts: MapPart[]): Promise<number | undefined> {
  const map: BoardMap = { parts }
  const rules = ONE_MARBLE_EACH_STILL_BARRELS
  const { moments } = await runHeadless({ map, seed: SEED, steps: 120, rules })
  const fired = moments.find((m) => m.kind === 'cannonFired')!.step
  const { snapshot } = await runHeadless({ map, seed: SEED, steps: fired + FLIGHT_STEPS, rules })
  return snapshot.shots[0]?.x
}

describe('part settings', () => {
  it('give each kind its defaults when the map says nothing, and the snapshot carries them', async () => {
    const map: BoardMap = {
      parts: [
        part(1, 'wall', 30, 30, { size: 6 }),
        part(2, 'peg', 40, 30),
        part(3, 'cannon', 50, 30),
        part(4, 'bumper', 60, 30),
        part(5, 'spinner', 70, 30, { size: 8 }),
        part(6, 'dropper', 80, 2),
      ],
    }

    const { snapshot } = await runHeadless({ map, seed: SEED, steps: 1 })

    expect(snapshot.parts.map((p) => [p.kind, p.setting])).toEqual([
      ['wall', { stopsShots: true }],
      ['peg', { stopsShots: false }],
      ['cannon', { stopsShots: false }],
      ['bumper', { stopsShots: false }],
      ['spinner', { direction: 1 }],
      ['dropper', {}],
    ])
  })

  it('take what the map sets and ignore what the kind does not declare', async () => {
    const map: BoardMap = {
      parts: [
        part(1, 'wall', 30, 30, { size: 6, setting: { stopsShots: false } }),
        part(2, 'peg', 40, 30, { setting: { stopsShots: true, direction: 1 } }),
        part(3, 'spinner', 70, 30, { size: 8, setting: { direction: -1, stopsShots: true } }),
        part(4, 'peg', 50, 30, { setting: { stopsShots: 7 } }),
      ],
    }

    const { snapshot } = await runHeadless({ map, seed: SEED, steps: 1 })

    expect(snapshot.parts.map((p) => p.setting)).toEqual([
      { stopsShots: false },
      { stopsShots: true },
      { direction: -1 },
      { stopsShots: false },
    ])
  })

  it('are exposed by the mode for the parts it takes', () => {
    const mode = coreDestruction()
    const kinds = [...sharedPartsBox(mode.rules), ...coreDestructionParts(mode.rules)]

    const settings = mode.settings(kinds)

    expect(settings.wall).toEqual({ stopsShots: true })
    expect(settings.spinner).toEqual({ direction: 1 })
    expect(settings.dropper).toEqual({})
    expect(Object.keys(settings).sort()).toEqual([...mode.parts].sort())
  })
})

describe('stops shots', () => {
  it('on makes a peg bounce a shot, off lets it through', async () => {
    const stops = await shotXAfterFlying([
      ...oneShot,
      part(4, 'peg', 40, 60, { setting: { stopsShots: true } }),
    ])
    const passes = await shotXAfterFlying([...oneShot, part(4, 'peg', 40, 60)])

    expect(stops).toBeLessThan(40)
    expect(passes).toBeGreaterThan(40)
  })

  it('off lets a shot through a wall that still stops marbles', async () => {
    const wall = (setting: MapPart['setting']) =>
      part(4, 'wall', 40, 60, { turn: 6, size: 10, setting })
    expect(await shotXAfterFlying([...oneShot, wall(undefined)])).toBeLessThan(40)
    expect(await shotXAfterFlying([...oneShot, wall({ stopsShots: false })])).toBeGreaterThan(40)

    const map: BoardMap = {
      parts: [
        part(1, 'dropper', 40, 2),
        part(4, 'wall', 40, 30, { size: 10, setting: { stopsShots: false } }),
        part(5, 'collector', 40, 70),
      ],
    }
    const { moments } = await runHeadless({
      map,
      seed: SEED,
      steps: 400,
      rules: ONE_MARBLE_EACH_STILL_BARRELS,
    })
    expect(moments.some((m) => m.kind === 'marbleReleased')).toBe(true)
    expect(moments.some((m) => m.kind === 'marbleCollected')).toBe(false)
  })

  it("bounces the other side's shots off a cannon that has it on, and takes no damage", async () => {
    const run = (setting: MapPart['setting']) =>
      runHeadless({
        map: { parts: [...oneShot, part(4, 'cannon', 100, 60, { setting })] },
        seed: SEED,
        steps: 160,
        rules: ONE_MARBLE_EACH_STILL_BARRELS,
      })

    const on = await run({ stopsShots: true })
    const off = await run(undefined)

    expect(on.snapshot.shots[0]!.x).toBeLessThan(100)
    expect(off.snapshot.shots[0]!.x).toBeGreaterThan(100)
    expect(on.snapshot.parts.find((p) => p.id === 4)).not.toHaveProperty('damage')
  })

  it('still lets a cannon with it on fire its own shots', async () => {
    const plain = await shotXAfterFlying(oneShot)
    const withIt = await shotXAfterFlying([
      oneShot[0]!,
      oneShot[1]!,
      part(3, 'cannon', 20, 60, { setting: { stopsShots: true } }),
    ])

    expect(withIt).toBeCloseTo(plain!, 6)
  })

  it('is not offered by the spinner: a shot passes through it', async () => {
    const x = await shotXAfterFlying([
      ...oneShot,
      part(4, 'spinner', 40, 60, { size: 10, turn: 6, setting: { stopsShots: true } }),
    ])

    expect(x).toBeGreaterThan(40)
  })
})
