import { createContext, use } from 'react'

import { APPS } from '../../pages/appRegistry.ts'
import { createHomePreferences, type HomePreferences } from './homePreferences.ts'
import { LocalStoragePreferenceStorage } from './preferenceStorage.ts'

const HomePreferencesContext = createContext<HomePreferences | null>(null)

export const HomePreferencesProvider = HomePreferencesContext.Provider

export function useHomePreferences(): HomePreferences {
  const preferences = use(HomePreferencesContext)
  if (preferences === null) throw new Error('no home preferences in context')
  return preferences
}

export function createDefaultHomePreferences(): HomePreferences {
  return createHomePreferences({ apps: APPS, storage: new LocalStoragePreferenceStorage() })
}
