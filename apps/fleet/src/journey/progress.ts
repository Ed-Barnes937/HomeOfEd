import { profileStorage, type ProfileKeys, type StorageLike } from '@hoe/accounts'

import { HINTS_KEY } from '../hints/hintsSave.ts'
import { SANDBOX_KEY } from '../sandbox/sandboxSave.ts'
import { MUTE_KEY } from '../sound/mute.ts'
import { THEME_KEY } from '../themes/chosenTheme.ts'

export const PROGRESS_KEY = 'fleet:progress'
export const PROFILE_KEYS: ProfileKeys = {
  keys: [PROGRESS_KEY, MUTE_KEY, SANDBOX_KEY, HINTS_KEY, THEME_KEY],
}

export interface Progress {
  readonly finished: ReadonlySet<number>
  finish(level: number): ReadonlySet<number>
}

export function openPlayerStorage(player: string | null): StorageLike | null {
  try {
    return profileStorage(window.localStorage, player, PROFILE_KEYS)
  } catch {
    return null
  }
}

export function openProgress(storage: StorageLike | null): Progress {
  let finished: ReadonlySet<number> = read(storage)
  return {
    get finished() {
      return finished
    },
    finish(level) {
      finished = new Set([...finished, level].sort((a, b) => a - b))
      try {
        storage?.setItem(PROGRESS_KEY, JSON.stringify({ finished: [...finished] }))
      } catch {
        // Refused or full storage: the session keeps its progress in memory.
      }
      return finished
    },
  }
}

function read(storage: StorageLike | null): ReadonlySet<number> {
  try {
    const stored: unknown = JSON.parse(storage?.getItem(PROGRESS_KEY) ?? 'null')
    const levels = (stored as { finished?: unknown } | null)?.finished
    return new Set(Array.isArray(levels) ? levels.filter(Number.isInteger) : [])
  } catch {
    return new Set()
  }
}
