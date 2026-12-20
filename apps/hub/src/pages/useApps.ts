import { createContext, useContext } from 'react'

import { APPS, type AppEntry } from './appRegistry.ts'

const AppsContext = createContext<readonly AppEntry[]>(APPS)

export const AppsProvider = AppsContext.Provider

export function useApps(): readonly AppEntry[] {
  return useContext(AppsContext)
}
