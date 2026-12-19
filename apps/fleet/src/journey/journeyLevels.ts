import type { FoeSettings } from '../game/foe.ts'
import type { Level } from '../game/game.ts'
import { levels, toughFoes } from '../game/levels.ts'

export const TEST_LEVELS_KEY = '__fleetTestLevels'

export interface TestLevels {
  levels: readonly Level[]
  toughFoes?: readonly (FoeSettings | null | undefined)[]
}

export interface JourneyLevels {
  levels: readonly Level[]
  tough: readonly (Level | undefined)[]
}

export function journeyLevels(): JourneyLevels {
  const swapped = (globalThis as unknown as Record<string, TestLevels | undefined>)[TEST_LEVELS_KEY]
  const chosen = swapped ?? { levels, toughFoes }
  return {
    levels: chosen.levels,
    tough: chosen.levels.map((level, i) => {
      const foe = chosen.toughFoes?.[i]
      return foe ? { ...level, foe } : undefined
    }),
  }
}
