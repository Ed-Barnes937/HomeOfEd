import { expect } from '@playwright/experimental-ct-react'

import { appDates } from './pages/appDates.ts'
import { type AppEntry, appById, releasedApps, unreleasedApps } from './pages/appRegistry.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { ToyboxPom } from './testing/ToyboxPom.ts'

const SIZES = [
  { name: 'desktop', width: 1440, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]

const kite: AppEntry = {
  id: 'kite',
  name: 'Kite',
  status: 'LIVE',
  kind: 'idle',
  href: 'https://kite.homeofed.com',
  blurb: 'A kite on a long string.',
}

test('choosing the toy box in the picker swaps it in', async ({ page, mountApp }) => {
  await HomePagePom.givenSavedHome(page, 'polish')
  const { root } = await mountApp()
  await root.verifyHomeIsShown('polish')

  await root.openHomePicker()
  await root.chooseHome('Toy box')

  await root.verifyHomeIsShown('toybox')
  await new ToyboxPom(page).verifyIsShown()
})

for (const { name, width, height } of SIZES) {
  test(`every released app has a link by its name, HEIG is no link, and toys keep clear of the corner, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await HomePagePom.givenSavedHome(page, 'toybox')
    await mountApp()
    const toybox = new ToyboxPom(page)
    await toybox.verifyIsShown()

    for (const app of releasedApps()) await toybox.verifyAppLink(app.name, app.href!)
    for (const app of unreleasedApps()) await toybox.verifyComingSoonIsNotALink(app.name)
    await toybox.verifyToysAndLabelsKeepClear()
  })
}

test('on a 390x844 phone every app label is a whole 44px target, on screen and apart from the others', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.verifyLabelTargetsWholeAndApart(releasedApps().length + unreleasedApps().length)
})

test('every released app link in the toy box is reachable by keyboard', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.verifyReachableByKeyboard(releasedApps().map((app) => app.name))
})

test('an app added to the registry with no toy of its own gets the fallback toy and a working link', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await HomePagePom.givenAnotherApp(page, kite)
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.openCardByTapping('Kite')
  await toybox.verifyCardFor(kite)
  await toybox.closeCardWithEscape()
  await toybox.verifyCardClosedAndFocusBackOn('Kite')
  await toybox.verifyFallbackToyWithWorkingLink('Kite', 'https://kite.homeofed.com')
})

test('tapping a toy opens its card with a Play link to the app, and Escape closes it and gives focus back', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.openCardByTapping('Boids')
  await toybox.verifyCardFor(appById('boids')!)
  await toybox.closeCardWithEscape()
  await toybox.verifyCardClosedAndFocusBackOn('Boids')
})

for (const { name, width, height } of SIZES) {
  test(`the card fits on screen clear of the shell corner and a tap outside it closes it, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await HomePagePom.givenSavedHome(page, 'toybox')
    await mountApp()
    const toybox = new ToyboxPom(page)
    await toybox.verifyIsShown()
    const corner = await toybox.shellCorner()

    await toybox.openCardByTapping('Silt')
    await toybox.verifyCardFitsOnScreenClearOf(corner)
    await toybox.tapOutsideTheCard()
    await toybox.verifyCardClosedAndFocusBackOn('Silt')
  })
}

test('the whole card flow works by keyboard, and each toy is named apart from its link', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  for (const app of releasedApps()) await toybox.verifyToyAndLinkNamedApart(app.name)
  await toybox.openCardByKeyboard('Boids', 'Enter')
  await toybox.verifyTabReachesPlay('Boids')
  await toybox.closeCardWithEscape()
  await toybox.verifyCardClosedAndFocusBackOn('Boids')
  await toybox.openCardByKeyboard('Silt', ' ')
  await toybox.verifyCardFor(appById('silt')!)
  await toybox.closeCardWithEscape()
  await toybox.verifyCardClosedAndFocusBackOn('Silt')
})

test("the not-yet-released app's card has no Play", async ({ page, mountApp }) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  for (const app of unreleasedApps()) {
    await toybox.openCardByTapping(app.name)
    await toybox.verifyCardFor(app)
    await toybox.closeCardWithEscape()
    await toybox.verifyCardClosedAndFocusBackOn(app.name)
  }
})

