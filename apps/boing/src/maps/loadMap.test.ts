import { describe, expect, it } from 'vitest'

import { ENGINE_CAPS } from '../engine/index.ts'
import { coreDestructionMapContext } from './coreDestructionContext.ts'
import { CURRENT_FORMAT, loadMap, loadMapText, type SavedMap } from './index.ts'

const context = coreDestructionMapContext

function mapOf(parts: unknown, extra: Record<string, unknown> = {}) {
  return { format: CURRENT_FORMAT, mode: 'coreDestruction', mirrorLink: false, parts, ...extra }
}

function part(id: number, extra: Record<string, unknown> = {}) {
  return { id, kind: 'peg', x: 10, y: 10, turn: 0, size: 0, ...extra }
}

function loaded(raw: unknown): SavedMap {
  const result = loadMap(raw, context)
  if (!result.ok) throw new Error(`expected a readable map, got ${result.reason}`)
  return result.map
}

describe('the bounds on turn and size', () => {
  it('keeps the edges: turn 0 and 23, and the shortest and longest each kind allows', () => {
    const raw = mapOf([
      part(1, { turn: 23 }),
      part(2, { kind: 'wall', x: 20, size: 72 }),
      part(3, { kind: 'wall', x: 30, size: 4 }),
      part(4, { kind: 'spinner', x: 40, size: 6 }),
      part(5, { kind: 'spinner', x: 50, size: 24 }),
      part(6, { kind: 'collector', x: 60, size: 8 }),
      part(7, { kind: 'collector', x: 70, size: 32 }),
      part(8, { kind: 'doubler', x: 80, size: 8 }),
      part(9, { kind: 'doubler', x: 90, size: 32 }),
    ])

    expect(loaded(raw)).toEqual(raw)
  })

  it.each([
    ['a wall', 'wall', 3, 73],
    ['a spinner', 'spinner', 5, 25],
    ['a collector', 'collector', 7, 33],
    ['a doubler', 'doubler', 7, 33],
  ])('calls %s shorter or longer than its kind allows damaged', (_name, kind, shorter, longer) => {
    for (const size of [shorter, longer]) {
      expect(loadMap(mapOf([part(1, { kind, size })]), context)).toEqual({
        ok: false,
        reason: 'damaged',
      })
    }
  })
})

