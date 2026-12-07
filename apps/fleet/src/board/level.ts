import { createContext, useContext } from 'react'

import type { Level } from '../game/game.ts'
import { level1 } from '../game/levels.ts'

export const TEST_LEVEL_KEY = '__fleetTestLevel'

export const LevelContext = createContext<Level | null>(null)

export function useLevel(): Level {
  const provided = useContext(LevelContext)
  return (
    provided ??
    (globalThis as unknown as Record<string, Level | undefined>)[TEST_LEVEL_KEY] ??
    level1
  )
}
