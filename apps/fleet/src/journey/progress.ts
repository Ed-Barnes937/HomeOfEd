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
  readonly toughFinished: ReadonlySet<number>
  finish(level: number): ReadonlySet<number>
  finishTough(level: number): ReadonlySet<number>
}

export function openPlayerStorage(player: string | null): StorageLike | null {
  try {
    return profileStorage(window.localStorage, player, PROFILE_KEYS)
  } catch {
    return null
  }
}

export function openProgress(storage: StorageLike | null): Progress {
  const stored = read(storage)
  let finished = levelsIn(stored?.finished)
  let toughFinished = levelsIn(stored?.tough)
  const save = () => {
    try {
      storage?.setItem(
        PROGRESS_KEY,
        JSON.stringify({ finished: [...finished], tough: [...toughFinished] }),
      )
    } catch {
      // Refused or full storage: the session keeps its progress in memory.
    }
  }
  return {
    get finished() {
      return finished
    },
    get toughFinished() {
      return toughFinished
    },
    finish(level) {
      finished = withLevel(finished, level)
      save()
      return finished
    },
    finishTough(level) {
      toughFinished = withLevel(toughFinished, level)
      save()
      return toughFinished
    },
  }
}

type StoredProgress = { finished?: unknown; tough?: unknown } | null

const withLevel = (levels: ReadonlySet<number>, level: number): ReadonlySet<number> =>
  new Set([...levels, level].sort((a, b) => a - b))

const levelsIn = (stored: unknown): ReadonlySet<number> =>
  new Set(Array.isArray(stored) ? stored.filter(Number.isInteger) : [])

function read(storage: StorageLike | null): StoredProgress {
  try {
    return JSON.parse(storage?.getItem(PROGRESS_KEY) ?? 'null') as StoredProgress
  } catch {
    return null
  }
}
