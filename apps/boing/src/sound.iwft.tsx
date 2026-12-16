import { expect } from '@playwright/experimental-ct-react'

import { MATCH_SOUNDS } from './sound/index.ts'
import { type RingButtonName } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { neon } from './themes/index.ts'

const GAP_PAST_STAMP_MS = 120
const MATCH_SOUND_NAMES: readonly string[] = MATCH_SOUNDS

test('the speaker button is on at first open and its setting is remembered on the device', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await expect(root.speaker).toBeChecked()

  await root.pressPart('Peg')
  await expect.poll(() => root.soundsPlayed()).toEqual(['click'])

  await root.speaker.click()
  await expect(root.speaker).not.toBeChecked()
  await root.pressPart('Block')
  await root.tapArena(21, 61)
  expect(await root.soundsPlayed()).toEqual(['click'])

  await root.reopen()
  await expect(root.speaker).not.toBeChecked()
  await root.pressPart('Peg')
  expect(await root.soundsPlayed()).toEqual([])

  await root.speaker.click()
  await expect(root.speaker).toBeChecked()
  await expect.poll(() => root.soundsPlayed()).toEqual(['click'])
})

test('a stamp, a refused stamp, Play and Pause each sound, and a run is heard until paused', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await expect.poll(() => root.soundsPlayed()).toEqual(['click', 'stamp'])
  await page.waitForTimeout(GAP_PAST_STAMP_MS)
  await root.tapArena(30, 50)
  await expect.poll(() => root.soundsPlayed()).toEqual(['click', 'stamp', 'stamp'])
  await page.waitForTimeout(GAP_PAST_STAMP_MS)
  await root.tapArena(30, 60)
  await expect.poll(() => root.soundsPlayed()).toEqual(['click', 'stamp', 'stamp', 'noneLeft'])

  await root.press('Play')
  await expect
    .poll(async () => (await root.soundsPlayed()).slice(4))
    .toEqual(expect.arrayContaining(['click']))
  await expect
    .poll(async () =>
      (await root.soundsPlayed()).filter((name) => MATCH_SOUND_NAMES.includes(name)),
    )
    .not.toEqual([])

  await root.press('Pause')
  const paused = await root.soundsPlayed()
  expect(paused[paused.length - 1]).toBe('click')
  await page.waitForTimeout(GAP_PAST_STAMP_MS * 4)
  expect(await root.soundsPlayed()).toEqual(paused)
})

test('the shelf button and every map button on the shelf play the shared click', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  const presses = [
    () => root.openShelf(),
    () => root.shelfMap('Plain starter').click(),
    () => root.openShelf(),
    () => root.shelfMap('Map 1').click(),
    () => root.openShelf(),
    () => root.shelfMap('New map').click(),
  ]
  for (const [at, press] of presses.entries()) {
    await page.waitForTimeout(GAP_PAST_STAMP_MS)
    await press()
    await expect.poll(async () => (await root.soundsPlayed()).length).toBe(at + 1)
  }
  expect(await root.soundsPlayed()).toEqual(presses.map(() => 'click'))
  expect(await root.ownMapIds()).toHaveLength(3)
})

test('the paintbrush, its themes and colours, and the shelf bin, keep and bin-it buttons play the shared click', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  const presses = [
    () => root.paintbrush.click(),
    () => root.themePicture('Toy box').click(),
    () => root.colourDot('Left', 'Yellow').click(),
    () => root.paintbrush.click(),
    () => root.openShelf(),
    () => root.shelfMap('Empty arena').click(),
    () => root.openShelf(),
    () => root.shelfMap('Bin map 1').click(),
    () => root.shelfMap('Keep it').click(),
    () => root.shelfMap('Bin map 1').click(),
    () => root.shelfMap('Bin it').click(),
  ]
  for (const [at, press] of presses.entries()) {
    await page.waitForTimeout(GAP_PAST_STAMP_MS)
    await press()
    await expect.poll(async () => (await root.soundsPlayed()).length).toBe(at + 1)
  }
  expect(await root.soundsPlayed()).toEqual(presses.map(() => 'click'))
  await expect(root.colourDot('Left', 'Yellow')).toHaveCount(0)
  expect(await root.ownMapIds()).toHaveLength(1)
})

