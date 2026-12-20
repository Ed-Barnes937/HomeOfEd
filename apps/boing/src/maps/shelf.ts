import { loadMapText } from './loadMap.ts'
import { type Loading, type MapContext, type SavedMap, type Unreadable } from './savedMap.ts'
import { CURRENT_LOADING } from './upgradeSteps.ts'

export const MAP_KEY_PREFIX = 'boing.map.'
export const DEVICE_KEY = 'boing.device'

export const OWN_MAP_ROOM = 6

export interface DeviceState {
  readonly open: string | null
  readonly playedAMatch: boolean
  readonly theme: string | null
  readonly sideColours: readonly string[] | null
  readonly muted: boolean
}

export type Slot =
  | { readonly id: string; readonly map: SavedMap }
  | { readonly id: string; readonly unreadable: Unreadable }

export interface Shelf {
  slots(): Slot[]
  add(map: SavedMap): string | null
  save(id: string, map: SavedMap): boolean
  remove(id: string): void
  device(): DeviceState
  saveDevice(state: Partial<DeviceState>): boolean
}

export interface KeyValueStorage {
  readonly length: number
  key(index: number): string | null
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

const NEW_DEVICE: DeviceState = {
  open: null,
  playedAMatch: false,
  theme: null,
  sideColours: null,
  muted: false,
}

function isStrings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function mapIdOf(key: string): number | null {
  const id = key.startsWith(MAP_KEY_PREFIX) ? key.slice(MAP_KEY_PREFIX.length) : ''
  return /^\d+$/.test(id) ? Number(id) : null
}

export function createShelf(
  storage: KeyValueStorage,
  context: MapContext,
  loading: Loading = CURRENT_LOADING,
): Shelf {
  const write = (key: string, text: string) => {
    try {
      storage.setItem(key, text)
      return true
    } catch {
      return false
    }
  }

  const ids = (): number[] => {
    try {
      const found: number[] = []
      for (let at = 0; at < storage.length; at += 1) {
        const id = mapIdOf(storage.key(at) ?? '')
        if (id !== null) found.push(id)
      }
      return found.sort((a, b) => a - b)
    } catch {
      return []
    }
  }

  const slot = (id: number): Slot => {
    const key = `${MAP_KEY_PREFIX}${id}`
    let text: string | null = null
    try {
      text = storage.getItem(key)
    } catch {
      text = null
    }
    const result = loadMapText(text ?? '', context, loading)
    if (!result.ok) return { id: String(id), unreadable: result.reason }
    if (result.upgraded) write(key, JSON.stringify(result.map))
    return { id: String(id), map: result.map }
  }

  const storedDevice = (): Record<string, unknown> | null => {
    try {
      const raw: unknown = JSON.parse(storage.getItem(DEVICE_KEY) ?? 'null')
      return typeof raw === 'object' && raw !== null && !Array.isArray(raw)
        ? (raw as Record<string, unknown>)
        : null
    } catch {
      return null
    }
  }

  return {
    slots: () => ids().map(slot),
    add(map) {
      const taken = ids()
      if (taken.length >= OWN_MAP_ROOM) return null
      const id = Math.max(0, ...taken) + 1
      return write(`${MAP_KEY_PREFIX}${id}`, JSON.stringify(map)) ? String(id) : null
    },
    save: (id, map) => write(`${MAP_KEY_PREFIX}${id}`, JSON.stringify(map)),
    remove(id) {
      try {
        storage.removeItem(`${MAP_KEY_PREFIX}${id}`)
      } catch {
        return
      }
    },
    device() {
      const raw = storedDevice()
      if (raw === null) return NEW_DEVICE
      const { open, playedAMatch, theme, sideColours, muted } = raw
      return {
        open: typeof open === 'string' ? open : null,
        playedAMatch: playedAMatch === true,
        theme: typeof theme === 'string' ? theme : null,
        sideColours: isStrings(sideColours) ? sideColours : null,
        muted: muted === true,
      }
    },
    saveDevice: (state) => write(DEVICE_KEY, JSON.stringify({ ...storedDevice(), ...state })),
  }
}

export interface OpenMap {
  readonly id: string | null
  readonly map: SavedMap
}

export function openOnShelf(shelf: Shelf, starter: SavedMap): OpenMap {
  const device = shelf.device()
  const readable = shelf.slots().filter((slot): slot is Slot & { map: SavedMap } => 'map' in slot)
  const chosen = readable.find((slot) => slot.id === device.open) ?? readable[0]
  const opened = chosen ?? { id: shelf.add(starter), map: starter }
  if (opened.id !== null && opened.id !== device.open) {
    shelf.saveDevice({ ...device, open: opened.id })
  }
  return opened
}
