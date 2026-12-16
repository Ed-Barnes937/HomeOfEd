import { expect } from '@playwright/experimental-ct-react'

import { test } from './testing/iwftTest.tsx'

const LEFT_CANNON = { id: 9, x: 10, y: 48 }
const LEFT_CORE = { id: 10, x: 10, y: 21 }
const SHAKE = /shake/
const SETTLE_MS = 300

test('dragging a placed part moves it, snapped to the grid, and the move is saved', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.buildParts()

  await root.pressArena(LEFT_CANNON.x, LEFT_CANNON.y)
  await root.slideTo(20.3, 55.4)
  await expect
    .poll(() => root.ghost())
    .toMatchObject({ refused: false, part: { id: LEFT_CANNON.id, kind: 'cannon', x: 20, y: 55 } })
  expect(await root.buildPart(LEFT_CANNON.id)).toMatchObject({ x: 10, y: 48 })

  await root.lift()
  await expect.poll(() => root.buildPart(LEFT_CANNON.id)).toMatchObject({ x: 20, y: 55 })
  expect(await root.ghost()).toBeNull()
  await expect(root.ring).toHaveCount(0)
  expect((await root.buildParts()).length).toBe(before.length)
  await expect
    .poll(async () => (await root.savedParts()).find((part) => part.id === LEFT_CANNON.id))
    .toMatchObject({ x: 20, y: 55 })
})

test('a drag lifted off the arena leaves the part where it was', async ({ mountApp, page }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.pressArena(LEFT_CANNON.x, LEFT_CANNON.y)
  await root.slideTo(20, 48)
  await expect.poll(() => root.ghost()).toMatchObject({ part: { id: LEFT_CANNON.id } })
  await root.slideTo(-8, 48)
  await expect.poll(() => root.ghost()).toBeNull()
  await root.lift()

  await page.waitForTimeout(SETTLE_MS)
  expect(await root.buildPart(LEFT_CANNON.id)).toMatchObject({ x: 10, y: 48 })
})

test('a part on a full side still moves within its half, but cannot cross to a full half', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.pressPart('Core')
  for (const spot of [
    { x: 30, y: 40 },
    { x: 30, y: 50 },
    { x: 90, y: 40 },
    { x: 90, y: 50 },
  ]) {
    await root.tapArena(spot.x, spot.y)
  }
  await root.pressPart('Core')
  await expect
    .poll(async () => (await root.limitDots('Core')).map((row) => row.filled))
    .toEqual([[], []])

  await root.dragArena(LEFT_CORE, { x: 20, y: 25 })
  await expect.poll(() => root.buildPart(LEFT_CORE.id)).toMatchObject({ x: 20, y: 25 })

  await root.pressArena(20, 25)
  await root.slideTo(100, 25)
  await expect
    .poll(() => root.ghost())
    .toMatchObject({ refused: true, part: { id: LEFT_CORE.id, side: 1 } })
  await root.lift()
  await expect(root.trayPart('Core').locator('img')).toHaveCSS('animation-name', SHAKE)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.buildPart(LEFT_CORE.id)).toMatchObject({ x: 20, y: 25 })
})

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true })

  test('a finger drags a placed part with it riding above the fingertip, and it lands where it is shown', async ({
    mountApp,
  }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()
    root.useTouchTaps()

    await root.pressArena(LEFT_CANNON.x, LEFT_CANNON.y)
    await root.slideTo(30, 60)
    await expect.poll(() => root.ghost()).toMatchObject({ part: { id: LEFT_CANNON.id, x: 30 } })
    const ghost = (await root.ghost())!
    expect(ghost.part.y).toBeLessThan(60)

    await root.lift()
    await expect
      .poll(() => root.buildPart(LEFT_CANNON.id))
      .toMatchObject({ x: 30, y: ghost.part.y })
  })
})