test('the shelf arrows out and in play the shared click', async ({ mountApp, page }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()
  await page.waitForTimeout(GAP_PAST_STAMP_MS)
  await root.saveMapFile('Save map 1')
  await expect.poll(async () => (await root.soundsPlayed()).length).toBe(2)

  await page.waitForTimeout(GAP_PAST_STAMP_MS)
  await root.loadFiles([])
  await expect.poll(async () => (await root.soundsPlayed()).length).toBe(3)
  expect(await root.soundsPlayed()).toEqual(['click', 'click', 'click'])
})

test('a full shelf refusing a new map plays the "none left" thud', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()
  for (let made = 2; made <= 6; made++) {
    await root.shelfMap('New map').click()
    await expect.poll(() => root.ownMapIds()).toHaveLength(made)
    await root.openShelf()
  }
  const before = await root.soundsPlayed()

  await root.shelfMap('New map').click()
  await expect
    .poll(async () => (await root.soundsPlayed()).slice(before.length))
    .toEqual(['noneLeft'])
})

test('each ring button plays the shared click, a refused step plays noneLeft, and the bin plays bin', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.pressPart('Wall')
  await root.tapArena(30, 62)
  await root.pressPart('Wall')
  await root.tapArena(30, 62)
  await expect(root.ringButton('Bin')).toBeVisible()
  await page.waitForTimeout(GAP_PAST_STAMP_MS)
  const before = (await root.soundsPlayed()).length

  const presses: [RingButtonName, string][] = [
    ['Turn left', 'click'],
    ['Turn right', 'click'],
    ['Longer', 'click'],
    ['Shorter', 'click'],
    ['Stops shots', 'click'],
    ['Shorter', 'click'],
    ['Shorter', 'click'],
    ['Shorter', 'click'],
    ['Shorter', 'noneLeft'],
    ['Bin', 'bin'],
  ]
  const heard: string[] = []
  for (const [button, sound] of presses) {
    await root.pressRing(button)
    heard.push(sound)
    await expect.poll(async () => (await root.soundsPlayed()).slice(before)).toEqual(heard)
    await page.waitForTimeout(GAP_PAST_STAMP_MS)
  }
})

test('a move lands with the stamp sound; undo, clear-all and its cross click, its tick plays bin, and an empty undo plays noneLeft', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = (await root.soundsPlayed()).length
  const steps: [() => Promise<void>, string][] = [
    [() => root.dragArena({ x: 10, y: 48 }, { x: 20, y: 55 }), 'stamp'],
    [() => root.undo.click(), 'click'],
    [() => root.undo.click(), 'noneLeft'],
    [() => root.clearAll.click(), 'click'],
    [() => root.keepEverything.click(), 'click'],
    [() => root.clearAll.click(), 'click'],
    [() => root.clearEverything.click(), 'bin'],
  ]
  const heard: string[] = []
  for (const [act, sound] of steps) {
    await act()
    heard.push(sound)
    await expect.poll(async () => (await root.soundsPlayed()).slice(before)).toEqual(heard)
    await page.waitForTimeout(GAP_PAST_STAMP_MS)
  }
})

test('a hidden tab is silent and sound comes back when it is shown again', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.setTabHidden(true)
  await root.pressPart('Peg')
  expect(await root.soundsPlayed()).toEqual([])

  await root.setTabHidden(false)
  await root.pressPart('Peg')
  await expect.poll(() => root.soundsPlayed()).toEqual(['click'])
})

test("the game plays the chosen theme's sounds, and the chosen theme's again after a reopen", async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.paintbrush.click()
  await root.themePicture('Neon').check()
  await root.paintbrush.click()
  await root.pressPart('Peg')
  await expect.poll(async () => (await root.soundVoices()).at(-1)).toEqual(neon.sounds.click)

  await root.reopen()
  await root.pressPart('Block')
  await expect.poll(() => root.soundVoices()).toEqual([neon.sounds.click])
})