describe('loading a map', () => {
  it('keeps a well-formed map exactly as it is', () => {
    const raw = mapOf([part(1), part(2, { kind: 'wall', x: 0, y: 72, turn: 5, size: 16 })], {
      mirrorLink: true,
    })

    expect(loaded(raw)).toEqual(raw)
  })

  it('keeps only what a map holds: no side, tuning, theme, colour, seed or picture', () => {
    const raw = mapOf([part(1, { side: 1, colour: 'red', health: 99 })], {
      theme: 'toyBox',
      seed: 7,
      picture: 'data:...',
      rules: { coreHealth: 1 },
    })

    expect(loaded(raw)).toEqual(mapOf([part(1)]))
  })

  it('reads a map from text, and calls text that is not a map damaged', () => {
    expect(loadMapText(JSON.stringify(mapOf([part(1)])), context)).toMatchObject({ ok: true })
    expect(loadMapText('{"format":', context)).toEqual({ ok: false, reason: 'damaged' })
    expect(loadMapText('', context)).toEqual({ ok: false, reason: 'damaged' })
  })

  it.each([
    ['null', null],
    ['a number', 4],
    ['an array', []],
    ['no format', { ...mapOf([]), format: undefined }],
    ['a fractional format', mapOf([], { format: 1.5 })],
    ['format zero', mapOf([], { format: 0 })],
    ['another mode', mapOf([], { mode: 'tag' })],
    ['no mirror link flag', mapOf([], { mirrorLink: undefined })],
    ['parts that are not a list', mapOf([], { parts: {} })],
    ['a part that is not an object', mapOf([7])],
    ['an unknown kind', mapOf([part(1, { kind: 'laser' })])],
    ['a fractional place', mapOf([part(1, { x: 10.5 })])],
    ['a place that is not a number', mapOf([part(1, { y: '10' })])],
    ['a fractional turn', mapOf([part(1, { turn: 0.5 })])],
    ['a negative size', mapOf([part(1, { size: -1 })])],
    ['a negative turn', mapOf([part(1, { turn: -1 })])],
    ['a turn of a whole circle or more', mapOf([part(1, { turn: 24 })])],
    ['a turn of 1e300', mapOf([part(1, { turn: 1e300 })])],
    ['a size of 1e300', mapOf([part(1, { kind: 'wall', size: 1e300 })])],
    ['a size on a kind that has none', mapOf([part(1, { size: 1 })])],
    ['a part left of the arena', mapOf([part(1, { x: -1 })])],
    ['a part right of the arena', mapOf([part(1, { x: 121 })])],
    ['a part above the arena', mapOf([part(1, { y: -1 })])],
    ['a part below the arena', mapOf([part(1, { y: 73 })])],
    ['two parts with one id', mapOf([part(1), part(1, { x: 20 })])],
    ['a fractional id', mapOf([part(1.5)])],
    ['a twin that is not a whole number', mapOf([part(1, { twin: 'two' })])],
  ])('calls a map with %s damaged and does not throw', (_name, raw) => {
    expect(loadMap(raw, context)).toEqual({ ok: false, reason: 'damaged' })
  })

  it('accepts a part exactly on the arena edge', () => {
    const edges = [part(1, { x: 0, y: 0 }), part(2, { x: 120, y: 72 })]

    expect(loaded(mapOf(edges)).parts).toHaveLength(2)
  })

  it('calls a map from a newer format newer, not damaged', () => {
    const raw = mapOf('who knows', { format: CURRENT_FORMAT + 1 })

    expect(loadMap(raw, context)).toEqual({ ok: false, reason: 'newer' })
  })

  it('refuses a map over the engine part cap as too big, and takes one at the cap', () => {
    const many = (count: number) => Array.from({ length: count }, (_, i) => part(i + 1))

    expect(loadMap(mapOf(many(ENGINE_CAPS.parts + 1)), context)).toEqual({
      ok: false,
      reason: 'tooBig',
    })
    expect(loaded(mapOf(many(ENGINE_CAPS.parts))).parts).toHaveLength(ENGINE_CAPS.parts)
  })

  it('keeps every part of a map over a per-side limit', () => {
    const cores = [1, 2, 3, 4, 5].map((id) => part(id, { kind: 'core', x: 10, y: id * 10 }))

    expect(loaded(mapOf(cores)).parts).toHaveLength(5)
  })
})

describe('settings in a loaded map', () => {
  it('keeps a setting the part kind allows', () => {
    const raw = mapOf([
      part(1, { kind: 'spinner', size: 12, setting: { direction: -1 } }),
      part(2, { kind: 'wall', x: 30, size: 16, setting: { stopsShots: false } }),
    ])

    expect(loaded(raw).parts.map((p) => p.setting)).toEqual([
      { direction: -1 },
      { stopsShots: false },
    ])
  })

  it.each([
    ['a spinner direction of 5', 'spinner', { direction: 5 }],
    ['a spinner direction of 0', 'spinner', { direction: 0 }],
    ['a fractional direction', 'spinner', { direction: 0.5 }],
    ['a direction that is on or off', 'spinner', { direction: true }],
    ['stops shots as a number', 'wall', { stopsShots: 1 }],
    ['stops shots as text', 'wall', { stopsShots: 'yes' }],
  ])('drops %s so the part falls back to its default', (_name, kind, setting) => {
    expect(loaded(mapOf([part(1, { kind, size: 12, setting })])).parts[0]).not.toHaveProperty(
      'setting',
    )
  })

  it('drops a setting the part kind does not have, and a setting that is not an object', () => {
    const raw = mapOf([
      part(1, { kind: 'peg', setting: { glow: 3, stopsShots: true } }),
      part(2, { kind: 'dropper', setting: { rate: 2 } }),
      part(3, { kind: 'wall', x: 30, size: 16, setting: 'fast' }),
    ])

    const parts = loaded(raw).parts
    expect(parts[0]!.setting).toEqual({ stopsShots: true })
    expect(parts[1]).not.toHaveProperty('setting')
    expect(parts[2]).not.toHaveProperty('setting')
  })
})

