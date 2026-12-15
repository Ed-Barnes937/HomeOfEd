import {
  ConsoleLogger,
  createContext,
  createDispatcher,
  exposeDispatcher,
  InMemoryBlobStore,
} from '@hoe/backend-kit'
import { testUserAuth } from '@hoe/test-kit/browser'

import { App } from '../App.tsx'
import { SeedContext } from '../pages/seed.ts'
import { appRouter } from '../server/router.ts'

exposeDispatcher(
  createDispatcher({
    router: appRouter,
    createContext: createContext<void>({
      store: undefined,
      blobs: new InMemoryBlobStore(),
      logger: new ConsoleLogger({ app: 'boing', mode: 'iwft' }),
      auth: testUserAuth,
    }),
  }),
)

const FIXED_SEED = 20261215
const fixedSeed = () => FIXED_SEED

export function IwftApp() {
  return (
    <SeedContext value={fixedSeed}>
      <App />
    </SeedContext>
  )
}
