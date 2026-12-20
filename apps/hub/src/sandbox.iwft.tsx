import { expect } from '@playwright/experimental-ct-react'

import { releasedApps, unreleasedApps } from './pages/appRegistry.ts'
import { wotdRoom } from './pages/homes/sandbox/slots.ts'
import { playAs } from './testing/familySession.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { POURING_PROBE, READING_PROBE } from './testing/probeToys.ts'
import { SandboxPom } from './testing/SandboxPom.ts'

const LONG_NAME = 'Bartholomew Montgomery-Fitzwilliam'
const MAGNET_COLOURS = ['#d98a5b', '#7fa99b', '#c96a58']
const WORD_WIDE = 70
const FALLBACK_BLOCKS = ['#ff6b5c', '#b78bff']
const ABOVE_THE_FLOOR = { x: 0, y: 0, width: 1440, height: 736 }
const HEIG_PHONE_SLOT_AT_844 = { x: 316, y: 684 }
const HEIG_PHONE_SLOT_AT_760 = { x: 316, y: 616 }

const SIZES = [
  { name: 'desktop', width: 1440, height: 800, floorBand: 64 },
  { name: 'phone', width: 390, height: 844, floorBand: 56 },
]

for (const { name, width, height, floorBand } of SIZES) {
  test(`every released app has a visible 44px link by its name, clear of the others, and HEIG is no link, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await HomePagePom.givenSavedHome(page, 'sandbox')
    await mountApp()
    const sandbox = new SandboxPom(page)

    await sandbox.verifyIsShown()
    for (const app of releasedApps()) await sandbox.verifyAppLink(app.name, app.href!)
    for (const app of unreleasedApps()) await sandbox.verifyComingSoonIsNotALink(app.name)
    await sandbox.verifyLabelsKeepClear()
    await sandbox.verifyLinkTargetsAtLeast(44)
    await sandbox.verifyNoSidewaysScroll()
    await sandbox.verifyOnlyPillInFloorBand('boop', floorBand)
  })

  for (const player of [null, LONG_NAME]) {
    test(`a label that wants the top-right corner keeps clear of the corner controls, ${player ? 'signed in with a long name' : 'signed out'}, on a ${name}`, async ({
      page,
      mountApp,
    }) => {
      await page.setViewportSize({ width, height })
      await HomePagePom.givenSavedHome(page, 'sandbox')
      await SandboxPom.givenToyWhoseLabelWantsTheCorner(page)
      if (player) await playAs(page, player)
      await mountApp()
      const sandbox = new SandboxPom(page)
      await sandbox.verifyIsShown()
      if (player) await sandbox.verifyPlaying(player)

      await sandbox.verifyLabelsKeepClear()
    })
  }
}

test('every released app link in the sandbox is reachable by keyboard', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.verifyIsShown()

  await sandbox.verifyReachableByKeyboard(releasedApps().map((app) => app.name))
})

test('an app added to the registry with no toy of its own gets the fallback toy and a working link', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenAppAddedToRegistry(page, {
    id: 'kite',
    name: 'Kite',
    status: 'LIVE',
    kind: 'idle',
    href: 'https://kite.homeofed.com',
    blurb: 'A kite on a long string.',
  })
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.verifyIsShown()

  await sandbox.verifyFallbackToyWithWorkingLink('Kite', 'https://kite.homeofed.com')
})

test('an app with no toy switched on mid-session does not land on another app with no toy', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  for (const { id, name } of [
    { id: 'kite', name: 'Kite' },
    { id: 'yoyo', name: 'Yoyo' },
  ])
    await HomePagePom.givenAnotherApp(page, {
      id,
      name,
      status: 'LIVE',
      kind: 'idle',
      href: `https://${id}.homeofed.com`,
      blurb: 'A toy with no sandbox toy of its own.',
    })
  await SandboxPom.givenSwitchedOff(page, ['kite'])
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.openAllToys()

  await sandbox.switchToy('Kite', true)

  await sandbox.verifyColoursApart(FALLBACK_BLOCKS, ABOVE_THE_FLOOR)
  await sandbox.verifyFallbackToyWithWorkingLink('Kite', 'https://kite.homeofed.com')
})

