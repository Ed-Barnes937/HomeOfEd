import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { SandboxPom } from './testing/SandboxPom.ts'
import { SandboxToysPom } from './testing/SandboxToysPom.ts'

const GRAINS_IN_A_POKE = 2000

test('Silt keeps its label link, now drawn by its own toy', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxToysPom(page)

  await sandbox.verifyToyLink('Silt', 'https://silt.homeofed.com', 'bespoke')
})

test('poking Silt pours more sand onto the stage', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxToysPom(page)
  const before = await sandbox.sandPixels()

  await sandbox.pokeSilt()

  await sandbox.verifyMoreSandThan(before, GRAINS_IN_A_POKE)
})

test('Boids keeps its label link, now drawn by its own toy', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxToysPom(page)

  await sandbox.verifyToyLink('Boids', 'https://boids.homeofed.com', 'bespoke')
})

for (const [width, height, flock] of [
  [1440, 800, 38],
  [390, 844, 22],
]) {
  test(`under reduced motion the whole Boids flock sits perched on the wordmark at ${width}x${height}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width: width!, height: height! })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await HomePagePom.givenSavedHome(page, 'sandbox')
    await mountApp()
    const sandbox = new SandboxToysPom(page)

    await sandbox.verifyWholeFlockPerchedOnWordmark(flock!)
  })
}

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true })

  test('poking a perched Boids bird scatters its flock away from the poke', async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width: 1440, height: 800 })
    await HomePagePom.givenSavedHome(page, 'sandbox')
    await mountApp()
    const sandbox = new SandboxToysPom(page)

    const poke = await sandbox.pokeBoids()

    await sandbox.verifyFlockScatteredFrom(poke)
  })
})

test('boing keeps its label link, now drawn by its own toy', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxToysPom(page)

  await sandbox.verifyToyLink('boing', 'https://boing.homeofed.com', 'bespoke')
})

test('poking the boing cannon fires one more marble onto the stage', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxToysPom(page)
  const before = await sandbox.marbleCount()

  await sandbox.pokeBoingCannon()

  await sandbox.verifyOneMoreMarbleThan(before)
})

test('Silt is not drawn when it is switched off', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['silt'])
  await mountApp()
  const sandbox = new SandboxToysPom(page)

  await sandbox.verifyStaticAndPainted()
  const before = await sandbox.inkSnapshot()
  await sandbox.verifyAbsent('Silt')
  await sandbox.verifySiltNotDrawn(before)
})

test('switching Silt off in the all toys list empties the shared sand layer at once', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenToyCountingSand(page)
  await mountApp()
  const sandbox = new SandboxToysPom(page)
  await sandbox.verifySharedSandLayerHolds('some')

  await sandbox.openAllToys()
  await sandbox.switchToy('Silt', false)

  await sandbox.verifyAbsent('Silt')
  await sandbox.verifySharedSandLayerHolds('none')
})

test('Boids is not drawn when it is switched off', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['boids'])
  await mountApp()
  const sandbox = new SandboxToysPom(page)

  await sandbox.verifyStaticAndPainted()
  const before = await sandbox.inkSnapshot()
  await sandbox.verifyAbsent('Boids')
  await sandbox.verifyBoidsNotDrawn(before)
})

test('boing is not drawn when it is switched off', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['boing'])
  await mountApp()
  const sandbox = new SandboxToysPom(page)

  await sandbox.verifyStaticAndPainted()
  await sandbox.verifyAbsent('boing')
  await sandbox.verifyBoingNotDrawn()
})

test('with Silt switched off, Boids still flies when the pointer stirs it and boing still fires', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['silt'])
  await mountApp()
  const sandbox = new SandboxToysPom(page)

  await sandbox.verifyAbsent('Silt')
  await sandbox.verifyBirdsFlyWhenStirred()
  await sandbox.verifyMarblesAppear()
})
