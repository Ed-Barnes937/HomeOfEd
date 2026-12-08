import type { StorageLike } from '@hoe/accounts'

import type { PickMode } from '../game/pickMode.ts'

export const HINTS_KEY = 'fleet:hints'

export type HintStep = 'select' | 'pick' | 'send'
export const hintSteps: readonly HintStep[] = ['select', 'pick', 'send']

export interface HintsSave {
  isDone(mode: PickMode, step: HintStep): boolean
  finish(mode: PickMode, step: HintStep): void
}

export function openHints(storage: StorageLike | null): HintsSave {
  const done = read(storage)
  return {
    isDone: (mode, step) => done[mode].has(step),
    finish(mode, step) {
      if (done[mode].has(step)) return
      done[mode].add(step)
      try {
        storage?.setItem(
          HINTS_KEY,
          JSON.stringify({
            toggle: [...done.toggle],
            'count-up': [...done['count-up']],
          }),
        )
      } catch {
        // Refused or full storage: the session keeps its hints in memory.
      }
    },
  }
}

function read(storage: StorageLike | null): Record<PickMode, Set<HintStep>> {
  let stored: Record<string, unknown> | null
  try {
    stored = JSON.parse(storage?.getItem(HINTS_KEY) ?? 'null') as typeof stored
  } catch {
    stored = null
  }
  const steps = (mode: PickMode) => {
    const value = stored?.[mode]
    return new Set(Array.isArray(value) ? hintSteps.filter((step) => value.includes(step)) : [])
  }
  return { toggle: steps('toggle'), 'count-up': steps('count-up') }
}
