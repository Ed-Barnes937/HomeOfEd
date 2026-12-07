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
import { LEVEL_KEY, LevelContext } from '../board/level.ts'
import { SeedContext } from '../board/seed.ts'
import type { Level } from '../game/game.ts'
import { level1 } from '../game/levels.ts'
import { appRouter } from '../server/router.ts'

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

export function IwftApp() {
  const chosen = (globalThis as unknown as Record<string, Level | undefined>)[LEVEL_KEY]
  return (
    <SeedContext value={fixedSeed}>
      <LevelContext value={chosen ?? level1}>
        <App />
      </LevelContext>
    </SeedContext>
  )
}
