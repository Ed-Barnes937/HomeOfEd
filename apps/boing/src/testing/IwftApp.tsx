import {
  ConsoleLogger,
  createContext,
  createDispatcher,
  exposeDispatcher,
  InMemoryBlobStore,
} from '@hoe/backend-kit'
import { testUserAuth } from '@hoe/test-kit/browser'
import { useState } from 'react'

import { App } from '../App.tsx'
import { SeedContext } from '../pages/seed.ts'
import { appRouter } from '../server/router.ts'
import { FIRST_SEED } from './seeds.ts'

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

function seedsFrom(first: number): () => number {
  let next = first
  return () => next++
}

export function IwftApp() {
  const [nextSeed] = useState(() => seedsFrom(FIRST_SEED))
  return (
    <SeedContext value={nextSeed}>
      <App />
    </SeedContext>
  )
}
