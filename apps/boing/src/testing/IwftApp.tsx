import {
  ConsoleLogger,
  createContext,
  createDispatcher,
  exposeDispatcher,
  InMemoryBlobStore,
} from '@hoe/backend-kit'
import { testUserAuth } from '@hoe/test-kit/browser'
import { useEffect, useState } from 'react'

import { App } from '../App.tsx'
import { coreDestructionMapContext, inMemoryShelf } from '../maps/index.ts'
import { SeedContext } from '../pages/seed.ts'
import { ShelfContext } from '../pages/shelfContext.ts'
import { appRouter } from '../server/router.ts'
import { FIRST_SEED } from './seeds.ts'
import { BOING_RELOAD_KEY, BOING_SHELF_KEY, type BoingShelfHook } from './shelfProtocol.ts'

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

const { shelf, storage } = inMemoryShelf(coreDestructionMapContext)
const hook: BoingShelfHook = { shelf, storage }
;(globalThis as unknown as Record<string, unknown>)[BOING_SHELF_KEY] = hook

function seedsFrom(first: number): () => number {
  let next = first
  return () => next++
}

export function IwftApp() {
  const [nextSeed] = useState(() => seedsFrom(FIRST_SEED))
  const [visit, setVisit] = useState(0)
  useEffect(() => {
    ;(globalThis as unknown as Record<string, unknown>)[BOING_RELOAD_KEY] = () =>
      setVisit((count) => count + 1)
  }, [])
  return (
    <ShelfContext value={shelf}>
      <SeedContext value={nextSeed}>
        <App key={visit} />
      </SeedContext>
    </ShelfContext>
  )
}
