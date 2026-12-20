import { describe, expect, it } from 'vitest'

import { type BoardMap } from '../../engine/index.ts'
import { coreDestruction } from '../../modes/index.ts'
import { partKindsFor } from '../../parts/index.ts'
import { canStampAnywhere, change, keepInside, move, stamp } from './build.ts'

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

  it('keeps what else a saved map holds, so a stamp does not lose its mirror link or format', () => {
    const saved = { ...pegs(1), format: 1, mode: 'coreDestruction', mirrorLink: true }

    expect(stamp(saved, peg, EMPTY_SPOT, mode)).toMatchObject({ format: 1, mirrorLink: true })
  })

  it('on a map over a per-side limit refuses more of that kind there until it is under, and nothing else', () => {
    const core = partKindsFor(mode).find((kind) => kind.name === 'core')!
    const overLimit: BoardMap = {
      parts: [1, 2, 3, 4, 5].map((id) => ({
        id,
        kind: 'core',
        x: 10,
        y: id * 10,
        turn: 0,
        size: 0,
      })),
    }

    expect(stamp(overLimit, core, { x: 30, y: 60 }, mode)).toBeNull()
    expect(stamp(overLimit, core, { x: 90, y: 60 }, mode)?.parts).toHaveLength(6)
    expect(stamp(overLimit, peg, { x: 30, y: 60 }, mode)?.parts).toHaveLength(6)
    const nowUnder = { parts: overLimit.parts.slice(0, 2) }
    expect(stamp(nowUnder, core, { x: 30, y: 60 }, mode)?.parts).toHaveLength(3)
  })
})

describe('a part at the arena edge', () => {
  const mode = coreDestruction()
  const kinds = new Map(partKindsFor(mode).map((kind) => [kind.name, kind]))
  const wall = kinds.get('wall')!

  it('is stamped wholly inside the arena by its size', () => {
    const empty: BoardMap = { parts: [] }

    expect(stamp(empty, wall, { x: 1, y: 0.2 }, mode)?.parts[0]).toMatchObject({ x: 8, y: 1 })
    expect(stamp(empty, wall, { x: 119.6, y: 71.9 }, mode)?.parts[0]).toMatchObject({
      x: 112,
      y: 71,
    })
  })

  it('is kept wholly inside by its turn', () => {
    const upright = { x: 1, y: 1, turn: 6, size: 16 }

    expect(keepInside(wall, upright)).toEqual({ x: 1, y: 8 })
    expect(keepInside(wall, { ...upright, x: 119, y: 71 })).toEqual({ x: 119, y: 64 })
  })

  it('keeps a spinner inside the circle it sweeps', () => {
    const spinner = kinds.get('spinner')!

    expect(keepInside(spinner, { x: 1, y: 70, turn: 0, size: 12 })).toEqual({
      x: 7,
      y: 65,
    })
  })
})

describe('a change from the ring', () => {
  const mode = coreDestruction()
  const kinds = new Map(partKindsFor(mode).map((kind) => [kind.name, kind]))

  function one(
    kind: string,
    placed: { x: number; y: number; turn?: number; size?: number },
  ): BoardMap {
    return { parts: [{ id: 7, kind, turn: 0, size: 0, ...placed }] }
  }

  it('turns in 24ths of a circle and wraps past a whole one either way', () => {
    const wall = one('wall', { x: 60, y: 36, turn: 23, size: 16 })

    expect(change(wall, kinds, { type: 'turn', part: 7, by: 1 })?.parts[0]?.turn).toBe(0)
    const back = change(one('cannon', { x: 60, y: 36 }), kinds, { type: 'turn', part: 7, by: -1 })
    expect(back?.parts[0]?.turn).toBe(23)
  })

  it('resizes in steps of its kind and refuses to pass its smallest or largest size', () => {
    const shortest = one('wall', { x: 60, y: 36, size: 4 })

    expect(change(shortest, kinds, { type: 'resize', part: 7, by: 1 })?.parts[0]?.size).toBe(8)
    expect(change(shortest, kinds, { type: 'resize', part: 7, by: -1 })).toBeNull()
    const longest = one('wall', { x: 60, y: 36, size: 72 })
    expect(change(longest, kinds, { type: 'resize', part: 7, by: 1 })).toBeNull()
  })

  it('moves a part in from the edge when it grows or turns, so it stays wholly inside', () => {
    const atEdge = one('wall', { x: 8, y: 1, size: 16 })

    expect(change(atEdge, kinds, { type: 'resize', part: 7, by: 1 })?.parts[0]).toMatchObject({
      x: 10,
      y: 1,
      size: 20,
    })
    expect(change(atEdge, kinds, { type: 'turn', part: 7, by: 1 })?.parts[0]).toMatchObject({
      x: 8,
      y: 3,
      turn: 1,
    })
  })

  it('flips an on or off setting and steps a setting with choices', () => {
    const wall = one('wall', { x: 60, y: 36, size: 16 })
    const spinner = one('spinner', { x: 60, y: 36, size: 12 })

    expect(
      change(wall, kinds, { type: 'flip', part: 7, setting: 'stopsShots' })?.parts[0]?.setting,
    ).toEqual({ stopsShots: false })
    const flipped = change(spinner, kinds, { type: 'flip', part: 7, setting: 'direction' })
    expect(flipped?.parts[0]?.setting).toEqual({ direction: -1 })
    expect(
      change(flipped!, kinds, { type: 'flip', part: 7, setting: 'direction' })?.parts[0]?.setting,
    ).toEqual({ direction: 1 })
  })

  it('flips a setting on a part hanging over the edge without moving it', () => {
    const overhanging = one('wall', { x: 2, y: 1, size: 16 })

    expect(change(overhanging, kinds, { type: 'flip', part: 7, setting: 'stopsShots' })).toEqual({
      parts: [
        { id: 7, kind: 'wall', x: 2, y: 1, turn: 0, size: 16, setting: { stopsShots: false } },
      ],
    })
  })
})

