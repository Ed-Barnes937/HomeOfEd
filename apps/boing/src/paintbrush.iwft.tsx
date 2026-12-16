import { expect } from '@playwright/experimental-ct-react'

import { type HomePagePom, type Side } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'

const WHEEL = ['Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Pink', 'Red']

async function blocked(root: HomePagePom, side: Side): Promise<string[]> {
  const names: string[] = []
  for (const colour of WHEEL) {
    if (await root.colourDot(side, colour).isDisabled()) names.push(colour)
  }
  return names
}

async function fillOf(root: HomePagePom, side: Side, colour: string): Promise<string> {
  return root.colourDot(side, colour).evaluate((dot) => getComputedStyle(dot).backgroundColor)
}

test('the paintbrush opens a wordless panel: the theme picture and eight dots per side, the other side and its neighbours greyed', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await expect(root.paintPanel).toHaveCount(0)

  await root.paintbrush.click()

  await expect(root.paintPanel).toBeVisible()
  await expect(root.paintPanel).toHaveText('')
  await expect(root.paintPanel.getByRole('radiogroup', { name: 'Themes' })).toBeVisible()
  await expect(root.themePicture('Toy box')).toBeChecked()
  for (const side of ['Left', 'Right'] as const) {
    const names = await root
      .sideColours(side)
      .getByRole('radio')
      .evaluateAll((dots) => dots.map((dot) => dot.getAttribute('aria-label')))
    expect(names).toEqual(WHEEL)
  }
  await expect(root.colourDot('Left', 'Orange')).toBeChecked()
  await expect(root.colourDot('Right', 'Teal')).toBeChecked()
  expect(await blocked(root, 'Left')).toEqual(['Green', 'Teal', 'Blue'])
  expect(await blocked(root, 'Right')).toEqual(['Orange', 'Yellow', 'Red'])

  await root.paintbrush.click()
  await expect(root.paintPanel).toHaveCount(0)
})

test('choosing a colour moves the greying and recolours the arena and the tray', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const arenaBefore = {
    left: await root.arenaSignature('Left'),
    right: await root.arenaSignature('Right'),
  }
  const iconBefore = await root.trayPart('Core').locator('img').getAttribute('src')
  await root.paintbrush.click()

  await root.colourDot('Left', 'Pink').check()

  await expect(root.colourDot('Left', 'Pink')).toBeChecked()
  expect(await blocked(root, 'Right')).toEqual(['Purple', 'Pink', 'Red'])
  const pink = await fillOf(root, 'Left', 'Pink')
  const teal = await fillOf(root, 'Right', 'Teal')
  await expect
    .poll(() => root.limitDots('Core'))
    .toEqual([
      { filled: [pink, pink], hollow: 1 },
      { filled: [teal, teal], hollow: 1 },
    ])
  await expect
    .poll(() => root.trayPart('Core').locator('img').getAttribute('src'))
    .not.toBe(iconBefore)
  await expect.poll(() => root.arenaSignature('Left')).not.toBe(arenaBefore.left)
  expect(await root.arenaSignature('Right')).toBe(arenaBefore.right)
})

test('the theme and side colours are remembered on the device', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.paintbrush.click()
  await root.colourDot('Right', 'Blue').check()
  await root.colourDot('Left', 'Yellow').check()
  await expect.poll(() => root.storedSideColours()).toEqual(['yellow', 'blue'])

  await root.reopen()
  await root.paintbrush.click()

  await expect(root.colourDot('Left', 'Yellow')).toBeChecked()
  await expect(root.colourDot('Right', 'Blue')).toBeChecked()
  await expect(root.themePicture('Toy box')).toBeChecked()
  const yellow = await fillOf(root, 'Left', 'Yellow')
  expect((await root.limitDots('Core'))[0]!.filled).toEqual([yellow, yellow])
})

test('a colour change leaves the map as it was, with no colour in it', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.savedMap()
  expect(before).not.toBeNull()
  await root.paintbrush.click()

  await root.colourDot('Right', 'Blue').check()
  await root.colourDot('Left', 'Yellow').check()
  await expect.poll(() => root.storedSideColours()).toEqual(['yellow', 'blue'])

  const after = await root.savedMap()
  expect(after).toEqual(before)
  expect(JSON.stringify(after)).not.toMatch(/orange|yellow|teal|blue|#[0-9a-f]{6}/i)
})

test('the paintbrush works only while building', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.paintbrush.click()

  await root.press('Play')

  await expect(root.paintPanel).toHaveCount(0)
  await expect(root.paintbrush).toBeDisabled()

  await root.press('Reset')
  await expect(root.paintbrush).toBeEnabled()
})
