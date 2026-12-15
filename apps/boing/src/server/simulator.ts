import {
  ConsoleLogger,
  createContext,
  createDispatcher,
  InMemoryBlobStore,
  type Dispatch,
} from '@hoe/backend-kit'

import { appRouter } from './router.ts'

export function createSimulatorDispatch(): Promise<Dispatch> {
  return Promise.resolve(
    createDispatcher({
      router: appRouter,
      createContext: createContext<void>({
        store: undefined,
        blobs: new InMemoryBlobStore(),
        logger: new ConsoleLogger({ app: 'boing', mode: 'simulator' }),
      }),
    }),
  )
}
