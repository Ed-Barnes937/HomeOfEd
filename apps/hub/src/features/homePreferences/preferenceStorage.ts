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

  constructor(webStorage: PreferenceStorage = resolveBrowserStorage()) {
    this.webStorage = webStorage
  }

  getItem(key: string): string | null {
    return this.webStorage.getItem(key)
  }

  setItem(key: string, value: string): void {
    this.webStorage.setItem(key, value)
  }
}

const resolveBrowserStorage = (): PreferenceStorage => {
  try {
    return globalThis.localStorage ?? new InMemoryPreferenceStorage()
  } catch {
    return new InMemoryPreferenceStorage()
  }
}

export class SessionFallbackStorage implements PreferenceStorage {
  private readonly primary: PreferenceStorage
  private readonly session = new InMemoryPreferenceStorage()
  private writesFailed = false

  constructor(primary: PreferenceStorage) {
    this.primary = primary
  }

  getItem(key: string): string | null {
    const sessionValue = this.session.getItem(key)
    if (sessionValue !== null) return sessionValue
    try {
      return this.primary.getItem(key)
    } catch {
      return null
    }
  }

  setItem(key: string, value: string): void {
    this.session.setItem(key, value)
    if (this.writesFailed) return
    try {
      this.primary.setItem(key, value)
    } catch {
      this.writesFailed = true
    }
  }
}
