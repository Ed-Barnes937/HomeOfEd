import { describe, expect, it } from 'vitest'

import { coreDestructionMapContext } from './coreDestructionContext.ts'
import { CURRENT_FORMAT, inMemoryShelf, openOnShelf, type SavedMap } from './index.ts'

const context = coreDestructionMapContext
const NEW_DEVICE = { open: null, playedAMatch: false, theme: null, sideColours: null, muted: false }

function mapOf(...ids: number[]): SavedMap {
  return {
    format: CURRENT_FORMAT,
    mode: 'coreDestruction',
    mirrorLink: false,
    parts: ids.map((id) => ({ id, kind: 'peg', x: id, y: 5, turn: 0, size: 0 })),
  }
}

describe('the shelf', () => {
  it('keeps each map as its own localStorage entry and reads them back in order', () => {
    const { shelf, storage } = inMemoryShelf(context)

    const first = shelf.add(mapOf(1))
    const second = shelf.add(mapOf(2))

    expect(storage.keys().filter((key) => key.startsWith('boing.map.'))).toHaveLength(2)
    expect(shelf.slots()).toEqual([
      { id: first, map: mapOf(1) },
      { id: second, map: mapOf(2) },
    ])
  })

  it('saves over a slot and removes one', () => {
    const { shelf } = inMemoryShelf(context)
    const id = shelf.add(mapOf(1))!

    shelf.save(id, mapOf(1, 2))
    expect(shelf.slots()).toEqual([{ id, map: mapOf(1, 2) }])

    shelf.remove(id)
    expect(shelf.slots()).toEqual([])
  })

  it('never reuses the id of a slot that is unreadable', () => {
    const { shelf, storage } = inMemoryShelf(context)
    storage.setItem('boing.map.5', 'junk')

    expect(shelf.add(mapOf(2))).not.toBe('5')
  })

  it('keeps a damaged or newer map in storage, in its slot, off the readable maps', () => {
    const { shelf, storage } = inMemoryShelf(context)
    const good = shelf.add(mapOf(1))!
    storage.setItem('boing.map.7', '{"format":')
    storage.setItem('boing.map.8', JSON.stringify({ ...mapOf(1), format: CURRENT_FORMAT + 1 }))

    expect(shelf.slots()).toEqual([
      { id: good, map: mapOf(1) },
      { id: '7', unreadable: 'damaged' },
      { id: '8', unreadable: 'newer' },
    ])
    expect(storage.getItem('boing.map.7')).toBe('{"format":')
    expect(storage.getItem('boing.map.8')).toContain(`"format":${CURRENT_FORMAT + 1}`)
  })

  it('has room for six maps, counting unreadable ones, and refuses a seventh without dropping any', () => {
    const { shelf, storage } = inMemoryShelf(context)
    storage.setItem('boing.map.1', 'junk')
    const added = [2, 3, 4, 5, 6].map((id) => shelf.add(mapOf(id)))

    expect(added).not.toContain(null)
    expect(shelf.add(mapOf(7))).toBeNull()
    expect(shelf.slots().map((slot) => slot.id)).toEqual(['1', ...added])

    shelf.remove(added[0]!)
    expect(shelf.add(mapOf(7))).not.toBeNull()
  })

  it('does not throw when the storage refuses a write, and says so', () => {
    const { shelf, storage } = inMemoryShelf(context)
    const id = shelf.add(mapOf(1))!
    storage.refuseWrites()

    expect(shelf.save(id, mapOf(2))).toBe(false)
    expect(shelf.add(mapOf(3))).toBeNull()
    expect(shelf.saveDevice({ open: id, playedAMatch: true })).toBe(false)
  })
})

