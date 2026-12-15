import { expect } from '@playwright/experimental-ct-react'

import { test } from './testing/iwftTest.tsx'

test('opens on the hand-built map, with marbles appearing and falling', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  const board = await root.snapshot()
  expect(new Set(board.parts.map((part) => part.kind))).toEqual(
    new Set(['collector', 'doubler', 'dropper', 'peg', 'wall']),
  )

  await expect.poll(async () => (await root.snapshot()).marbles.length).toBeGreaterThan(0)
  const [first] = (await root.snapshot()).marbles
  await expect
    .poll(async () => (await root.snapshot()).marbles.find((m) => m.id === first!.id)?.y ?? 0)
    .toBeGreaterThan(first!.y + 5)
})
