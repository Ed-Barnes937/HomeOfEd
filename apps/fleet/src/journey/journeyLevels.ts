import type { Level } from '../game/game.ts'
import { levels } from '../game/levels.ts'

export const TEST_LEVELS_KEY = '__fleetTestLevels'

export function journeyLevels(): readonly Level[] {
  return (globalThis as unknown as Record<string, Level[] | undefined>)[TEST_LEVELS_KEY] ?? levels
}
