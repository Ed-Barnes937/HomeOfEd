import type { StorageLike } from '@hoe/accounts'

export const MUTE_KEY = 'fleet:mute'

export interface Mute {
  readonly muted: boolean
  set(muted: boolean): void
}

export function openMute(storage: StorageLike | null): Mute {
  let muted = read(storage)
  return {
    get muted() {
      return muted
    },
    set(next) {
      muted = next
      try {
        storage?.setItem(MUTE_KEY, JSON.stringify(next))
      } catch {
        // Refused or full storage: the session keeps its choice in memory.
      }
    },
  }
}

function read(storage: StorageLike | null): boolean {
  try {
    return storage?.getItem(MUTE_KEY) === 'true'
  } catch {
    return false
  }
}
