// Browser side of the .iwft harness: pull the real backend (router + handlers)
// into the CT bundle and expose its dispatcher for the page.route trampoline.
// Module init runs once per test page.
//
// No database (ADR 0008): the harness wires the real router with NO Store - no
// PGlite, no seeding. It still wires the test-auth seam so mountApp({ user })
// exercises auth without a DB, which is exactly ADR 0008's point: auth is
// decentralised, not backed by each app's own database.
import {
  ConsoleLogger,
  createContext,
  createDispatcher,
  exposeDispatcher,
  InMemoryBlobStore,
} from '@hoe/backend-kit'
import { testUserAuth } from '@hoe/test-kit/browser'

import { App } from '../App.tsx'
import { SeedContext } from '../board/seed.ts'
import { FakeSoundDriver } from '../sound/fakeSoundDriver.ts'
import { SoundDriverContext } from '../sound/SoundContext.ts'
import { appRouter } from '../server/router.ts'
import { builtThemes } from '../themes/registry.ts'
import { ThemesContext } from '../themes/ThemesContext.ts'
import { themesForHarness } from './fixtureThemes.ts'

exposeDispatcher(
  createDispatcher({
    router: appRouter,
    createContext: createContext<void>({
      store: undefined,
      blobs: new InMemoryBlobStore(),
      logger: new ConsoleLogger({ app: 'fleet', mode: 'iwft' }),
      auth: testUserAuth,
    }),
  }),
)

const FIXED_SEED = 1
const fixedSeed = () => FIXED_SEED

export const FAKE_SOUND_KEY = '__fleetFakeSound'

function newFakeSound() {
  const driver = new FakeSoundDriver()
  ;(globalThis as unknown as Record<string, FakeSoundDriver>)[FAKE_SOUND_KEY] = driver
  return driver
}

export function IwftApp() {
  return (
    <SeedContext value={fixedSeed}>
      <SoundDriverContext value={newFakeSound}>
        <ThemesContext value={themesForHarness() ?? builtThemes}>
          <App />
        </ThemesContext>
      </SoundDriverContext>
    </SeedContext>
  )
}