describe('twins in a loaded map', () => {
  it('keeps two entries that hold each other', () => {
    const raw = mapOf([part(1, { twin: 2 }), part(2, { x: 110, twin: 1 })])

    expect(loaded(raw).parts.map((p) => p.twin)).toEqual([2, 1])
  })

  it.each([
    ['points at nothing', [part(1, { twin: 9 }), part(2)]],
    ['points at itself', [part(1, { twin: 1 }), part(2)]],
    ['is not held back', [part(1, { twin: 2 }), part(2)]],
    ['is held by another', [part(1, { twin: 2 }), part(2, { twin: 3 }), part(3, { twin: 2 })]],
  ])('a twin that %s loads as a plain part', (_name, parts) => {
    const after = loaded(mapOf(parts)).parts

    expect(after[0]).not.toHaveProperty('twin')
  })

  it('moves and deletes nothing when twins disagree', () => {
    const raw = mapOf([part(1, { twin: 2 }), part(2, { x: 99, twin: 3 }), part(3, { twin: 2 })])

    const after = loaded(raw).parts

    expect(after.map((p) => ({ id: p.id, x: p.x, y: p.y }))).toEqual([
      { id: 1, x: 10, y: 10 },
      { id: 2, x: 99, y: 10 },
      { id: 3, x: 10, y: 10 },
    ])
    expect(after.filter((p) => p.twin !== undefined).map((p) => p.id)).toEqual([2, 3])
  })
})

describe('a map name', () => {
  it('keeps a name, trimmed', () => {
    expect(loaded(mapOf([part(1)], { name: '  Castle  ' }))).toEqual(
      mapOf([part(1)], { name: 'Castle' }),
    )
  })

  it('keeps a name of 24 characters, counting each emoji as one', () => {
    const longest = 'Big red castle on a hill'
    const emoji = '🏰'.repeat(24)

    expect(loaded(mapOf([], { name: longest })).name).toBe(longest)
    expect(loaded(mapOf([], { name: emoji })).name).toBe(emoji)
  })

  it('loads a blank name as no name', () => {
    expect(loaded(mapOf([], { name: '   ' }))).toEqual(mapOf([]))
  })

  it.each([
    ['a number', 7],
    ['a list', ['Castle']],
    ['25 characters', 'Big red castle on a hills'],
    ['a new line', 'Big\ncastle'],
    ['a nul character', 'Castle\u0000'],
    ['an escape character', '\u001b[31mCastle'],
  ])('calls a map whose name is %s damaged', (_name, name) => {
    expect(loadMap(mapOf([], { name }), context)).toEqual({ ok: false, reason: 'damaged' })
  })

  it('brings a map from before names forward with none, whatever stray name it carried', () => {
    const before = { format: 1, mode: 'coreDestruction', mirrorLink: true, parts: [part(1)] }

    for (const stray of [{}, { name: 'Mine' }, { name: 7 }, { name: 'x'.repeat(99) }]) {
      expect(loadMap({ ...before, ...stray }, context)).toEqual({
        ok: true,
        upgraded: true,
        map: { ...before, format: CURRENT_FORMAT },
      })
    }
  })
})

describe('upgrade steps', () => {
  const steps = {
    1: (map: Record<string, unknown>) => ({
      ...map,
      parts: (map.parts as object[]).map((p) => ({ ...p, turn: 0 })),
    }),
    2: (map: Record<string, unknown>) => ({ ...map, mirrorLink: true }),
  }
  const oldMap = {
    format: 1,
    mode: 'coreDestruction',
    parts: [{ id: 1, kind: 'peg', x: 3, y: 4, size: 0 }],
  }

  it('runs every step from the map’s format to the current one and says it upgraded', () => {
    expect(loadMap(oldMap, context, { current: 3, steps })).toEqual({
      ok: true,
      upgraded: true,
      map: {
        format: 3,
        mode: 'coreDestruction',
        mirrorLink: true,
        parts: [{ id: 1, kind: 'peg', x: 3, y: 4, turn: 0, size: 0 }],
      },
    })
  })

  it('runs only the steps still owed, and a current map is not upgraded', () => {
    const half = loadMap({ ...oldMap, format: 2, parts: [part(1)] }, context, { current: 3, steps })
    const current = loadMap({ ...mapOf([part(1)]), format: 3 }, context, { current: 3, steps })

    expect(half).toMatchObject({ ok: true, upgraded: true, map: { format: 3, mirrorLink: true } })
    expect(current).toMatchObject({ ok: true, upgraded: false })
  })

  it('calls a map damaged when a step is missing or breaks', () => {
    const broken = {
      1: () => {
        throw new Error('boom')
      },
    }

    expect(loadMap(oldMap, context, { current: 3, steps: {} })).toEqual({
      ok: false,
      reason: 'damaged',
    })
    expect(loadMap(oldMap, context, { current: 3, steps: broken })).toEqual({
      ok: false,
      reason: 'damaged',
    })
  })
})
