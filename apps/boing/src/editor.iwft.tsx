import { expect } from '@playwright/experimental-ct-react'

import { test } from './testing/iwftTest.tsx'

const WIGGLE = /wiggle/
const SETTLE_MS = 300

const TRAY = [
  'Dropper',
  'Collector',
  'Doubler',
  'Cannon',
  'Block',
  'Core',
  'Peg',
  'Wall',
  'Spinner',
  'Bumper',
]

test('the tray down the left shows all ten parts as pictures in two columns, with no scrolling', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await expect(root.tray.getByRole('button')).toHaveCount(TRAY.length)
  const names = await root.tray
    .getByRole('button')
    .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label')))
  expect(names).toEqual(TRAY)

  const arena = (await root.arena.boundingBox())!
  const columns = new Set<number>()
  for (const name of TRAY) {
    const part = root.trayPart(name)
    await expect(part).toBeInViewport({ ratio: 1 })
    await expect(part).toHaveText('')
    await expect(part.locator('img')).toBeAttached()
    const box = (await part.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(arena.x)
    columns.add(Math.round(box.x))
  }
  expect(columns.size).toBe(2)
})

test('tapping a tray part arms it and it wiggles; tapping it again puts it down', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const peg = root.trayPart('Peg')
  const wall = root.trayPart('Wall')

  await root.pressPart('Peg')
  await expect(peg).toHaveAttribute('aria-pressed', 'true')
  await expect(peg.locator('img')).toHaveCSS('animation-name', WIGGLE)

  await root.pressPart('Wall')
  await expect(wall).toHaveAttribute('aria-pressed', 'true')
  await expect(peg).toHaveAttribute('aria-pressed', 'false')
  await expect(peg.locator('img')).toHaveCSS('animation-name', 'none')

  await root.pressPart('Wall')
  await expect(wall).toHaveAttribute('aria-pressed', 'false')
  await expect(wall.locator('img')).toHaveCSS('animation-name', 'none')
})

test('with reduced motion an armed part is still armed but does not wiggle', async ({
  mountApp,
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.pressPart('Peg')
  await expect(root.trayPart('Peg')).toHaveAttribute('aria-pressed', 'true')
  await expect(root.trayPart('Peg').locator('img')).toHaveCSS('animation-name', 'none')
})

test('an armed part stamps on every tap of the arena, snapped to the grid, blocks to a coarser one', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.partIds()

  await root.tapArena(21.2, 61.3)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.partsSince(before)).toEqual([])

  await root.pressPart('Peg')
  await root.tapArena(21.2, 61.3)
  await root.tapArena(24.6, 50.2)
  await expect
    .poll(() => root.partsSince(before))
    .toMatchObject([
      { kind: 'peg', x: 21, y: 61 },
      { kind: 'peg', x: 25, y: 50 },
    ])
  await expect(root.trayPart('Peg')).toHaveAttribute('aria-pressed', 'true')

  await root.pressPart('Block')
  await root.tapArena(21.2, 61.3)
  await expect
    .poll(async () => (await root.partsSince(before)).filter((part) => part.kind === 'block'))
    .toMatchObject([{ kind: 'block', x: 22, y: 62 }])
})
