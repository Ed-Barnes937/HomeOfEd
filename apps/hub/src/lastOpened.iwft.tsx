import { APPS, releasedApps } from './pages/appRegistry.ts'
import { ConsolePom } from './testing/ConsolePom.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'

const [first, second, third] = releasedApps()
const opened = third!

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