test('the card wears the New pill while the app is new', async ({ page, mountApp }) => {
  const silt = appDates('silt')
  await page.clock.setFixedTime(new Date(Date.parse(silt.deployedAt!) + 86_400_000))
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.openCardByTapping('Silt')
  await toybox.verifyCardShowsPill('New')
})

test('a tap on a toy mid-tumble finishes its tumble and opens its card', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await ToyboxPom.holdTumbleAtStart(page)
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyToysStartInTheBox(releasedApps().length)

  await toybox.tapToyMidTumble('Boids')
  await toybox.verifyToyAtRest('Boids')
})

test('dragging a toy carries it and its link along, opens no card, and Enter still opens it', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  const before = await toybox.toyPlace('Boids')
  const by = await toybox.towardsTheMiddle('Boids', 120)

  await toybox.dragToy('Boids', by)
  await toybox.verifyToyMovedBy('Boids', before, by)
  await toybox.verifyNoCard()
  await toybox.pressEnterOnToy('Boids')
  await toybox.verifyCardOpen()
})

test('a press that barely moves is a tap and opens the card', async ({ page, mountApp }) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.pressToyBarelyMoving('Boids')
  await toybox.verifyCardFor(appById('boids')!)
})

test('a thrown toy glides on past where it was let go, then rests', async ({ page, mountApp }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  const by = await toybox.towardsTheMiddle('Boids', 100)

  const released = await toybox.throwToy('Boids', by)
  await toybox.verifyToyGlidedOnPast('Boids', released, by)
  await toybox.verifyNoCard()
})

test('under reduced motion a thrown toy stops where it is let go and nothing is scheduled', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  const scheduled = await ToyboxPom.countScheduledMotion(page)
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  const before = await toybox.toyPlace('Boids')
  const by = await toybox.towardsTheMiddle('Boids', 100)

  const released = await toybox.throwToy('Boids', by)
  await toybox.verifyToyStaysAt('Boids', released)
  await toybox.verifyToyMovedBy('Boids', before, by)
  await toybox.verifyNoCard()
  expect(await scheduled()).toBe(0)
})

test('a toy dragged by mouse is let go when the mouse comes back with no button held, as after a release outside the window', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  const by = await toybox.towardsTheMiddle('Boids', 100)

  const released = await toybox.dragToyThenComeBackWithNoButtonHeld('Boids', by)
  await toybox.verifyToyStaysAt('Boids', released)
  await toybox.moveMouseOffTheToys()
  await toybox.verifyHot('Boids', false)
})

test('a toy let go on top of another stays on top, its label clear', async ({ page, mountApp }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.dragToyLabelOnto('Boids', 'Silt')
  await toybox.verifyLabelOnTop('Boids')
})

test('a held toy passes under the theme toggle, never over it', async ({ page, mountApp }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.holdToyOverThemeToggle('Boids')
  await toybox.verifyThemeToggleOnTop()
  await toybox.letGo()
})

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true })

  test('a toy dragged by a finger moves with it and opens no card', async ({ page, mountApp }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await HomePagePom.givenSavedHome(page, 'toybox')
    await mountApp()
    const toybox = new ToyboxPom(page)
    await toybox.verifyIsShown()
    const before = await toybox.toyPlace('Boids')
    const by = await toybox.towardsTheMiddle('Boids', 120)

    await toybox.dragToyByTouch('Boids', by)
    await toybox.verifyToyMovedBy('Boids', before, by)
    await toybox.verifyNoCard()
  })

  test('a toy pressed by a finger is hot while held, and not once the finger lifts', async ({
    page,
    mountApp,
  }) => {
    await HomePagePom.givenSavedHome(page, 'toybox')
    await mountApp()
    const toybox = new ToyboxPom(page)
    await toybox.verifyIsShown()
    await toybox.verifyHot('Silt', false)

    await toybox.pressToyByTouch('Silt')
    await toybox.verifyHot('Silt', true)
    await toybox.liftFinger()
    await toybox.verifyHot('Silt', false)
  })
})

