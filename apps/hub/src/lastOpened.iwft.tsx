import { APPS, releasedApps } from './pages/appRegistry.ts'
import { ConsolePom } from './testing/ConsolePom.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { ToyboxPom } from './testing/ToyboxPom.ts'

const [first, second, third] = releasedApps()
const opened = third!
const [, , , fourth] = releasedApps()

test('with nothing opened yet, Console is in registry order with no Carry on line', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'console')
  await mountApp()
  const console = new ConsolePom(page)
  await console.verifyIsShown()
  await console.verifyTileOrder(APPS)
  await console.verifyFocused(first!)
  await console.verifyNoCarryOn()
  await console.press('ArrowRight')
  await console.verifyFocused(second!)
  await console.verifyNoCarryOn()
})

for (const home of ['polish', 'sandbox']) {
  test(`following an app link from the ${home} home puts that app first on Console, with a Carry on line`, async ({
    page,
    mountApp,
  }) => {
    await HomePagePom.givenSavedHome(page, home)
    const { root } = await mountApp()
    await root.verifyHomeIsShown(home)
    await HomePagePom.givenLinksStayOnThePage(page)
    await root.followLinkTo(opened)

    await root.openHomePicker()
    await root.chooseHome('Console')
    const console = new ConsolePom(page)
    await console.verifyIsShown()
    await console.verifyTileOrder([opened, ...APPS.filter((app) => app.id !== opened.id)])
    await console.verifyFocused(opened)
    await console.verifyCarryOn('Carry on, just now')
    await console.releaseKeyboardFocusToTheHome()
    await console.press('End')
    await console.verifyFocused(APPS.at(-1)!)
    await console.verifyNoCarryOn()
  })
}

test('a middle click on an app link also counts as opening it', async ({ page, mountApp }) => {
  await HomePagePom.givenSavedHome(page, 'polish')
  const { root } = await mountApp()
  await root.verifyHomeIsShown('polish')
  await HomePagePom.givenLinksStayOnThePage(page)
  await root.followLinkInNewTabTo(opened)

  await root.openHomePicker()
  await root.chooseHome('Console')
  await new ConsolePom(page).verifyFocused(opened)
})

test('stamping never holds up the navigation to the app', async ({ page, mountApp }) => {
  await HomePagePom.givenSavedHome(page, 'polish')
  const { root } = await mountApp()
  await root.verifyHomeIsShown('polish')
  const console = new ConsolePom(page)
  await console.givenAppPagesAnswer(APPS)
  await root.followLinkTo(opened)
  await console.verifyOpened(opened)
})

test('in the Toy box, a rug link and the card Play link both count, and Console carries on from the later one', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  const { root } = await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()
  await HomePagePom.givenLinksStayOnThePage(page)
  await root.followLinkTo(opened)
  await toybox.openCardByTapping(fourth!.name)
  await root.followPlayLinkTo(fourth!)
  await toybox.closeCardWithEscape()

  await root.openHomePicker()
  await root.chooseHome('Console')
  const console = new ConsolePom(page)
  await console.verifyIsShown()
  await console.verifyTileOrder([
    fourth!,
    opened,
    ...APPS.filter((app) => app.id !== opened.id && app.id !== fourth!.id),
  ])
  await console.verifyFocused(fourth!)
  await console.verifyCarryOn('Carry on, just now')
})

test('Console says how long ago the focused app was last opened', async ({ page, mountApp }) => {
  await HomePagePom.givenSavedHome(page, 'console')
  await HomePagePom.givenOpenedDaysAgo(page, opened, 2)
  await mountApp()
  const console = new ConsolePom(page)
  await console.verifyIsShown()
  await console.verifyFocused(opened)
  await console.verifyCarryOn('Carry on, 2 days ago')
})

test('on a wide screen the Carry on line leaves the hero window and name clear of the tile row', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'console')
  await HomePagePom.givenOpenedDaysAgo(page, opened, 2)
  await mountApp()
  const console = new ConsolePom(page)
  await console.verifyCarryOn('Carry on, 2 days ago')
  await console.verifyHeroClearOfTheTileRow()
})
