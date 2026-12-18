import { describe, expect, it } from 'vitest'

import { type BoardMap, type MapPart } from '../../engine/index.ts'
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

function spinnerUnderADropper(setting?: MapPart['setting']): BoardMap {
  return {
    parts: [
      part(1, 'dropper', 30, 2),
      part(2, 'spinner', 30.5, 30, { size: 12, setting }),
      part(3, 'collector', 12, 70, { size: 20 }),
      part(4, 'collector', 48, 70, { size: 20 }),
    ],
  }
}

describe('a spinner', () => {
  it('turns on its own at a steady rate and the snapshot carries how far', async () => {
    const run = (steps: number) =>
      runHeadless({ map: spinnerUnderADropper(), seed: SEED, steps, rules: ONE_MARBLE_EACH })

    const quarter = await run(60)
    const half = await run(120)

    const turned = (result: typeof quarter) => result.snapshot.parts.find((p) => p.id === 2)!.turned
    expect(turned(quarter)).toBeCloseTo(Math.PI / 2, 9)
    expect(turned(half)).toBeCloseTo(Math.PI, 9)
  })

  it('turns the other way when its direction is flipped', async () => {
    const { snapshot } = await runHeadless({
      map: spinnerUnderADropper({ direction: -1 }),
      seed: SEED,
      steps: 60,
      rules: ONE_MARBLE_EACH,
    })

    expect(snapshot.parts.find((p) => p.id === 2)!.turned).toBeCloseTo(-Math.PI / 2, 9)
  })

  it('sends a marble off the side its turning carries it to, and flipping the direction flips the side', async () => {
    const landing = async (setting?: MapPart['setting']) => {
      const { moments } = await runHeadless({
        map: spinnerUnderADropper(setting),
        seed: SEED,
        steps: 600,
        rules: ONE_MARBLE_EACH,
      })
      return moments.find((m) => m.kind === 'marbleCollected')?.at.x
    }

    const forward = await landing()
    const reversed = await landing({ direction: -1 })

    expect(forward).toBeDefined()
    expect(reversed).toBeDefined()
    expect(forward).not.toBe(reversed)
  })

  it('does not turn a part that is not a spinner', async () => {
    const { snapshot } = await runHeadless({
      map: { parts: [part(1, 'wall', 30, 30, { size: 12 })] },
      seed: SEED,
      steps: 60,
    })

    expect(snapshot.parts[0]).not.toHaveProperty('turned')
  })

  it('plays the same match twice with the same fingerprints, and a flipped direction parts them', async () => {
    const run = (setting?: MapPart['setting']) =>
      runHeadless({
        map: spinnerUnderADropper(setting),
        seed: SEED,
        steps: 300,
        checkpointEvery: 100,
        rules: ONE_MARBLE_EACH,
      })
    const [first, again, flipped] = await Promise.all([run(), run(), run({ direction: -1 })])

    expect(again.fingerprints).toEqual(first.fingerprints)
    expect(flipped.fingerprints.at(-1)).not.toEqual(first.fingerprints.at(-1))
  })
})

describe('a bumper', () => {
  const bumperUnderADropper: BoardMap = {
    parts: [
      part(1, 'dropper', 30, 2),
      part(2, 'bumper', 31, 30),
      part(3, 'collector', 30, 70, { size: 60 }),
    ],
  }
  const pegUnderADropper: BoardMap = {
    parts: [
      part(1, 'dropper', 30, 2),
      part(2, 'peg', 31, 30),
      part(3, 'collector', 30, 70, { size: 60 }),
    ],
  }

  it('emits one boing moment for the marble it kicks, at its own place and side', async () => {
    const { moments } = await runHeadless({
      map: bumperUnderADropper,
      seed: SEED,
      steps: 300,
      rules: ONE_MARBLE_EACH,
    })

    const boings = moments.filter((m) => m.kind === 'bumperBoing')
    expect(boings).toHaveLength(1)
    expect(boings[0]).toMatchObject({ part: 2, side: 0, at: { x: 31, y: 30 }, marble: 1 })
  })

  it('kicks a marble away harder than a peg does', async () => {
    const rules = ONE_MARBLE_EACH
    const { moments } = await runHeadless({
      map: bumperUnderADropper,
      seed: SEED,
      steps: 300,
      rules,
    })
    const afterTheHit = moments.find((m) => m.kind === 'bumperBoing')!.step + 12
    const heightAfter = async (map: BoardMap) =>
      (await runHeadless({ map, seed: SEED, steps: afterTheHit, rules })).snapshot.marbles[0]!.y

    expect(await heightAfter(bumperUnderADropper)).toBeLessThan(
      (await heightAfter(pegUnderADropper)) - 3,
    )
  })

  it('stays quiet when nothing touches it', async () => {
    const { moments } = await runHeadless({
      map: { parts: [part(1, 'bumper', 31, 30)] },
      seed: SEED,
      steps: 100,
    })

    expect(moments.filter((m) => m.kind === 'bumperBoing')).toEqual([])
  })
})