test('a toy grabbed mid-tumble finishes its tumble and is carried from its resting spot', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await ToyboxPom.holdTumbleAtStart(page)
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyToysStartInTheBox(releasedApps().length)
  await toybox.pauseTumbleMidway()
  const spot = await toybox.restingSpot('Boids')
  const by = { x: 60, y: 40 }

  await toybox.dragToy('Boids', by)
  await toybox.verifyToyAtRest('Boids')
  await toybox.verifyToyCarriedFrom('Boids', spot, by)
  await toybox.verifyNoCard()
})

test('the open card runs a live preview of the app, which stops when the card closes', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  const scheduled = await ToyboxPom.countScheduledMotion(page)
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  await toybox.verifyMotionScheduledWhile(scheduled, false)

  await toybox.openCardByTapping('Boids')
  await toybox.verifyCardShowsPreview()
  await toybox.verifyMotionScheduledWhile(scheduled, true)
  await toybox.closeCardWithEscape()
  await toybox.verifyCardClosedAndFocusBackOn('Boids')
  await toybox.verifyMotionScheduledWhile(scheduled, false)
})

test('under reduced motion an open card shows a still preview and schedules nothing', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  const scheduled = await ToyboxPom.countScheduledMotion(page)
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  for (const name of ['Boids', unreleasedApps()[0]!.name]) {
    await toybox.openCardByTapping(name)
    await toybox.verifyCardShowsPreview()
    await toybox.closeCardWithEscape()
  }
  expect(await scheduled()).toBe(0)
})

test('under reduced motion the toy box starts at rest, schedules nothing and repaints on a theme toggle', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  const scheduled = await ToyboxPom.countScheduledMotion(page)
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.verifyAtRest()
  await toybox.verifyThemeToggleRepaints()
  await toybox.verifyAtRest()
  expect(await scheduled()).toBe(0)
})

test('a toy is hot while hovered or focused by keyboard, and leaving ends it', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  await toybox.verifyHot('Silt', false)

  await toybox.hoverToy('Silt')
  await toybox.verifyHot('Silt', true)
  await toybox.moveMouseOffTheToys()
  await toybox.verifyHot('Silt', false)

  await toybox.focusToyByKeyboard('boing')
  await toybox.verifyHot('boing', true)
  await toybox.tabAwayFrom('boing')
  await toybox.verifyHot('boing', false)
})

test('a toy clicked open by mouse is not hot once its card is closed by mouse and the pointer leaves', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.openCardByTapping('Silt')
  await toybox.tapOutsideTheCard()
  await toybox.verifyNoCard()
  await toybox.moveMouseOffTheToys()
  await toybox.verifyHot('Silt', false)
})

test('a hot toy’s tag grows to show its registry blurb while hovered or focused by keyboard, never while held, and its link keeps its own name', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  await toybox.verifyTagBlurbHidden('Silt')

  await toybox.hoverToy('Silt')
  await toybox.verifyTagShowsBlurb('Silt', appById('silt')!.blurb)
  await toybox.verifyToyAndLinkNamedApart('Silt')
  await toybox.moveMouseOffTheToys()
  await toybox.verifyTagBlurbHidden('Silt')

  await toybox.focusToyByKeyboard('boing')
  await toybox.verifyTagShowsBlurb('boing', appById('boing')!.blurb)
  await toybox.tabAwayFrom('boing')
  await toybox.verifyTagBlurbHidden('boing')

  const parcel = unreleasedApps()[0]!.name
  await toybox.hoverToy(parcel)
  await toybox.verifyTagShowsBlurb(parcel, 'still wrapped up')
  await toybox.moveMouseOffTheToys()

  await toybox.holdToyOverThemeToggle('Boids')
  await toybox.verifyHot('Boids', true)
  await toybox.verifyTagBlurbHidden('Boids')
  await toybox.letGo()
})