test('an app switched off in the store is absent from the sandbox', async ({ page, mountApp }) => {
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['fleet'])
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.verifyIsShown()

  await sandbox.verifyAppLink('boop', 'https://boop.homeofed.com')
  await sandbox.verifyAbsent('Fleet')
})

test('under reduced motion the sandbox asks for no animation frame and repaints on a theme toggle', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  const frames = await SandboxPom.countAnimationFrames(page)
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.verifyStaticAndPainted()
  await sandbox.verifyThemeToggleRepaints()
  expect(await frames()).toBe(0)
})

test('without reduced motion the sandbox keeps moving on its animation frames', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  const frames = await SandboxPom.countAnimationFrames(page)
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.verifyStageMoves()
  expect(await frames()).toBeGreaterThan(0)
})

test('the stage draws the floor band even with boop switched off', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['boop'])
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.verifyAbsent('boop')
  await sandbox.verifyFloorBandIsDrawn(64)
})

const EMPTY_SPACE = { x: 576, y: 700 }

test('a toy pressed by the pointer gets the whole drag: down, every move and up', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenProbeToys(page)
  await mountApp()
  const sandbox = new SandboxPom(page)

  const drag = await sandbox.dragProbeOntoItsLabel(READING_PROBE.id)

  await sandbox.verifyProbeGotTheWholeDrag(READING_PROBE.id, drag)
  await sandbox.verifyProbeGotNoGesture(POURING_PROBE.id)
})

test('a tap on empty space reaches the toys, and a tap on a toy pokes only that toy', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenProbeToys(page)
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.tapEmptySpace(EMPTY_SPACE)
  await sandbox.verifyProbeGotEmptyTap(POURING_PROBE.id, EMPTY_SPACE)
  await sandbox.verifyProbeGotEmptyTap(READING_PROBE.id, EMPTY_SPACE)

  await sandbox.pokeProbe(READING_PROBE.id)
  await sandbox.verifyProbePoked(READING_PROBE.id, 1)
  await sandbox.verifyProbeGotEmptyTap(POURING_PROBE.id, EMPTY_SPACE)
})

test('sand one toy pours into the shared world is felt by another toy', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenProbeToys(page)
  await SandboxPom.givenSwitchedOff(page, ['silt'])
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.tapEmptySpace(EMPTY_SPACE)

  await sandbox.verifyProbeReadSand(READING_PROBE.id, EMPTY_SPACE)
})

test('a toy keeps its state when only the stage height changes, as a phone address bar does', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenProbeToys(page)
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.pokeProbe(READING_PROBE.id)
  await sandbox.verifyProbePoked(READING_PROBE.id, 1)

  await sandbox.resizeHeight(760)
  await sandbox.verifyProbeKeptItsState(READING_PROBE.id)
  await sandbox.pokeProbe(READING_PROBE.id)

  await sandbox.verifyProbePoked(READING_PROBE.id, 2)
})

test('the "?" ring and its label follow their slot when only the stage height changes', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['silt'])
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.verifyComingSoonAt('HEIG', HEIG_PHONE_SLOT_AT_844)

  await sandbox.resizeHeight(760)

  await sandbox.verifyComingSoonAt('HEIG', HEIG_PHONE_SLOT_AT_760)
})

test('a toy is rebuilt when the stage width changes', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenProbeToys(page)
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.pokeProbe(READING_PROBE.id)
  await sandbox.verifyProbePoked(READING_PROBE.id, 1)

  await sandbox.resizeWidth(430)
  await sandbox.verifyProbeBuilt(READING_PROBE.id, 2)
  await sandbox.pokeProbe(READING_PROBE.id)

  await sandbox.verifyProbePoked(READING_PROBE.id, 1)
})

test('poking the fridge magnets tips one, under reduced motion so nothing else moves', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)
  const room = await sandbox.roomAboveLabel('fridge magnets')
  for (const colour of MAGNET_COLOURS)
    expect(await sandbox.countColour(room, [colour])).toBeGreaterThan(0)
  const before = await sandbox.roomLook(room)

  await sandbox.pokeToyIn(room)

  await expect.poll(async () => (await sandbox.roomLook(room)).checksum).not.toBe(before.checksum)
})