describe('device state', () => {
  it('starts with no open map, no match played, and no theme or side colours chosen', () => {
    expect(inMemoryShelf(context).shelf.device()).toEqual(NEW_DEVICE)
  })

  it('keeps which map is open and whether a match has been played', () => {
    const { shelf, storage } = inMemoryShelf(context)

    shelf.saveDevice({ open: '3', playedAMatch: true })

    expect(shelf.device()).toEqual({ ...NEW_DEVICE, open: '3', playedAMatch: true })
    expect(storage.keys()).toContain('boing.device')
  })

  it('keeps the chosen theme and side colours', () => {
    const { shelf } = inMemoryShelf(context)

    shelf.saveDevice({ ...shelf.device(), theme: 'toy box', sideColours: ['blue', 'orange'] })

    expect(shelf.device()).toMatchObject({ theme: 'toy box', sideColours: ['blue', 'orange'] })
  })

  it('keeps whether sound is muted, on at first open, beside the colours and theme', () => {
    const { shelf } = inMemoryShelf(context)
    expect(shelf.device().muted).toBe(false)

    shelf.saveDevice({ theme: 'toy box', sideColours: ['blue', 'orange'] })
    shelf.saveDevice({ muted: true })

    expect(shelf.device()).toMatchObject({
      muted: true,
      theme: 'toy box',
      sideColours: ['blue', 'orange'],
    })
  })

  it('loads unknown fields, missing fields and wrong types as defaults and never throws', () => {
    const { shelf, storage } = inMemoryShelf(context)

    storage.setItem('boing.device', JSON.stringify({ open: '2', sunset: true, mute: true }))
    expect(shelf.device()).toEqual({ ...NEW_DEVICE, open: '2' })

    storage.setItem(
      'boing.device',
      JSON.stringify({ open: 4, playedAMatch: 'yes', theme: 7, sideColours: ['blue', 3] }),
    )
    expect(shelf.device()).toEqual(NEW_DEVICE)

    storage.setItem('boing.device', 'not json')
    expect(shelf.device()).toEqual(NEW_DEVICE)
  })

  it('keeps fields it does not understand when it writes the device state', () => {
    const { shelf, storage } = inMemoryShelf(context)
    storage.setItem('boing.device', JSON.stringify({ open: '2', theme: 'sunset', mute: true }))

    shelf.saveDevice({ open: '3', playedAMatch: true })

    expect(JSON.parse(storage.getItem('boing.device')!)).toEqual({
      open: '3',
      playedAMatch: true,
      theme: 'sunset',
      mute: true,
    })
  })
})

describe('opening a map', () => {
  it('copies the starter into a new slot on first open and remembers it as open', () => {
    const { shelf } = inMemoryShelf(context)

    const opened = openOnShelf(shelf, mapOf(1, 2))

    expect(opened.map).toEqual(mapOf(1, 2))
    expect(shelf.slots()).toEqual([{ id: opened.id, map: mapOf(1, 2) }])
    expect(shelf.device().open).toBe(opened.id)
  })

  it('reopens the map that was open, as it was saved', () => {
    const { shelf } = inMemoryShelf(context)
    const first = openOnShelf(shelf, mapOf(1))
    shelf.save(first.id!, mapOf(1, 2, 3))

    expect(openOnShelf(shelf, mapOf(9))).toEqual({ id: first.id, map: mapOf(1, 2, 3) })
    expect(shelf.slots()).toHaveLength(1)
  })

  it('falls back to the first readable map when the open one is gone or unreadable', () => {
    const { shelf, storage } = inMemoryShelf(context)
    storage.setItem('boing.map.1', 'junk')
    const good = shelf.add(mapOf(4))!
    shelf.saveDevice({ open: '1', playedAMatch: false, muted: false })

    expect(openOnShelf(shelf, mapOf(9)).id).toBe(good)
    shelf.saveDevice({ open: '42', playedAMatch: false, muted: false })
    expect(openOnShelf(shelf, mapOf(9)).id).toBe(good)
    expect(storage.getItem('boing.map.1')).toBe('junk')
  })

  it('starts a new map from the starter when nothing on the shelf can be read', () => {
    const { shelf, storage } = inMemoryShelf(context)
    storage.setItem('boing.map.1', 'junk')

    const opened = openOnShelf(shelf, mapOf(7))

    expect(opened.map).toEqual(mapOf(7))
    expect(opened.id).not.toBe('1')
    expect(storage.getItem('boing.map.1')).toBe('junk')
  })

  it('opens on the starter and does not crash when storage cannot be written', () => {
    const { shelf, storage } = inMemoryShelf(context)
    storage.refuseWrites()

    expect(openOnShelf(shelf, mapOf(7)).map).toEqual(mapOf(7))
  })
})

describe('upgrading on the shelf', () => {
  it('saves back a map that loading upgraded', () => {
    const { shelf, storage } = inMemoryShelf(context, {
      loading: { current: 2, steps: { 1: (map) => ({ ...map, mirrorLink: false }) } },
      seed: { 'boing.map.1': JSON.stringify({ format: 1, mode: 'coreDestruction', parts: [] }) },
    })

    expect(shelf.slots()).toEqual([
      { id: '1', map: { format: 2, mode: 'coreDestruction', mirrorLink: false, parts: [] } },
    ])
    expect(JSON.parse(storage.getItem('boing.map.1')!)).toMatchObject({ format: 2 })
  })
})
