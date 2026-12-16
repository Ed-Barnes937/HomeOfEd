import { describe, expect, it } from 'vitest'

import { ARENA, type MapPart, TURNS_PER_CIRCLE } from '../engine/index.ts'
import { coreDestruction } from '../modes/index.ts'
import { partKindsFor } from '../parts/index.ts'
import { coreDestructionMapContext } from './coreDestructionContext.ts'
import { loadMap } from './loadMap.ts'
import doublerLoopFile from './starters/doublerLoop.json' with { type: 'json' }
import fortressFile from './starters/fortress.json' with { type: 'json' }
import plainFile from './starters/plain.json' with { type: 'json' }
import {
  DOUBLER_LOOP_STARTER,
  EMPTY_ARENA,
  FORTRESS_STARTER,
  PLAIN_STARTER,
  STARTERS,
} from './starters.ts'

const kindsOfSide = (parts: readonly MapPart[], side: number) => {
  const mode = coreDestruction()
  const kinds = parts.filter((part) => mode.sideOf(part) === side).map((part) => part.kind)
  return {
    kinds,
    count: (kind: string) => kinds.filter((found) => found === kind).length,
  }
}

describe('the starters', () => {
  it.each([
    ['the plain starter', plainFile, PLAIN_STARTER],
    ['the doubler loop starter', doublerLoopFile, DOUBLER_LOOP_STARTER],
    ['the fortress starter', fortressFile, FORTRESS_STARTER],
    ['the empty arena', EMPTY_ARENA, EMPTY_ARENA],
  ])('%s is a saved map that loads through the same checks, unchanged', (_name, raw, starter) => {
    expect(loadMap(raw, coreDestructionMapContext)).toEqual({
      ok: true,
      upgraded: false,
      map: starter,
    })
  })

  it('the empty arena has no parts and its mirror link on', () => {
    expect(EMPTY_ARENA).toMatchObject({ mirrorLink: true, parts: [] })
  })

  it('the starters are the plain one, the doubler loop and the fortress', () => {
    expect(STARTERS).toEqual({
      plain: PLAIN_STARTER,
      doublerLoop: DOUBLER_LOOP_STARTER,
      fortress: FORTRESS_STARTER,
    })
  })

  it('the plain starter gives each side one dropper, a few pegs, a collector, a cannon, a core and some blocks', () => {
    for (const side of [0, 1]) {
      const { kinds, count } = kindsOfSide(PLAIN_STARTER.parts, side)
      expect(new Set(kinds)).toEqual(
        new Set(['dropper', 'peg', 'collector', 'cannon', 'core', 'block']),
      )
      expect([count('dropper'), count('collector'), count('cannon'), count('core')]).toEqual([
        1, 1, 1, 1,
      ])
      expect(count('peg')).toBeGreaterThanOrEqual(3)
      expect(count('block')).toBeGreaterThanOrEqual(2)
    }
  })

  it('the doubler loop starter gives each side doublers beside its one collector', () => {
    for (const side of [0, 1]) {
      const { count } = kindsOfSide(DOUBLER_LOOP_STARTER.parts, side)
      expect([count('dropper'), count('collector'), count('cannon'), count('core')]).toEqual([
        1, 1, 1, 1,
      ])
      expect(count('doubler')).toBeGreaterThanOrEqual(2)
    }
  })

  it('the fortress starter walls each core in with blocks on every side', () => {
    const blocks = FORTRESS_STARTER.parts.filter((part) => part.kind === 'block')
    const cores = FORTRESS_STARTER.parts.filter((part) => part.kind === 'core')
    expect(cores).toHaveLength(2)
    for (const core of cores) {
      const at = (dx: number, dy: number) =>
        blocks.some((block) => block.x === core.x + dx && block.y === core.y + dy)
      for (const reach of [4, 6]) {
        expect([at(reach, 0), at(-reach, 0), at(0, reach), at(0, -reach)]).toEqual([
          true,
          true,
          true,
          true,
        ])
      }
    }
  })

  it.each(Object.entries(STARTERS))(
    'the %s starter is mirrored exactly about the centre line, every part linked to its twin',
    (_name, starter) => {
      const byId = new Map(starter.parts.map((part) => [part.id, part]))
      const mirror = (part: MapPart) => ({
        kind: part.kind,
        x: ARENA.width - part.x,
        y: part.y,
        turn: (TURNS_PER_CIRCLE * 1.5 - part.turn) % TURNS_PER_CIRCLE,
        size: part.size,
      })

      expect(starter.mirrorLink).toBe(true)
      for (const part of starter.parts) {
        expect(part.x).not.toBe(ARENA.width / 2)
        const twin = byId.get(part.twin!)
        expect(twin?.twin).toBe(part.id)
        expect(twin).toMatchObject(mirror(part))
        expect(twin?.setting).toEqual(part.setting)
      }
    },
  )

  it.each([
    ['doubler loop', DOUBLER_LOOP_STARTER],
    ['fortress', FORTRESS_STARTER],
  ])(
    'the %s starter holds only what a child could build: sizes on their steps, parts on their grid, each side within its limits',
    (_name, starter) => {
      const mode = coreDestruction()
      const kinds = new Map(partKindsFor(mode).map((kind) => [kind.name, kind]))
      for (const part of starter.parts) {
        const kind = kinds.get(part.kind)!
        const grid = kind.grid ?? 1
        expect([part.x % grid, part.y % grid]).toEqual([0, 0])
        if (kind.sizes) {
          const { smallest, largest, step } = kind.sizes
          expect(part.size).toBeGreaterThanOrEqual(smallest)
          expect(part.size).toBeLessThanOrEqual(largest)
          expect((part.size - smallest) % step).toBe(0)
        }
      }
      for (const side of [0, 1]) {
        const { count } = kindsOfSide(starter.parts, side)
        for (const [kind, limit] of Object.entries(mode.limitsPerSide)) {
          expect(count(kind)).toBeLessThanOrEqual(limit)
        }
      }
    },
  )
})