test('a fridge magnet dragged by the mouse lands where it is dropped', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)
  const room = await sandbox.roomAboveLabel('fridge magnets')
  const drop = { x: room.x - 100, y: room.y + 120 }
  const landing = { x: drop.x - 30, y: drop.y - 30, width: 60, height: 60 }
  expect(await sandbox.countColour(landing, MAGNET_COLOURS)).toBe(0)

  await sandbox.dragToyIn(room, drop)

  await expect.poll(() => sandbox.countColour(landing, MAGNET_COLOURS)).toBeGreaterThan(400)
})

test('poking espy leaves an ink splat beside it, under reduced motion so nothing else moves', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)
  const room = await sandbox.roomAboveLabel('espy')
  const before = await sandbox.roomLook(room)

  await sandbox.pokeToyIn(room)

  await expect
    .poll(async () => (await sandbox.roomLook(room)).painted)
    .toBeGreaterThan(before.painted)
})

test('fridge magnets and espy switched off in the store leave their rooms empty', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['fridge', 'espy'])
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.verifyIsShown()

  await sandbox.verifyAbsent('fridge magnets')
  await sandbox.verifyAbsent('espy')
  await sandbox.verifyRoomIsBlank({ x: 842, y: 76, width: 160, height: 120 })
  await sandbox.verifyRoomIsBlank({ x: 58, y: 398, width: 100, height: 100 })
})

test('poking karesansui rakes a new pattern, under reduced motion so nothing else moves', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)
  const room = await sandbox.roomAboveLabel('karesansui')
  const before = await sandbox.accentLook(room)
  expect(before.count).toBeGreaterThan(50)

  await sandbox.pokeToyIn(room)

  await expect.poll(async () => (await sandbox.accentLook(room)).checksum).not.toBe(before.checksum)
  expect((await sandbox.accentLook(room)).count).toBeGreaterThan(50)
})

test('poking the word of the day shows the next word, under reduced motion so nothing else moves', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)
  const room = await sandbox.roomAboveLabel('WOTD', { width: 200, height: 44 })
  expect(await sandbox.inkSpan(room)).toBeGreaterThan(WORD_WIDE)
  const before = await sandbox.roomLook(room)

  await sandbox.pokeToyIn(room)

  await expect.poll(async () => (await sandbox.roomLook(room)).checksum).not.toBe(before.checksum)
  expect(await sandbox.inkSpan(room)).toBeGreaterThan(WORD_WIDE)
})

for (const { name, width, height, room } of [
  { name: 'desktop', width: 1440, height: 800, room: wotdRoom(false) },
  { name: 'phone', width: 390, height: 844, room: wotdRoom(true) },
]) {
  test(`the word of the day asks if you know the meaning of its word, inside its room, and keeps asking after a poke, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await HomePagePom.givenSavedHome(page, 'sandbox')
    await SandboxPom.recordCanvasText(page)
    await mountApp()
    const sandbox = new SandboxPom(page)

    await sandbox.verifyWordOfTheDayKeepsToItsRoom(room)
    await sandbox.verifyWordOfTheDayAsks('petrichor')

    await sandbox.pokeToyIn(await sandbox.roomAboveLabel('WOTD', { width: 200, height: 44 }))

    await sandbox.verifyWordOfTheDayAsks('gossamer')
    await sandbox.verifyWordOfTheDayKeepsToItsRoom(room)
  })
}

test('karesansui and the word of the day switched off in the store leave their rooms empty', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['karesansui', 'wotd'])
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.verifyIsShown()

  await sandbox.verifyAbsent('karesansui')
  await sandbox.verifyAbsent('WOTD')
  await sandbox.verifyRoomIsBlank({ x: 1193, y: 566, width: 120, height: 120 })
  await sandbox.verifyRoomIsBlank({ x: 570, y: 518, width: 300, height: 42 })
})
