import type { FamilyIdentityContract } from '@hoe/accounts'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { useState } from 'react'

import {
  createDefaultFamilyClient,
  FamilyClientProvider,
} from './features/account/familyClient.tsx'
import {
  createDefaultHomePreferences,
  HomePreferencesProvider,
} from './features/homePreferences/HomePreferencesProvider.tsx'
import type { HomePreferences } from './features/homePreferences/homePreferences.ts'
import { router } from './router.tsx'

export interface AppProps {
  /** The .iwft harness injects FakeFamilyClient here; prod builds the real one. */
  familyClient?: FamilyIdentityContract
  /** The .iwft harness injects an in-memory store here; prod reads localStorage. */
  homePreferences?: HomePreferences
}

export function App({ familyClient, homePreferences }: AppProps = {}) {
  const [queryClient] = useState(() => new QueryClient())
  const [client] = useState(() => familyClient ?? createDefaultFamilyClient())
  const [preferences] = useState(() => homePreferences ?? createDefaultHomePreferences())
  return (
    <QueryClientProvider client={queryClient}>
      <FamilyClientProvider value={client}>
        <HomePreferencesProvider value={preferences}>
          <RouterProvider router={router} />
        </HomePreferencesProvider>
      </FamilyClientProvider>
    </QueryClientProvider>
  )
}
