import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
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

test('poking Boids scatters its flock away from the poke', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxToysPom(page)

  const poke = await sandbox.pokeBoids()

  await sandbox.verifyFlockScatteredFrom(poke)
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
  const before = await sandbox.marblePixels()

  await sandbox.pokeBoingCannon()

  await sandbox.verifyOneMoreMarbleThan(before)
})
