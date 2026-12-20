import { describe, expect, it } from 'vitest'
import { createHomePreferences, type RegistryApp } from './homePreferences.ts'
import { InMemoryPreferenceStorage, type PreferenceStorage } from './preferenceStorage.ts'

const apps: RegistryApp[] = [
  { id: 'silt', href: 'https://silt.homeofed.com' },
  { id: 'boop', href: 'https://boop.homeofed.com' },
  { id: 'fleet', href: 'https://fleet.homeofed.com' },
  { id: 'heig', href: null },
]

const homes = ['sandbox', 'toybox', 'console', 'cards']

const build = (
  storage: PreferenceStorage = new InMemoryPreferenceStorage(),
  registry: readonly RegistryApp[] = apps,
) => createHomePreferences({ apps: registry, storage })

class ThrowingStorage implements PreferenceStorage {
  getItem(): string | null {
    throw new Error('denied')
  }
  setItem(): void {
    throw new Error('quota')
  }
}

describe('chosen home', () => {
  it('reads the caller default when nothing is saved', () => {
    expect(build().getHome(homes, 'sandbox')).toBe('sandbox')
  })

  it('persists the choice across a new instance on the same storage', () => {
    const storage = new InMemoryPreferenceStorage()
    build(storage).setHome('console')
    expect(build(storage).getHome(homes, 'sandbox')).toBe('console')
  })

  it('reads an unknown saved id as the default', () => {
    const storage = new InMemoryPreferenceStorage()
    build(storage).setHome('retired-home')
    expect(build(storage).getHome(homes, 'sandbox')).toBe('sandbox')
  })
})

describe('sandbox toggles', () => {
  it('has every released app on by default, and a new app on by default', () => {
    const prefs = build()
    expect(prefs.isOn('silt')).toBe(true)
    expect(prefs.isOn('boop')).toBe(true)
    expect(prefs.isOn('fleet')).toBe(true)
  })

  it('switches a toggle off and persists it', () => {
    const storage = new InMemoryPreferenceStorage()
    expect(build(storage).setOn('silt', false)).toBe(true)
    expect(build(storage).isOn('silt')).toBe(false)
    expect(build(storage).isOn('boop')).toBe(true)
  })

  it('switches a toggle back on and persists it', () => {
    const storage = new InMemoryPreferenceStorage()
    const prefs = build(storage)
    prefs.setOn('silt', false)
    expect(prefs.setOn('silt', true)).toBe(true)
    expect(build(storage).isOn('silt')).toBe(true)
  })

  it('lets the third-from-last app go off, then refuses the next attempt', () => {
    const storage = new InMemoryPreferenceStorage()
    const prefs = build(storage)
    expect(prefs.setOn('silt', false)).toBe(true)
    expect(prefs.setOn('boop', false)).toBe(false)
    expect(prefs.isOn('boop')).toBe(true)
    expect(build(storage).isOn('boop')).toBe(true)
  })

  it('does not count a not-yet-released app towards the two', () => {
    const prefs = build(new InMemoryPreferenceStorage(), [
      { id: 'silt', href: 'https://silt.homeofed.com' },
      { id: 'boop', href: 'https://boop.homeofed.com' },
      { id: 'heig', href: null },
    ])
    expect(prefs.setOn('silt', false)).toBe(false)
    expect(prefs.isOn('silt')).toBe(true)
  })

  it('cannot toggle a not-yet-released app, and it reads as not on', () => {
    const prefs = build()
    expect(prefs.isOn('heig')).toBe(false)
    expect(prefs.setOn('heig', true)).toBe(false)
    expect(prefs.setOn('heig', false)).toBe(false)
  })

  it('ignores an id that is not in the registry', () => {
    const storage = new InMemoryPreferenceStorage()
    const prefs = build(storage)
    expect(prefs.isOn('gone')).toBe(false)
    expect(prefs.setOn('gone', false)).toBe(false)
    expect(prefs.isOn('silt')).toBe(true)
    expect(prefs.setOn('silt', false)).toBe(true)
  })

  it('ignores a stored off id that is no longer in the registry', () => {
    const storage = new InMemoryPreferenceStorage()
    storage.setItem('hoe.home.sandboxOff', JSON.stringify(['gone', 'silt']))
    const prefs = build(storage)
    expect(prefs.isOn('silt')).toBe(false)
    expect(prefs.setOn('boop', false)).toBe(false)
  })

  it('does not count a stored off id that is gone from the registry', () => {
    const storage = new InMemoryPreferenceStorage()
    storage.setItem('hoe.home.sandboxOff', JSON.stringify(['gone']))
    expect(build(storage).setOn('silt', false)).toBe(true)
  })

  it('reports success when setting an app to the state it already has', () => {
    const prefs = build()
    expect(prefs.setOn('silt', true)).toBe(true)
    prefs.setOn('silt', false)
    expect(prefs.setOn('silt', false)).toBe(true)
  })

  it('reads a stored set that breaks the rule as repaired, not a crash', () => {
    const storage = new InMemoryPreferenceStorage()
    storage.setItem('hoe.home.sandboxOff', JSON.stringify(['silt', 'boop', 'fleet']))
    const prefs = build(storage)
    const on = apps.filter((app) => prefs.isOn(app.id)).map((app) => app.id)
    expect(on).toEqual(['silt', 'boop'])
  })

  it('reads defaults when the stored toggles are corrupt', () => {
    const storage = new InMemoryPreferenceStorage()
    storage.setItem('hoe.home.sandboxOff', '{not json')
    const prefs = build(storage)
    expect(prefs.isOn('silt')).toBe(true)
    expect(prefs.isOn('boop')).toBe(true)
    expect(prefs.isOn('fleet')).toBe(true)
  })

  it('reads defaults when the stored toggles have the wrong shape', () => {
    const storage = new InMemoryPreferenceStorage()
    storage.setItem('hoe.home.sandboxOff', JSON.stringify({ silt: true }))
    expect(build(storage).isOn('silt')).toBe(true)
  })
})

