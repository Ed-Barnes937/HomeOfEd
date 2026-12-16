import { expect } from '@playwright/experimental-ct-react'

import { HomePagePom, type Side } from './testing/HomePagePom.ts'
import { IwftApp } from './testing/IwftApp.tsx'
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

test('the open panel sits in the tray column below the paintbrush, so the whole arena stays in view', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.paintbrush.click()

  await expect(root.paintPanel).toBeVisible()
  const panel = (await root.paintPanel.boundingBox())!
  const arena = (await root.arena.boundingBox())!
  const brush = (await root.paintbrush.boundingBox())!
  expect(panel.x + panel.width).toBeLessThanOrEqual(arena.x)
  expect(panel.y).toBeGreaterThanOrEqual(brush.y + brush.height)
})

test('the four theme pictures sit two by two across the panel', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.paintbrush.click()

  const panel = (await root.paintPanel.boundingBox())!
  const boxes = await Promise.all(
    ['Toy box', 'Neon', 'Pixels', 'Cardboard and paper'].map(
      async (theme) => (await root.themePicture(theme).boundingBox())!,
    ),
  )
  expect(new Set(boxes.map((box) => Math.round(box.x))).size).toBe(2)
  expect(new Set(boxes.map((box) => Math.round(box.y))).size).toBe(2)
  for (const box of boxes) {
    expect(box.width).toBeGreaterThan(panel.width / 3)
    expect(box.x).toBeGreaterThanOrEqual(panel.x)
    expect(box.x + box.width).toBeLessThanOrEqual(panel.x + panel.width)
    expect(box.y + box.height).toBeLessThanOrEqual(panel.y + panel.height)
  }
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

test('after the paint panel is opened and closed many times the arena still shows its picture and redraws on a colour change', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  for (let opens = 0; opens < 20; opens++) {
    await root.paintbrush.click()
    await expect(root.themePicture('Toy box')).toBeVisible()
    await root.paintbrush.click()
    await expect(root.paintPanel).toHaveCount(0)
  }

  const before = await root.arenaSignature('Left')
  await root.paintbrush.click()
  await root.colourDot('Left', 'Pink').check()

  await expect.poll(() => root.arenaSignature('Left')).not.toBe(before)
})

test('choosing a theme restyles the page furniture and recolours the shared icons', async ({
  mount,
  page,
}) => {
  await mount(<IwftApp withTestTheme />)
  const root = new HomePagePom(page)
  await root.verifyIsShown()
  const face = () =>
    root.trayPart('Core').evaluate((part) => getComputedStyle(part).backgroundColor)
  const ink = () =>
    root
      .control('Play')
      .locator('svg')
      .evaluate((icon) => getComputedStyle(icon).color)
  expect(await face()).toBe('rgb(255, 250, 240)')

  const lifts = () =>
    Promise.all(
      [
        root.trayPart('Core'),
        root.control('Play'),
        root.paintbrush,
        page.getByRole('button', { name: 'Undo' }),
      ].map((button) => button.evaluate((el) => getComputedStyle(el).boxShadow)),
    )
  for (const shadow of await lifts()) expect(shadow).toMatch(/ 0px \d+(\.\d+)?px 0px 0px$/)

  await root.paintbrush.click()
  await root.themePicture('Test').check()

  await expect.poll(face).toBe('rgb(64, 80, 96)')
  for (const shadow of await lifts()) expect(shadow).toMatch(/ 0px 0px 0px 0px$/)
  expect(await ink()).toBe('rgb(240, 224, 208)')
  expect(
    await root.paintbrush.locator('svg').evaluate((icon) => getComputedStyle(icon).color),
  ).toBe('rgb(45, 42, 58)')
  expect(
    await page.getByTestId('game-page').evaluate((main) => getComputedStyle(main).backgroundColor),
  ).toBe('rgb(32, 48, 64)')
  expect(await root.trayPart('Core').evaluate((part) => getComputedStyle(part).borderRadius)).toBe(
    '0px',
  )
  expect(
    await page
      .getByRole('button', { name: 'Undo' })
      .evaluate((button) => getComputedStyle(button).backgroundColor),
  ).toBe('rgb(64, 80, 96)')
  expect(
    await page
      .getByRole('button', { name: 'Mirror link' })
      .evaluate((button) => getComputedStyle(button).borderRadius),
  ).toBe('0px')
  await root.paintbrush.click()

  await root.pressPart('Wall')
  await root.tapArena(30, 62)
  await root.pressPart('Wall')
  await root.tapArena(30, 62)

  await expect(root.ringButton('Bin')).toBeVisible()
  expect(
    await root.ringButton('Bin').evaluate((button) => getComputedStyle(button).backgroundColor),
  ).toBe('rgb(64, 80, 96)')

  await root.openShelf()

  expect(await root.shelf.evaluate((shelf) => getComputedStyle(shelf).backgroundColor)).toBe(
    'rgb(96, 112, 128)',
  )
})

