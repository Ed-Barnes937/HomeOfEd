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
import { HomesProvider } from './pages/homes/HomesProvider.tsx'
import { HOMES, type HomeEntry } from './pages/homes/homes.ts'
import { router } from './router.tsx'

export interface AppProps {
  /** The .iwft harness injects FakeFamilyClient here; prod builds the real one. */
  familyClient?: FamilyIdentityContract
  /** The .iwft harness injects an in-memory store here; prod reads localStorage. */
  homePreferences?: HomePreferences
  /** The .iwft harness registers stand-in homes here; prod uses the registry. */
  homes?: readonly HomeEntry[]
}

export function App({ familyClient, homePreferences, homes }: AppProps = {}) {
  const [queryClient] = useState(() => new QueryClient())
  const [client] = useState(() => familyClient ?? createDefaultFamilyClient())
  const [preferences] = useState(() => homePreferences ?? createDefaultHomePreferences())
  return (
    <QueryClientProvider client={queryClient}>
      <FamilyClientProvider value={client}>
        <HomePreferencesProvider value={preferences}>
          <HomesProvider value={homes ?? HOMES}>
            <RouterProvider router={router} />
          </HomesProvider>
        </HomePreferencesProvider>
      </FamilyClientProvider>
    </QueryClientProvider>
  )
}
