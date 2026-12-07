import { createContext } from 'react'

import { level1 } from '../game/levels.ts'

export const LEVEL_KEY = '__fleetLevel'

export const LevelContext = createContext(level1)
