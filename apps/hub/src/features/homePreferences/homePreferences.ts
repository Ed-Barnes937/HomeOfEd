import { SessionFallbackStorage, type PreferenceStorage } from './preferenceStorage.ts'

export interface RegistryApp {
  id: string
  href: string | null
}

export const MIN_APPS_ON = 2

const HOME_KEY = 'hoe.home.chosen'
const OFF_KEY = 'hoe.home.sandboxOff'
const LAST_OPENED_KEY = 'hoe.home.lastOpened'

const parseJson = (raw: string | null): unknown => {
  if (raw === null) return undefined
  try {
    return JSON.parse(raw)
  } catch {
    return undefined
  }
}

const readIdList = (raw: string | null): string[] => {
  const parsed = parseJson(raw)
  return Array.isArray(parsed)
    ? parsed.filter((item): item is string => typeof item === 'string')
    : []
}

const readStamps = (raw: string | null): Record<string, number> => {
  const parsed = parseJson(raw)
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {}
  const stamps: Record<string, number> = {}
  for (const [id, value] of Object.entries(parsed)) {
    if (typeof value === 'number' && Number.isFinite(value)) stamps[id] = value
  }
  return stamps
}

export interface HomePreferences {
  getHome(knownHomes: readonly string[], fallback: string): string
  setHome(home: string): void
  isOn(appId: string): boolean
  setOn(appId: string, on: boolean): boolean
  stamp(appId: string, now: number): void
  lastOpened(appId: string): number | undefined
  orderByLastOpened<T extends { id: string }>(apps: readonly T[]): T[]
}

export const createHomePreferences = (options: {
  apps: readonly RegistryApp[]
  storage: PreferenceStorage
}): HomePreferences => {
  const storage = new SessionFallbackStorage(options.storage)
  const released = options.apps.filter((app) => app.href !== null).map((app) => app.id)

  const readOff = (): string[] => {
    const stored = new Set(readIdList(storage.getItem(OFF_KEY)))
    const off = released.filter((id) => stored.has(id))
    while (released.length - off.length < MIN_APPS_ON && off.length > 0) off.shift()
    return off
  }

  return {
    getHome(knownHomes, fallback) {
      const saved = storage.getItem(HOME_KEY)
      return saved !== null && knownHomes.includes(saved) ? saved : fallback
    },

    setHome(home) {
      storage.setItem(HOME_KEY, home)
    },

    isOn(appId) {
      return released.includes(appId) && !readOff().includes(appId)
    },

    setOn(appId, on) {
      if (!released.includes(appId)) return false
      const off = readOff()
      const isOff = off.includes(appId)
      if (on === !isOff) return true
      if (!on && released.length - off.length <= MIN_APPS_ON) return false
      const next = on ? off.filter((id) => id !== appId) : [...off, appId]
      storage.setItem(OFF_KEY, JSON.stringify(next))
      return true
    },

    stamp(appId, now) {
      const stamps = readStamps(storage.getItem(LAST_OPENED_KEY))
      stamps[appId] = now
      storage.setItem(LAST_OPENED_KEY, JSON.stringify(stamps))
    },

    lastOpened(appId) {
      return readStamps(storage.getItem(LAST_OPENED_KEY))[appId]
    },

    orderByLastOpened(apps) {
      const stamps = readStamps(storage.getItem(LAST_OPENED_KEY))
      const opened = apps
        .filter((app) => app.id in stamps)
        .sort((a, b) => stamps[b.id]! - stamps[a.id]!)
      return [...opened, ...apps.filter((app) => !(app.id in stamps))]
    },
  }
}
