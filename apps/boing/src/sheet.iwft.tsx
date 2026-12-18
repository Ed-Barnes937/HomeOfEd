import { expect } from '@playwright/experimental-ct-react'

import { coreDestruction } from './modes/index.ts'
import { partKindsFor } from './parts/index.ts'
import { test } from './testing/iwftTest.tsx'
import { allowedPairs, everythingDrawn, THEMES } from './themes/index.ts'

test('the sheet paints every part, state, marble and shot in every theme and pair', async ({
  mountApp,
  page,
}) => {
  test.setTimeout(240_000)
  await mountApp()
  await page.evaluate(() => {
    window.history.pushState({}, '', '/sheet')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })

  const sheet = page.getByTestId('sheet-page')
  await expect(sheet).toHaveAttribute('aria-busy', 'false', { timeout: 180_000 })

  const kinds = partKindsFor(coreDestruction())
  const expected = everythingDrawn(kinds).flatMap(({ thing, states }) =>
    states.map(({ state }) => `${thing} ${state}`),
  )
  const trayIcons = kinds.map((kind) => `tray icon ${kind.name}`)

  for (const theme of THEMES) {
    for (const [left, right] of allowedPairs()) {
      const pair = sheet.getByRole('region', { name: `${theme.name}, ${left} and ${right}` })
      const shown = await pair.locator('figcaption').allTextContents()
      expect(shown).toEqual(
        expect.arrayContaining([...expected, ...trayIcons, 'picker picture', 'map picture']),
      )
      const blank = await pair.locator('canvas').evaluateAll(
        (canvases: HTMLCanvasElement[]) =>
          canvases.filter((canvas) => {
            const { data } = canvas
              .getContext('2d')!
              .getImageData(0, 0, canvas.width, canvas.height)
            return data.every((byte, at) => at % 4 !== 3 || byte === 0)
          }).length,
      )
      expect(blank).toBe(0)
    }
  }
})
