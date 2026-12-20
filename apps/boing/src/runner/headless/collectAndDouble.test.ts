import { describe, expect, it } from 'vitest'

import {
  type BoardMap,
  createEngine,
  type MapPart,
  type MarbleMoment,
  type Moment,
} from '../../engine/index.ts'
import { coreDestruction } from '../../modes/index.ts'
import { coreDestructionParts, sharedPartsBox } from '../../parts/index.ts'
import { runHeadless } from './index.ts'

const SEED = 20261215
const ONE_MARBLE_ONLY = { dropperEverySteps: 10_000 }

function part(
  id: number,
  kind: string,
  x: number,
  y: number,
  extra: Partial<MapPart> = {},
): MapPart {
  return { id, kind, x, y, turn: 0, size: 0, ...extra }
}

function momentsOf(
  moments: readonly Moment[],
  kind: MarbleMoment['kind'],
  marble?: number,
): MarbleMoment[] {
  return moments.filter(
    (m): m is MarbleMoment => m.kind === kind && (marble === undefined || m.marble === marble),
  )
}

describe('a collector', () => {
  it('eats a marble and raises its own side pool by its value', async () => {
    const map: BoardMap = { parts: [part(1, 'dropper', 30, 2), part(2, 'collector', 30, 40)] }

    const { moments, snapshot } = await runHeadless({
      map,
      seed: SEED,
      steps: 80,
      rules: ONE_MARBLE_ONLY,
    })

    const [collected] = momentsOf(moments, 'marbleCollected', 1)
    expect(collected).toMatchObject({ side: 0, value: 1 })
    expect(collected!.at.y).toBeGreaterThan(30)
    expect(snapshot.pools).toEqual([1, 0])
    expect(snapshot.marbles).toEqual([])
  })

  it('puts a right-half marble in the right-half pool', async () => {
    const map: BoardMap = { parts: [part(1, 'dropper', 90, 2), part(2, 'collector', 90, 40)] }

    const { moments, snapshot } = await runHeadless({
      map,
      seed: SEED,
      steps: 80,
      rules: ONE_MARBLE_ONLY,
    })

    expect(momentsOf(moments, 'marbleCollected', 1)[0]).toMatchObject({ side: 1 })
    expect(snapshot.pools).toEqual([0, 1])
  })

  it('feeds the side of the collector that eats it, whichever side the marble came from', async () => {
    const map: BoardMap = {
      parts: [
        part(1, 'dropper', 50, 2),
        part(2, 'wall', 70, 14, { size: 50, turn: 2 }),
        part(3, 'collector', 100, 45, { size: 30 }),
      ],
    }

    const { moments, snapshot } = await runHeadless({
      map,
      seed: SEED,
      steps: 300,
      rules: ONE_MARBLE_ONLY,
    })

    const [collected] = momentsOf(moments, 'marbleCollected', 1)
    expect(collected!.at.x).toBeGreaterThan(60)
    expect(collected!.side).toBe(1)
    expect(snapshot.pools).toEqual([0, 1])
  })
})

describe('a doubler', () => {
  const dropperOverDoubler: BoardMap = {
    parts: [part(1, 'dropper', 30, 2), part(2, 'doubler', 30, 20)],
  }

  it('sends the marble back to its dropper one value up, in place of the next fresh marble', async () => {
    const { moments } = await runHeadless({ map: dropperOverDoubler, seed: SEED, steps: 260 })

    expect(momentsOf(moments, 'marbleReleased').map((m) => [m.step, m.marble, m.value])).toEqual([
      [1, 1, 1],
      [43, 1, 2],
      [85, 1, 4],
      [127, 1, 8],
      [169, 1, 8],
      [211, 1, 8],
      [253, 1, 8],
    ])
    expect(momentsOf(moments, 'marbleDoubled').map((m) => [m.marble, m.value, m.dropper])).toEqual(
      [2, 4, 8, 8, 8, 8].map((value) => [1, value, 1]),
    )
  })

  it('shows the doubled marble waiting at its dropper until it is released', async () => {
    const { snapshot } = await runHeadless({ map: dropperOverDoubler, seed: SEED, steps: 38 })

    expect(snapshot.queued).toMatchObject([{ dropper: 1, value: 2, by: 2, side: 0 }])
    expect(snapshot.marbles).toEqual([])
  })

  it('names the doubling doubler, side and step on the queued marble until it is released', async () => {
    const map: BoardMap = {
      parts: [part(1, 'dropper', 90, 2), part(2, 'doubler', 20, 20), part(3, 'doubler', 90, 20)],
    }

    const queuedAt = (await runHeadless({ map, seed: SEED, steps: 38 })).snapshot.queued
    expect(queuedAt).toHaveLength(1)
    expect(queuedAt[0]).toMatchObject({ dropper: 1, value: 2, by: 3, side: 1 })
    const doubledStep = queuedAt[0]!.queuedAt

    const { moments, snapshot } = await runHeadless({ map, seed: SEED, steps: 60 })
    expect(momentsOf(moments, 'marbleDoubled')[0]!.step).toBe(doubledStep)
    expect(snapshot.queued).toEqual([])
  })

  it('keeps each dropper to its own returning marbles', async () => {
    const map: BoardMap = {
      parts: [
        part(1, 'dropper', 20, 2),
        part(2, 'doubler', 20, 20),
        part(3, 'dropper', 100, 2),
        part(4, 'collector', 100, 20),
      ],
    }

    const { moments } = await runHeadless({ map, seed: SEED, steps: 100 })

    const valuesFrom = (dropper: number) =>
      momentsOf(moments, 'marbleReleased')
        .filter((m) => m.dropper === dropper)
        .map((m) => m.value)
    expect(valuesFrom(1)).toEqual([1, 2, 4])
    expect(valuesFrom(3)).toEqual([1, 1, 1])
  })
})

describe('collecting and doubling together', () => {
  const twoSides: BoardMap = {
    parts: [
      part(1, 'dropper', 30, 2),
      part(2, 'doubler', 30, 14),
      part(3, 'collector', 30, 40, { size: 12 }),
      part(4, 'dropper', 90, 2),
      part(5, 'collector', 90, 30),
    ],
  }

  it('plays the same match twice to equal fingerprints, pools and all', async () => {
    const first = await runHeadless({ map: twoSides, seed: SEED, steps: 700 })
    const second = await runHeadless({ map: twoSides, seed: SEED, steps: 700 })

    expect(second.fingerprints).toEqual(first.fingerprints)
    expect(first.snapshot.pools[1]).toBeGreaterThan(0)
  })
})

describe('the fingerprint', () => {
  it('tells apart two matches whose only difference is which pool was fed', async () => {
    const map: BoardMap = { parts: [part(1, 'dropper', 30, 2), part(2, 'collector', 30, 40)] }

    async function fingerprintFeeding(side: number): Promise<string> {
      const mode = { ...coreDestruction(ONE_MARBLE_ONLY), sideOf: () => side }
      const engine = await createEngine({
        map,
        seed: SEED,
        kinds: [...sharedPartsBox(mode.rules), ...coreDestructionParts(mode.rules)],
        mode,
      })
      try {
        for (let step = 0; step < 120; step++) engine.step()
        expect(engine.snapshot().pools[side]).toBe(1)
        return engine.fingerprint()
      } finally {
        engine.destroy()
      }
    }

    expect(await fingerprintFeeding(0)).not.toBe(await fingerprintFeeding(1))
  })
})
