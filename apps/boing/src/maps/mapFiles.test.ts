import { describe, expect, it } from 'vitest'

import { ENGINE_CAPS } from '../engine/index.ts'
import { coreDestructionMapContext } from './coreDestructionContext.ts'
import { loadMapText } from './loadMap.ts'
import {
  MAP_FILE_MAX_BYTES,
  mapFileName,
  mapFileText,
  readMapFileText,
  takeMapFiles,
} from './mapFiles.ts'
import { inMemoryShelf } from './memoryStorage.ts'
import { CURRENT_FORMAT, type SavedMap } from './savedMap.ts'
import { OWN_MAP_ROOM } from './shelf.ts'
import { PLAIN_STARTER } from './starters.ts'

const context = coreDestructionMapContext

function pegs(count: number): SavedMap {
  return {
    format: CURRENT_FORMAT,
    mode: 'coreDestruction',
    mirrorLink: false,
    parts: Array.from({ length: count }, (_, at) => ({
      id: at + 1,
      kind: 'peg',
      x: 10 + (at % 100),
      y: 10 + Math.floor(at / 100),
      turn: 0,
      size: 0,
    })),
  }
}

function newShelf() {
  return inMemoryShelf(context).shelf
}

describe('a map file', () => {
  it('is the saved map as it is stored, and reads back to the same map', () => {
    const text = mapFileText(PLAIN_STARTER)

    expect(JSON.parse(text)).toEqual(PLAIN_STARTER)
    expect(loadMapText(text, context)).toEqual({ ok: true, upgraded: false, map: PLAIN_STARTER })
  })
})

describe('the name of a map file', () => {
  it('is the map name when it has one, else its place on the shelf', () => {
    expect(mapFileName({ ...pegs(1), name: 'Big castle' }, 2)).toBe('Big castle.json')
    expect(mapFileName({ ...pegs(1), name: '🏰 fort' }, 2)).toBe('🏰 fort.json')
    expect(mapFileName(pegs(1), 2)).toBe('boing-map-2.json')
  })

  it('leaves out what a file name cannot hold, and falls back when nothing is left', () => {
    expect(mapFileName({ ...pegs(1), name: 'a/b\\c:d*e?f"g<h>i|j' }, 3)).toBe('abcdefghij.json')
    expect(mapFileName({ ...pegs(1), name: '.hidden.' }, 3)).toBe('hidden.json')
    expect(mapFileName({ ...pegs(1), name: '../..' }, 3)).toBe('boing-map-3.json')
    expect(mapFileName({ ...pegs(1), name: '???' }, 3)).toBe('boing-map-3.json')
  })
})

describe('taking map files onto the shelf', () => {
  it('adds each readable file as a new own map and changes nothing else', () => {
    const shelf = newShelf()
    const existing = shelf.add(PLAIN_STARTER)!

    const taken = takeMapFiles(shelf, [mapFileText(pegs(3)), mapFileText(pegs(5))], context)

    expect(taken).toEqual({ added: 2, refused: 0 })
    const slots = shelf.slots()
    expect(slots.map((slot) => ('map' in slot ? slot.map.parts.length : -1))).toEqual([
      PLAIN_STARTER.parts.length,
      3,
      5,
    ])
    expect(slots[0]!.id).toBe(existing)
  })

  it.each([
    ['not json', 'nope'],
    ['empty', ''],
    ['not a map', '{"hello":1}'],
    ['a newer format', JSON.stringify({ ...pegs(1), format: CURRENT_FORMAT + 1 })],
    [
      'a part of a kind boing does not know',
      JSON.stringify({ ...pegs(1), parts: [{ id: 1, kind: 'x', x: 1, y: 1, turn: 0, size: 0 }] }),
    ],
    ['over the engine caps', mapFileText(pegs(ENGINE_CAPS.parts + 1))],
  ])('refuses a file that is %s and adds nothing', (_name, text) => {
    const shelf = newShelf()
    shelf.add(PLAIN_STARTER)
    const before = shelf.slots()

    expect(takeMapFiles(shelf, [text], context)).toEqual({ added: 0, refused: 1 })
    expect(shelf.slots()).toEqual(before)
  })

  it('accepts a file at the engine caps', () => {
    const shelf = newShelf()
    const atCaps = pegs(ENGINE_CAPS.parts)

    expect(takeMapFiles(shelf, [mapFileText(atCaps)], context)).toEqual({ added: 1, refused: 0 })
    expect(shelf.slots()).toMatchObject([{ map: { parts: atCaps.parts } }])
  })

  it('takes as many files as fit on a nearly full shelf and refuses the rest, bad ones included', () => {
    const shelf = newShelf()
    for (let made = 0; made < OWN_MAP_ROOM - 2; made++) shelf.add(pegs(1))

    const taken = takeMapFiles(
      shelf,
      [mapFileText(pegs(2)), 'junk', mapFileText(pegs(3)), mapFileText(pegs(4))],
      context,
    )

    expect(taken).toEqual({ added: 2, refused: 2 })
    expect(shelf.slots()).toHaveLength(OWN_MAP_ROOM)
  })

  it('refuses every file on a full shelf', () => {
    const shelf = newShelf()
    for (let made = 0; made < OWN_MAP_ROOM; made++) shelf.add(pegs(1))

    expect(takeMapFiles(shelf, [mapFileText(pegs(2))], context)).toEqual({ added: 0, refused: 1 })
    expect(shelf.slots()).toHaveLength(OWN_MAP_ROOM)
  })

  it('refuses a file when the device will not store it', () => {
    const { shelf, storage } = inMemoryShelf(context)
    storage.refuseWrites()

    expect(takeMapFiles(shelf, [mapFileText(pegs(2))], context)).toEqual({ added: 0, refused: 1 })
  })
})

describe('reading a map file', () => {
  function fileOf(size: number, text: () => Promise<string>) {
    return { size, text }
  }

  it('gives the text of a file within the size cap', async () => {
    const text = mapFileText(PLAIN_STARTER)

    expect(await readMapFileText(fileOf(text.length, () => Promise.resolve(text)))).toBe(text)
  })

  it('refuses a file over the cap without reading its text', async () => {
    let read = false
    const huge = fileOf(MAP_FILE_MAX_BYTES + 1, () => {
      read = true
      return Promise.resolve(mapFileText(PLAIN_STARTER))
    })

    expect(await readMapFileText(huge)).toBeNull()
    expect(read).toBe(false)
  })

  it('refuses a file whose text cannot be read', async () => {
    const unreadable = fileOf(10, () => Promise.reject(new Error('gone')))

    expect(await readMapFileText(unreadable)).toBeNull()
  })

  it('keeps the cap above the largest legal map and within a few times it', () => {
    const widest = Array.from({ length: ENGINE_CAPS.parts }, (_, at) => ({
      id: at + 1,
      kind: 'collector',
      x: 100,
      y: 100,
      turn: 11,
      size: 100,
      setting: { stopsShots: false, direction: -1 },
      twin: at + 1,
    }))
    const largest = JSON.stringify({ ...pegs(0), parts: widest }).length

    expect(MAP_FILE_MAX_BYTES).toBeGreaterThan(largest)
    expect(MAP_FILE_MAX_BYTES).toBeLessThanOrEqual(largest * 2)
  })
})
