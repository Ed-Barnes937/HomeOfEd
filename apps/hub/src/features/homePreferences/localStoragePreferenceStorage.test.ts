import { afterEach, describe, expect, it } from 'vitest'
import { LocalStoragePreferenceStorage } from './preferenceStorage.ts'

class FakeWebStorage {
  private readonly items = new Map<string, string>()
  getItem(key: string): string | null {
    return this.items.get(key) ?? null
  }
  setItem(key: string, value: string): void {
    this.items.set(key, value)
  }
}

describe('LocalStoragePreferenceStorage', () => {
  it('reads and writes through the browser storage it wraps', () => {
    const web = new FakeWebStorage()
    const storage = new LocalStoragePreferenceStorage(web)
    storage.setItem('k', 'v')
    expect(web.getItem('k')).toBe('v')
    expect(storage.getItem('k')).toBe('v')
    expect(storage.getItem('missing')).toBeNull()
  })
})

describe('LocalStoragePreferenceStorage without browser storage', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'localStorage')
  })

  it('falls back to memory when reading globalThis.localStorage throws', () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError')
      },
    })
    const storage = new LocalStoragePreferenceStorage()
    storage.setItem('k', 'v')
    expect(storage.getItem('k')).toBe('v')
  })
})
