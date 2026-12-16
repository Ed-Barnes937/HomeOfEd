import { expect } from '@playwright/experimental-ct-react'

import { PLAIN_STARTER } from './maps/index.ts'
import { test } from './testing/iwftTest.tsx'

test('the first open starts as a saved copy of the plain starter', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  const starterIds = PLAIN_STARTER.parts.map((part) => part.id).sort((a, b) => a - b)
  expect([...(await root.partIds())].sort((a, b) => a - b)).toEqual(starterIds)
  await expect.poll(() => root.savedParts()).toEqual(PLAIN_STARTER.parts)
})

test('every editor change is saved as it is made', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  const before = await root.partIds()
  const added = async () => (await root.savedParts()).filter((part) => !before.has(part.id))

  await root.pressPart('Peg')
  await root.tapArena(21, 61)
  await expect.poll(added).toMatchObject([{ kind: 'peg', x: 21, y: 61 }])

  await root.tapArena(25, 50)
  await expect.poll(added).toMatchObject([
    { kind: 'peg', x: 21, y: 61 },
    { kind: 'peg', x: 25, y: 50 },
  ])
})

test('reloading reopens the same map as it was, and building carries on from it', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  const before = await root.partIds()
  await root.pressPart('Peg')
  await root.tapArena(21, 61)
  await root.pressPart('Block')
  await root.tapArena(40, 20)
  await expect.poll(async () => (await root.partsSince(before)).length).toBe(2)
  const built = (await root.snapshot()).parts

  await root.reopen()

  await expect.poll(async () => (await root.snapshot()).parts).toEqual(built)

  await root.pressPart('Peg')
  await root.tapArena(30, 30)
  await expect
    .poll(async () => new Set((await root.snapshot()).parts.map((part) => part.id)).size)
    .toBe(built.length + 1)
})

test('a match played is remembered on the device', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  expect(await root.playedAMatch()).toBe(false)

  await root.press('Play')

  await expect.poll(() => root.playedAMatch()).toBe(true)
})
