export interface PreferenceStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export class InMemoryPreferenceStorage implements PreferenceStorage {
  private readonly items = new Map<string, string>()

  getItem(key: string): string | null {
    return this.items.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    this.items.set(key, value)
  }
}

export class LocalStoragePreferenceStorage implements PreferenceStorage {
  private readonly webStorage: PreferenceStorage

  constructor(webStorage: PreferenceStorage = globalThis.localStorage) {
    this.webStorage = webStorage
  }

  getItem(key: string): string | null {
    return this.webStorage.getItem(key)
  }

  setItem(key: string, value: string): void {
    this.webStorage.setItem(key, value)
  }
}

export class SessionFallbackStorage implements PreferenceStorage {
  private readonly primary: PreferenceStorage
  private readonly session = new InMemoryPreferenceStorage()
  private degraded = false

  constructor(primary: PreferenceStorage) {
    this.primary = primary
  }

  getItem(key: string): string | null {
    if (!this.degraded) {
      try {
        return this.primary.getItem(key)
      } catch {
        this.degraded = true
      }
    }
    return this.session.getItem(key)
  }

  setItem(key: string, value: string): void {
    this.session.setItem(key, value)
    if (this.degraded) return
    try {
      this.primary.setItem(key, value)
    } catch {
      this.degraded = true
    }
  }
}
