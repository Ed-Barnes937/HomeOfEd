import { createContext, useContext } from 'react'

import type { Level } from '../game/game.ts'
import { level1 } from '../game/levels.ts'

export const LEVEL_KEY = '__fleetLevel'
export const TEST_LEVEL_KEY = '__fleetTestLevel'

export const LevelContext = createContext<Level>(level1)

export function useLevel(): Level {
  const provided = useContext(LevelContext)
  return (globalThis as unknown as Record<string, Level | undefined>)[TEST_LEVEL_KEY] ?? provided
}
