import {
  ConsoleLogger,
  createContext,
  createDispatcher,
  exposeDispatcher,
  InMemoryBlobStore,
} from '@hoe/backend-kit'
import { testUserAuth } from '@hoe/test-kit/browser'
import { useEffect, useMemo, useState } from 'react'

import { App } from '../App.tsx'
import { coreDestructionMapContext, inMemoryShelf } from '../maps/index.ts'
import { SeedContext } from '../pages/seed.ts'
import { ShelfContext } from '../pages/shelfContext.ts'
import { SoundContext } from '../pages/soundContext.ts'
import { ThemesContext } from '../pages/themesContext.ts'
import { appRouter } from '../server/router.ts'
import { createSoundLayer, FakeSoundOutput } from '../sound/index.ts'
import { THEMES, toyBox } from '../themes/index.ts'
import { FIRST_SEED } from './seeds.ts'
import { BOING_RELOAD_KEY, BOING_SHELF_KEY, type BoingShelfHook } from './shelfProtocol.ts'
import { BOING_SOUND_KEY, type BoingSoundHook } from './soundProtocol.ts'
import { TEST_THEME } from './testTheme.ts'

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
const shelfHook: BoingShelfHook = { shelf, storage }
;(globalThis as unknown as Record<string, unknown>)[BOING_SHELF_KEY] = shelfHook

function seedsFrom(first: number): () => number {
  let next = first
  return () => next++
}

export function IwftApp({
  withTestTheme = false,
  shelfOnDevice = false,
}: {
  withTestTheme?: boolean
  shelfOnDevice?: boolean
}) {
  const [nextSeed] = useState(() => seedsFrom(FIRST_SEED))
  const [visit, setVisit] = useState(0)
  useEffect(() => {
    ;(globalThis as unknown as Record<string, unknown>)[BOING_RELOAD_KEY] = () =>
      setVisit((count) => count + 1)
  }, [])
  const heard = useMemo(() => {
    const output = new FakeSoundOutput()
    const layer = createSoundLayer({
      output,
      sounds: toyBox.sounds,
      clock: () => performance.now(),
      random: Math.random,
    })
    return { output, layer, visit }
  }, [visit])
  const hook: BoingSoundHook = { output: heard.output }
  ;(globalThis as unknown as Record<string, unknown>)[BOING_SOUND_KEY] = hook
  return (
    <ShelfContext value={shelfOnDevice ? undefined : shelf}>
      <SoundContext value={heard.layer}>
        <SeedContext value={nextSeed}>
          <ThemesContext value={withTestTheme ? [...THEMES, TEST_THEME] : THEMES}>
            <App key={visit} />
          </ThemesContext>
        </SeedContext>
      </SoundContext>
    </ShelfContext>
  )
}
