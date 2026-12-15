import { describe, expect, it } from 'vitest'

import { ARENA, type MapPart, TURNS_PER_CIRCLE } from '../engine/index.ts'
import { coreDestruction } from '../modes/index.ts'
import { coreDestructionMapContext } from './coreDestructionContext.ts'
import { loadMap } from './loadMap.ts'
import plainFile from './starters/plain.json' with { type: 'json' }
import { EMPTY_ARENA, PLAIN_STARTER } from './starters.ts'

describe('the starters', () => {
  it.each([
    ['the plain starter', plainFile, PLAIN_STARTER],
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

  it('the plain starter gives each side one dropper, a few pegs, a collector, a cannon, a core and some blocks', () => {
    const mode = coreDestruction()
    for (const side of [0, 1]) {
      const kinds = PLAIN_STARTER.parts
        .filter((part) => mode.sideOf(part) === side)
        .map((part) => part.kind)
      const count = (kind: string) => kinds.filter((found) => found === kind).length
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

  it('the plain starter is mirrored exactly about the centre line, every part linked to its twin', () => {
    const byId = new Map(PLAIN_STARTER.parts.map((part) => [part.id, part]))
    const mirror = (part: MapPart) => ({
      kind: part.kind,
      x: ARENA.width - part.x,
      y: part.y,
      turn: (TURNS_PER_CIRCLE * 1.5 - part.turn) % TURNS_PER_CIRCLE,
      size: part.size,
    })

    expect(PLAIN_STARTER.mirrorLink).toBe(true)
    for (const part of PLAIN_STARTER.parts) {
      expect(part.x).not.toBe(ARENA.width / 2)
      const twin = byId.get(part.twin!)
      expect(twin?.twin).toBe(part.id)
      expect(twin).toMatchObject(mirror(part))
      expect(twin?.setting).toEqual(part.setting)
    }
  })
})
