import { createTRPC } from '@hoe/backend-kit'

const t = createTRPC<void>()

export const appRouter = t.router({})

export type AppRouter = typeof appRouter
