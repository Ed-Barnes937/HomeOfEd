import { expect } from '@playwright/experimental-ct-react'

import { MatchResult } from './pages/MatchResult.tsx'
import { FIRST_OPEN_PAIR, sidesIn, toyBox } from './themes/index.ts'
import { test } from './testing/iwftTest.tsx'

test('a tie shows the mark in neither side colour', async ({ mount }) => {
  const result = await mount(<MatchResult winner={null} sides={sidesIn(toyBox, FIRST_OPEN_PAIR)} />)

  await expect(result).toHaveAccessibleName('A tie')
  await expect(result).toHaveText('')
  for (const colour of ['rgb(242, 140, 40)', 'rgb(31, 169, 156)']) {
    await expect(result.getByTestId('result-mark')).not.toHaveCSS('color', colour)
  }
})

test('focus stays on the run controls as Play, Pause and Reset swap buttons', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.press('Play')
  await expect(root.control('Pause')).toBeFocused()
  await root.press('Pause')
  await expect(root.control('Play')).toBeFocused()

  await root.press('Reset')
  await expect(root.control('Play')).toBeFocused()
})
