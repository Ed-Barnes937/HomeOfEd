import type { StorageLike } from '@hoe/accounts'

export const THEME_KEY = 'fleet:theme'

export interface ChosenTheme {
  readonly id: string | null
  set(id: string): void
}

export function openChosenTheme(storage: StorageLike | null): ChosenTheme {
  let id = read(storage)
  return {
    get id() {
      return id
    },
    set(next) {
      id = next
      try {
        storage?.setItem(THEME_KEY, JSON.stringify(next))
      } catch {
        return
      }
    },
  }
}

function read(storage: StorageLike | null): string | null {
  try {
    const stored: unknown = JSON.parse(storage?.getItem(THEME_KEY) ?? 'null')
    return typeof stored === 'string' ? stored : null
  } catch {
    return null
  }
}