for (const { name, width, height } of SIZES) {
  test(`a hot toy’s grown tag stays on screen for the toys nearest each edge and for HEIG’s upward-growing tag dragged to the top, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await HomePagePom.givenSavedHome(page, 'toybox')
    await mountApp()
    const toybox = new ToyboxPom(page)
    await toybox.verifyIsShown()

    for (const toy of await toybox.toysNearestEachEdge()) await toybox.verifyGrownTagOnScreen(toy)

    await toybox.dragToyTagToTopEdge('HEIG')
    await toybox.tabAwayFrom('HEIG')
    await toybox.focusToyByKeyboard('HEIG')
    await toybox.verifyGrownTagInsideScreenBy('HEIG', 8)
  })
}

test.describe('on a touch phone, where nothing can hover', () => {
  test.use({ hasTouch: true, isMobile: true })

  test('a hot toy’s tag keeps its blurb hidden on a touch screen', async ({ page, mountApp }) => {
    await HomePagePom.givenSavedHome(page, 'toybox')
    await mountApp()
    const toybox = new ToyboxPom(page)
    await toybox.verifyIsShown()

    await toybox.focusToyByKeyboard('Silt')
    await toybox.verifyHot('Silt', true)
    await toybox.verifyTagBlurbHidden('Silt')
  })
})

test('on a 390x844 phone every hot toy’s grown tag is drawn above its neighbours', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  for (const toy of await toybox.toyNames()) await toybox.verifyGrownTagOnTop(toy)
})

test('hovering Silt rattles its jar, and hovering boing tips its barrel and rolls its marble, each going still after', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.hoverToy('Silt')
  await toybox.verifyPartReacts('Silt', 'jar')
  await toybox.verifyPartStill('Silt', 'jar')

  await toybox.hoverToy('boing')
  await toybox.verifyPartReacts('boing', 'barrel')
  await toybox.verifyPartReacts('boing', 'marble')
  await toybox.moveMouseOffTheToys()
  await toybox.verifyPartStill('boing', 'barrel')
  await toybox.verifyPartStill('boing', 'marble')
})

test('hovering Armoury tips its wand, sets a spark twinkling at its tip and makes the potion glow, the spark going when the pointer leaves', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  await toybox.verifyPartDrawn('Armoury', 'spark', false)

  await toybox.hoverToy('Armoury')
  await toybox.verifyPartReacts('Armoury', 'wand')
  await toybox.verifyPartReacts('Armoury', 'potion')
  await toybox.verifyPartReacts('Armoury', 'spark')
  await toybox.verifyPartKeepsMoving('Armoury', 'spark')
  await toybox.moveMouseOffTheToys()
  await toybox.verifyPartDrawn('Armoury', 'spark', false)
  await toybox.verifyPartStill('Armoury', 'wand')
  await toybox.verifyPartStill('Armoury', 'potion')
})

test('hovering boop sets its pads pulsing, and they go still when the pointer leaves', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.hoverToy('boop')
  await toybox.verifyPartKeepsMoving('boop', 'pad')
  await toybox.moveMouseOffTheToys()
  await toybox.verifyPartStill('boop', 'pad')
})

test('hovering Fleet lifts its ship on a flickering flame, and the flame goes when the pointer leaves', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  await toybox.verifyPartDrawn('Fleet', 'flame', false)

  await toybox.hoverToy('Fleet')
  await toybox.verifyPartReacts('Fleet', 'ship')
  await toybox.verifyPartKeepsMoving('Fleet', 'flame')
  await toybox.moveMouseOffTheToys()
  await toybox.verifyPartDrawn('Fleet', 'flame', false)
  await toybox.verifyPartStill('Fleet', 'ship')
})

test('hovering the not-yet-released parcel rattles it and pops a question mark, which goes when the pointer leaves', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  const parcel = unreleasedApps()[0]!.name
  await toybox.verifyPartDrawn(parcel, 'question', false)

  await toybox.hoverToy(parcel)
  await toybox.verifyPartReacts(parcel, 'parcel')
  await toybox.verifyPartReacts(parcel, 'question')
  await toybox.verifyPartStill(parcel, 'parcel')
  await toybox.moveMouseOffTheToys()
  await toybox.verifyPartDrawn(parcel, 'question', false)
})

test('hovering Boids flaps every wing and quickens the sway, which slows back to its own pace when the pointer leaves', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  await toybox.verifyPartStill('Boids', 'wing')

  await toybox.hoverToy('Boids')
  await toybox.verifyPartKeepsMoving('Boids', 'wing')
  await toybox.verifyPartLoopsEvery('Boids', 'bird', [1100, 1100, 1100, 1100])
  await toybox.moveMouseOffTheToys()
  await toybox.verifyPartStill('Boids', 'wing')
  await toybox.verifyPartLoopsEvery('Boids', 'bird', [3900, 4600, 5400, 6100])
})

test('hovering espy blinks its eyes, and the fridge magnets hop one after another', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.hoverToy('espy')
  await toybox.verifyPartReacts('espy', 'eye')
  await toybox.verifyPartStill('espy', 'eye')

  await toybox.hoverToy('fridge magnets')
  await toybox.verifyPartReacts('fridge magnets', 'magnet')
  await toybox.verifyPartStill('fridge magnets', 'magnet')
})

test('hovering WOTD tilts its page and lifts the curl, and karesansui draws its rake and widens the ring, each settling back after', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.hoverToy('WOTD')
  await toybox.verifyPartReacts('WOTD', 'page')
  await toybox.verifyPartReacts('WOTD', 'curl')
  await toybox.moveMouseOffTheToys()
  await toybox.verifyPartStill('WOTD', 'page')
  await toybox.verifyPartStill('WOTD', 'curl')

  await toybox.hoverToy('karesansui')
  await toybox.verifyPartReacts('karesansui', 'rake')
  await toybox.verifyPartReacts('karesansui', 'ring')
  await toybox.moveMouseOffTheToys()
  await toybox.verifyPartStill('karesansui', 'rake')
  await toybox.verifyPartStill('karesansui', 'ring')
})

test('the toy on a card is drawn hot, its reaction playing while the card is open', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.openCardByKeyboard('Fleet', 'Enter')
  await toybox.verifyCardToyKeepsMoving('flame')
  await toybox.closeCardWithEscape()
  await toybox.verifyCardClosedAndFocusBackOn('Fleet')
})

test('under reduced motion a hot toy animates nothing and schedules nothing', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  const scheduled = await ToyboxPom.countScheduledMotion(page)
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.hoverToy('Silt')
  await toybox.verifyHot('Silt', true)
  await toybox.verifyTagShowsBlurb('Silt', appById('silt')!.blurb)
  await toybox.verifyAtRest()
  await toybox.hoverToy('boing')
  await toybox.verifyHot('boing', true)
  await toybox.verifyAtRest()
  for (const name of [
    'Armoury',
    'boop',
    'Fleet',
    'Boids',
    'espy',
    'fridge magnets',
    'WOTD',
    'karesansui',
    unreleasedApps()[0]!.name,
  ]) {
    await toybox.hoverToy(name)
    await toybox.verifyHot(name, true)
    await toybox.verifyAtRest()
  }
  await toybox.verifyPartDrawn('Fleet', 'flame', false)
  await toybox.verifyPartDrawn('Armoury', 'spark', false)
  await toybox.moveMouseOffTheToys()
  await toybox.focusToyByKeyboard('Silt')
  await toybox.verifyHot('Silt', true)
  await toybox.verifyAtRest()
  await toybox.openCardByKeyboard('Fleet', 'Enter')
  await toybox.verifyCardToyDrawnStill('flame')
  await toybox.closeCardWithEscape()
  await toybox.verifyCardClosedAndFocusBackOn('Fleet')
  expect(await scheduled()).toBe(0)
})

test('no toy reacts while none is hot, through the tumble and at rest, save Boids swaying', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await ToyboxPom.holdTumbleAtStart(page)
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyToysStartInTheBox(releasedApps().length)

  await toybox.verifyNoReactionRunning()
  await toybox.verifyTumbleEndsAtRest()
  await toybox.verifyNoReactionRunning()
  await toybox.hoverToy('Fleet')
  await toybox.verifyPartReacts('Fleet', 'ship')
  await toybox.moveMouseOffTheToys()
  await toybox.verifyPartStill('Fleet', 'ship')
  await toybox.verifyNoReactionRunning()
})

for (const { name, width, height } of SIZES) {
  test(`the toys tumble out of the box and come to rest at their resting places, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await ToyboxPom.holdTumbleAtStart(page)
    await HomePagePom.givenSavedHome(page, 'toybox')
    await mountApp()
    const toybox = new ToyboxPom(page)

    await toybox.verifyToysStartInTheBox(releasedApps().length)
    await toybox.verifyTumbleEndsAtRest()
  })
}