test('choosing each theme in the build shows the arena freshly drawn in that theme', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await expect.poll(() => root.arenaDrawsOver(30)).toBe(0)
  const toyBox = await root.arenaShown({ withoutFurniture: true })
  const seen = [toyBox]
  await root.paintbrush.click()
  await root.paintbrush.click()

  for (const theme of ['Neon', 'Pixels', 'Cardboard and paper', 'Toy box']) {
    await root.paintbrush.click()
    await root.themePicture(theme).check()
    await root.paintbrush.click()
    await expect.poll(() => root.arenaDrawsOver(30)).toBe(0)
    const shown = await root.arenaShown({ withoutFurniture: true })
    await root.redrawArena()
    expect(
      shown.equals(await root.arenaShown({ withoutFurniture: true })),
      `${theme} is not stale`,
    ).toBe(true)
    seen.push(shown)
  }

  expect(seen.at(-1)!.equals(toyBox)).toBe(true)
  expect(new Set(seen.slice(0, -1).map((shot) => shot.toString('base64'))).size).toBe(4)
})

test('pixels wiggles and shakes the page in steps where toy box moves smoothly', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.clearAll.click()
  await root.clearEverything.click()
  const play = root.control('Play')
  await play.click({ force: true })
  await expect.poll(() => root.motionEasings(play, 'shake')).toEqual(['ease-in-out'])
  await expect.poll(() => root.easingsNow(root.trayPart('Core'))).toEqual(['ease-in-out'])

  await root.paintbrush.click()
  await root.themePicture('Pixels').check()
  await root.paintbrush.click()
  await play.click({ force: true })

  await expect
    .poll(() => root.motionEasings(play, 'shake'))
    .toEqual(['ease-in-out', 'steps(2, jump-none)'])
  await expect.poll(() => root.easingsNow(root.trayPart('Core'))).toEqual(['steps(2, jump-none)'])
})

test('a dark-faced theme keeps the tick, the cross and the tray icons legible', async ({
  mount,
  page,
}) => {
  await mount(<IwftApp withTestTheme />)
  const root = new HomePagePom(page)
  await root.verifyIsShown()
  const icon = root.trayPart('Peg').locator('img')
  const plate = () => icon.evaluate((icon) => getComputedStyle(icon.parentElement!).backgroundColor)
  expect(await plate()).toBe('rgba(0, 0, 0, 0)')

  await root.paintbrush.click()
  await root.themePicture('Test').check()
  await root.paintbrush.click()

  await expect.poll(plate).toBe('rgb(16, 32, 48)')
  await root.pressPart('Peg')
  await expect.poll(() => root.easingsNow(icon)).toEqual(['ease-in-out'])
  expect(await icon.evaluate((icon) => icon.parentElement!.getAnimations().length)).toBe(0)
  await root.clearAll.click()
  for (const answer of [root.clearEverything, root.keepEverything]) {
    expect(await answer.locator('svg').evaluate((icon) => getComputedStyle(icon).color)).toBe(
      'rgb(255, 250, 240)',
    )
  }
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