describe('twins', () => {
  const mode = coreDestruction()
  const kinds = new Map(partKindsFor(mode).map((kind) => [kind.name, kind]))
  const empty: BoardMap = { parts: [] }
  const LINKED = true

  function twinned(kind: string, at: { x: number; y: number }): BoardMap {
    return stamp(empty, kinds.get(kind)!, at, mode, LINKED)!
  }

  it('a linked stamp places a twin mirrored about the centre line, each holding the other id', () => {
    expect(twinned('spinner', { x: 30, y: 40 }).parts).toEqual([
      { id: 1, kind: 'spinner', x: 30, y: 40, turn: 0, size: 12, twin: 2 },
      {
        id: 2,
        kind: 'spinner',
        x: 90,
        y: 40,
        turn: 12,
        size: 12,
        twin: 1,
        setting: { direction: -1 },
      },
    ])
  })

  it('a linked stamp on the centre line is placed alone', () => {
    expect(twinned('peg', { x: 60, y: 40 }).parts).toEqual([
      { id: 1, kind: 'peg', x: 60, y: 40, turn: 0, size: 0 },
    ])
  })

  it('a linked stamp is refused for both when the twin lands on a part of its own kind', () => {
    const pegAtTwinSpot = stamp(empty, kinds.get('peg')!, { x: 90, y: 40 }, mode)!

    expect(stamp(pegAtTwinSpot, kinds.get('peg')!, { x: 30, y: 40 }, mode, LINKED)).toBeNull()
  })

  it('a ring change on either twin changes both, turn and spin direction mirrored', () => {
    const walls = twinned('wall', { x: 30, y: 40 })
    const turned = change(walls, kinds, { type: 'turn', part: 2, by: 1 })!
    const spinners = twinned('spinner', { x: 30, y: 40 })
    const flipped = change(spinners, kinds, { type: 'flip', part: 1, setting: 'direction' })!

    expect(turned.parts.map((part) => part.turn)).toEqual([23, 13])
    expect(flipped.parts.map((part) => part.setting)).toEqual([{ direction: -1 }, { direction: 1 }])
    expect(change(walls, kinds, { type: 'bin', part: 2 })?.parts).toEqual([])
  })

  it('a ring change refused for one twin is refused for both', () => {
    const longest = {
      parts: twinned('wall', { x: 30, y: 40 }).parts.map((part) =>
        part.id === 2 ? { ...part, size: 72 } : part,
      ),
    }

    expect(change(longest, kinds, { type: 'resize', part: 1, by: 1 })).toBeNull()
  })

  it('a move takes the twin to the mirrored spot, and is refused for both if either cannot land', () => {
    const cannons = twinned('cannon', { x: 30, y: 40 })
    const blocked = {
      parts: [...cannons.parts, { id: 3, kind: 'cannon', x: 80, y: 50, turn: 0, size: 0 }],
    }

    expect(move(cannons, kinds, mode, 2, { x: 100, y: 50 })?.parts).toMatchObject([
      { id: 1, x: 20, y: 50 },
      { id: 2, x: 100, y: 50 },
    ])
    expect(move(blocked, kinds, mode, 1, { x: 40, y: 50 })).toBeNull()
    expect(move(cannons, kinds, mode, 1, { x: 60, y: 50 })).toBeNull()
  })

  it('twins that swap halves are not refused by a full side', () => {
    const fullCannons = [10, 20, 30].reduce(
      (build, y) => stamp(build, kinds.get('cannon')!, { x: 20, y }, mode, LINKED)!,
      twinned('cannon', { x: 30, y: 40 }),
    )

    expect(move(fullCannons, kinds, mode, 1, { x: 100, y: 60 })?.parts.slice(0, 2)).toMatchObject([
      { id: 1, x: 100, y: 60 },
      { id: 2, x: 20, y: 60 },
    ])
  })
})

describe('whether a kind can be stamped anywhere', () => {
  const mode = coreDestruction()
  const coresOn = (...xs: number[]): BoardMap => ({
    parts: xs.map((x, i) => ({ id: i + 1, kind: 'core', x, y: 10 + i * 10, turn: 0, size: 0 })),
  })

  it('is true while any side has one left, and false once every side is used up', () => {
    expect(canStampAnywhere(coresOn(), mode, 'core')).toBe(true)
    expect(canStampAnywhere(coresOn(10, 20, 30), mode, 'core')).toBe(true)
    expect(canStampAnywhere(coresOn(10, 20, 30, 90, 100, 110), mode, 'core')).toBe(false)
    expect(canStampAnywhere(coresOn(10, 20, 30, 90, 100), mode, 'core')).toBe(true)
  })

  it('is false for a map over the limit on every side, and true again once under', () => {
    expect(canStampAnywhere(coresOn(10, 20, 30, 40, 90, 100, 110, 120), mode, 'core')).toBe(false)
    expect(canStampAnywhere(coresOn(10, 20, 30, 90, 100), mode, 'core')).toBe(true)
  })

  it('is true for a kind with no limit until the overall cap is reached, then false for every kind', () => {
    const capped = coreDestruction({ caps: { parts: 3 } })

    expect(canStampAnywhere(pegs(2), capped, 'peg')).toBe(true)
    expect(canStampAnywhere(pegs(3), capped, 'peg')).toBe(false)
    expect(canStampAnywhere(pegs(3), capped, 'core')).toBe(false)
    expect(canStampAnywhere(pegs(499), mode, 'peg')).toBe(true)
    expect(canStampAnywhere(pegs(500), mode, 'peg')).toBe(false)
  })
})
