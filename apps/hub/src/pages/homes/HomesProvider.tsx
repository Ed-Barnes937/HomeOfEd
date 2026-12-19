import { createContext, use } from 'react'

import { HOMES, type HomeEntry } from './homes.ts'

const HomesContext = createContext<readonly HomeEntry[]>(HOMES)

export const HomesProvider = HomesContext.Provider

export function useHomes(): readonly HomeEntry[] {
  return use(HomesContext)
}
