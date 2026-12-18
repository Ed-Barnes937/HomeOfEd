import { describe, expect, it } from 'vitest'

import { type BoardMap, type MapPart, type MarbleMoment, type Moment } from '../../engine/index.ts'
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

describe('a marble falls, headless', () => {
  it('releases a marble from a dropper, and loses it off the bottom', async () => {
    const map: BoardMap = { parts: [part(1, 'dropper', 60, 2)] }

    const { moments, snapshot } = await runHeadless({ map, seed: SEED, steps: 120 })

    const [released] = momentsOf(moments, 'marbleReleased', 1)
    expect(released).toMatchObject({ step: 1, at: { x: 60, y: 2 } })
    expect(momentsOf(moments, 'marbleLost', 1)).toHaveLength(1)
    expect(snapshot.marbles.map((m) => m.id)).not.toContain(1)
  })

  it('releases from each dropper every 0.7 s, counted as 42 steps', async () => {
    const map: BoardMap = { parts: [part(1, 'dropper', 30, 2), part(2, 'dropper', 90, 2)] }

    const { moments } = await runHeadless({ map, seed: SEED, steps: 200 })

    const releaseSteps = (dropperAt: number) =>
      momentsOf(moments, 'marbleReleased')
        .filter((m) => m.at.x === dropperAt)
        .map((m) => m.step)
    expect(releaseSteps(30)).toEqual([1, 43, 85, 127, 169])
    expect(releaseSteps(90)).toEqual([1, 43, 85, 127, 169])
  })

  it('keeps one marble size: it rests on a gap narrower than itself, and fades after 3 s still', async () => {
    const map: BoardMap = {
      parts: [part(1, 'dropper', 60, 2), part(2, 'peg', 59, 20), part(3, 'peg', 61, 20)],
    }

    const { moments } = await runHeadless({ map, seed: SEED, steps: 300, rules: ONE_MARBLE_ONLY })

    const [released] = momentsOf(moments, 'marbleReleased', 1)
    const [faded] = momentsOf(moments, 'marbleFaded', 1)
    expect(faded?.at.y).toBeLessThan(20)
    expect(faded!.step - released!.step).toBeGreaterThanOrEqual(180)
    expect(momentsOf(moments, 'marbleLost', 1)).toEqual([])
  })

  it('lets a marble through a gap wider than itself', async () => {
    const map: BoardMap = {
      parts: [part(1, 'dropper', 60, 2), part(2, 'peg', 58, 20), part(3, 'peg', 62, 20)],
    }

    const { moments } = await runHeadless({ map, seed: SEED, steps: 300, rules: ONE_MARBLE_ONLY })

    expect(momentsOf(moments, 'marbleLost', 1)).toHaveLength(1)
    expect(momentsOf(moments, 'marbleFaded', 1)).toEqual([])
  })

  it('lists parts in id order and marbles in release order, whatever order the map lists them', async () => {
    const map: BoardMap = {
      parts: [part(3, 'peg', 40, 30), part(1, 'dropper', 20, 2), part(2, 'dropper', 80, 2)],
    }

    const { snapshot } = await runHeadless({ map, seed: SEED, steps: 50 })

    expect(snapshot.parts.map((p) => [p.id, p.kind])).toEqual([
      [1, 'dropper'],
      [2, 'dropper'],
      [3, 'peg'],
    ])
    expect(snapshot.marbles.map((m) => [m.id, m.dropper, m.value])).toEqual([
      [1, 1, 1],
      [2, 2, 1],
      [3, 1, 1],
      [4, 2, 1],
    ])
  })

  it('gives each part the side of the half it sits in', async () => {
    const map: BoardMap = {
      parts: [
        part(1, 'dropper', 20, 2),
        part(2, 'collector', 59, 40),
        part(3, 'core', 61, 60),
        part(4, 'wall', 100, 30, { size: 6 }),
      ],
    }

    const { snapshot } = await runHeadless({ map, seed: SEED, steps: 1 })

    expect(snapshot.parts.map((p) => [p.id, p.side])).toEqual([
      [1, 0],
      [2, 0],
      [3, 1],
      [4, 1],
    ])
  })
})

