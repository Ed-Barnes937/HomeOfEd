import { createMemoryHistory } from '@tanstack/react-router'
import { describe, expect, it } from 'vitest'

import { createAppRouter } from './router.tsx'

async function pageAt(path: string): Promise<string | undefined> {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [path] }))
  await router.load()
  return router.state.matches.at(-1)?.routeId as string | undefined
}

describe('routes', () => {
  it.each([
    ['/', '/'],
    ['/bench', '/bench'],
    ['/sheet', '/sheet'],
    ['/sound-board', '/sound-board'],
  ])('%s opens its own page', async (path, routeId) => {
    expect(await pageAt(path)).toBe(routeId)
  })
})