describe('last opened', () => {
  it('orders most recently opened first, then registry order for the never opened', () => {
    const prefs = build()
    prefs.stamp('fleet', 100)
    prefs.stamp('boop', 200)
    expect(prefs.orderByLastOpened(apps).map((app) => app.id)).toEqual([
      'boop',
      'fleet',
      'silt',
      'heig',
    ])
  })

  it('keeps registry order when nothing was ever opened', () => {
    expect(
      build()
        .orderByLastOpened(apps)
        .map((app) => app.id),
    ).toEqual(['silt', 'boop', 'fleet', 'heig'])
  })

  it('reads back the time an app was stamped, and nothing for an app never stamped', () => {
    const prefs = build()
    prefs.stamp('boop', 200)
    expect(prefs.lastOpened('boop')).toBe(200)
    expect(prefs.lastOpened('silt')).toBeUndefined()
  })

  it('moves an app to the front when it is stamped again', () => {
    const prefs = build()
    prefs.stamp('silt', 100)
    prefs.stamp('boop', 200)
    prefs.stamp('silt', 300)
    expect(prefs.orderByLastOpened(apps).map((app) => app.id)).toEqual([
      'silt',
      'boop',
      'fleet',
      'heig',
    ])
  })

  it('persists across a new instance on the same storage', () => {
    const storage = new InMemoryPreferenceStorage()
    build(storage).stamp('fleet', 500)
    expect(build(storage).orderByLastOpened(apps)[0]?.id).toBe('fleet')
  })

  it('reads registry order when the stored stamps are corrupt', () => {
    const storage = new InMemoryPreferenceStorage()
    storage.setItem('hoe.home.lastOpened', 'nope')
    expect(
      build(storage)
        .orderByLastOpened(apps)
        .map((app) => app.id),
    ).toEqual(['silt', 'boop', 'fleet', 'heig'])
  })

  it('ignores stored stamps that are not numbers', () => {
    const storage = new InMemoryPreferenceStorage()
    storage.setItem('hoe.home.lastOpened', JSON.stringify({ fleet: 'yesterday', boop: 50 }))
    expect(
      build(storage)
        .orderByLastOpened(apps)
        .map((app) => app.id),
    ).toEqual(['boop', 'silt', 'fleet', 'heig'])
  })
})

describe('storage that throws', () => {
  it('keeps earlier saved values when only writes start failing', () => {
    const backing = new InMemoryPreferenceStorage()
    let full = false
    const storage: PreferenceStorage = {
      getItem: (key) => backing.getItem(key),
      setItem: (key, value) => {
        if (full) throw new Error('quota')
        backing.setItem(key, value)
      },
    }
    build(storage).setHome('console')
    full = true
    const prefs = build(storage)
    prefs.setOn('silt', false)
    expect(prefs.getHome(homes, 'sandbox')).toBe('console')
    expect(prefs.isOn('silt')).toBe(false)
  })

  it('keeps writing through to storage while it works', () => {
    const backing = new InMemoryPreferenceStorage()
    const prefs = build(backing)
    prefs.setHome('console')
    prefs.setHome('cards')
    expect(build(backing).getHome(homes, 'sandbox')).toBe('cards')
  })

  it('does not throw to the caller and keeps working for the session', () => {
    const prefs = build(new ThrowingStorage())
    expect(prefs.getHome(homes, 'sandbox')).toBe('sandbox')
    expect(() => prefs.setHome('console')).not.toThrow()
    expect(prefs.getHome(homes, 'sandbox')).toBe('console')
    expect(prefs.setOn('silt', false)).toBe(true)
    expect(prefs.isOn('silt')).toBe(false)
    expect(prefs.setOn('boop', false)).toBe(false)
    expect(() => prefs.stamp('fleet', 1)).not.toThrow()
    expect(prefs.orderByLastOpened(apps)[0]?.id).toBe('fleet')
  })
})