describe('determinism', () => {
  const pegBoard: BoardMap = {
    parts: [
      part(1, 'dropper', 50, 2),
      part(2, 'dropper', 70, 2),
      ...Array.from({ length: 40 }, (_, i) =>
        part(
          10 + i,
          'peg',
          40 + (i % 8) * 5 + (Math.floor(i / 8) % 2) * 2,
          12 + Math.floor(i / 8) * 6,
        ),
      ),
      part(60, 'wall', 30, 50, { size: 20, turn: 2 }),
      part(61, 'wall', 90, 50, { size: 20, turn: -2 }),
    ],
  }

  it('takes a fingerprint every 300 steps and at the end', async () => {
    const { fingerprints } = await runHeadless({ map: pegBoard, seed: SEED, steps: 1000 })

    expect(fingerprints.map((f) => f.step)).toEqual([300, 600, 900, 1000])
  })

  it('plays the same map and seed to equal fingerprints at every checkpoint', async () => {
    const first = await runHeadless({ map: pegBoard, seed: SEED, steps: 1200 })
    const second = await runHeadless({ map: pegBoard, seed: SEED, steps: 1200 })

    expect(second.fingerprints).toEqual(first.fingerprints)
    expect(new Set(first.fingerprints.map((f) => f.value)).size).toBe(first.fingerprints.length)
  })

  it('plays a different match from a different seed', async () => {
    const first = await runHeadless({ map: pegBoard, seed: SEED, steps: 600 })
    const second = await runHeadless({ map: pegBoard, seed: SEED + 1, steps: 600 })

    expect(second.fingerprints.at(-1)).not.toEqual(first.fingerprints.at(-1))
  })

  it('plays the same match whatever order the map lists its parts in', async () => {
    const reversed: BoardMap = { parts: [...pegBoard.parts].reverse() }

    const first = await runHeadless({ map: pegBoard, seed: SEED, steps: 600 })
    const second = await runHeadless({ map: reversed, seed: SEED, steps: 600 })

    expect(second.fingerprints).toEqual(first.fingerprints)
  })
})

describe('the caps', () => {
  const sixtyDroppersOverATray: BoardMap = {
    parts: [
      ...Array.from({ length: 60 }, (_, i) => part(i + 1, 'dropper', 2 * i + 1, 2)),
      part(61, 'wall', 60, 60, { size: 120 }),
      part(62, 'wall', 0, 40, { size: 40, turn: 6 }),
      part(63, 'wall', 120, 40, { size: 40, turn: 6 }),
    ],
  }

  function mostMarblesAtOnce(moments: readonly Moment[]): number {
    let live = 0
    let most = 0
    for (const moment of moments) {
      live += moment.kind === 'marbleReleased' ? 1 : -1
      most = Math.max(most, live)
    }
    return most
  }

  it('never holds more than 300 marbles, even when droppers ask for more', async () => {
    const { moments } = await runHeadless({ map: sixtyDroppersOverATray, seed: SEED, steps: 260 })

    expect(mostMarblesAtOnce(moments)).toBe(300)
  })

  it('lets a mode lower the marble cap but never raise it', async () => {
    const lowered = await runHeadless({
      map: sixtyDroppersOverATray,
      seed: SEED,
      steps: 260,
      rules: { caps: { marbles: 50 } },
    })
    const raised = await runHeadless({
      map: sixtyDroppersOverATray,
      seed: SEED,
      steps: 260,
      rules: { caps: { marbles: 1000 } },
    })

    expect(mostMarblesAtOnce(lowered.moments)).toBe(50)
    expect(mostMarblesAtOnce(raised.moments)).toBe(300)
  })

  it('refuses a map over the 500-part cap', async () => {
    const pegs = (count: number): BoardMap => ({
      parts: Array.from({ length: count }, (_, i) =>
        part(i + 1, 'peg', i % 120, 10 + Math.floor(i / 120) * 4),
      ),
    })

    await expect(runHeadless({ map: pegs(500), seed: SEED, steps: 1 })).resolves.toBeDefined()
    await expect(runHeadless({ map: pegs(501), seed: SEED, steps: 1 })).rejects.toThrow(
      /cap is 500/,
    )
  })
})

describe('watching a run', () => {
  const oneDropper: BoardMap = { parts: [part(1, 'dropper', 60, 2)] }

  it('times every step and offers a look at the board after each one', async () => {
    const looked: number[] = []

    const { stepMillis } = await runHeadless({
      map: oneDropper,
      seed: SEED,
      steps: 30,
      afterStep: (step, look) => {
        if (look().step === step) looked.push(step)
      },
    })

    expect(stepMillis).toHaveLength(30)
    expect(stepMillis.every((millis) => millis >= 0)).toBe(true)
    expect(looked).toHaveLength(30)
  })
})
