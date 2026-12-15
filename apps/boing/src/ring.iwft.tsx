import { expect } from '@playwright/experimental-ct-react'

import { test } from './testing/iwftTest.tsx'

const LEFT_WALL = { id: 12, x: 18, y: 40 }

test('tapping a placed part opens a ring around it that stays open, so three turns are three taps', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await expect(root.ring).toHaveCount(0)

  await root.tapArena(LEFT_WALL.x, LEFT_WALL.y)
  await expect(root.ringButton('Bin')).toBeVisible()
  expect(await root.ringButtonNames()).toEqual([
    'Turn left',
    'Turn right',
    'Longer',
    'Shorter',
    'Stops shots',
    'Bin',
  ])
  await expect(root.ring).toHaveText('')

  await root.pressRing('Turn right', 3)
  await expect.poll(() => root.buildPart(LEFT_WALL.id)).toMatchObject({ turn: 8 })
  await expect(root.ringButton('Bin')).toBeVisible()
  await expect
    .poll(async () => (await root.savedParts()).find((part) => part.id === 12))
    .toMatchObject({
      turn: 8,
    })
})
