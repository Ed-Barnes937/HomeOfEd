import { expect } from '@playwright/experimental-ct-react'

import { test } from './testing/iwftTest.tsx'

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
