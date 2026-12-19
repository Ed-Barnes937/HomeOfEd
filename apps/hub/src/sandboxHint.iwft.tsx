import { appById } from './pages/appRegistry.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { CORNER_PROBE } from './testing/probeToys.ts'
import { SandboxPom } from './testing/SandboxPom.ts'

const SIZES = [
  {
    name: 'desktop',
    width: 1440,
    height: 800,
    hint: 'poke anything - tap empty space for a marble, drag for sand',
  },
  { name: 'phone', width: 390, height: 844, hint: 'tap for a marble, drag for sand' },
]

const blurbOf = (id: string): string => appById(id)!.blurb

for (const { name, width, height, hint } of SIZES) {
  test(`the hint shows on arrival, clear of the sand, the labels and the corner controls, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await HomePagePom.givenSavedHome(page, 'sandbox')
    await mountApp()
    const sandbox = new SandboxPom(page)

    await sandbox.verifyHint(hint)
    await sandbox.verifyHintAboveTheSand()
    await sandbox.verifyLabelsKeepClear()
  })

  test(`the blurb of a label by the corner controls keeps clear of them, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await HomePagePom.givenSavedHome(page, 'sandbox')
    await SandboxPom.givenToyWhoseLabelWantsTheCorner(page)
    await mountApp()
    const sandbox = new SandboxPom(page)

    await sandbox.hoverLabel(CORNER_PROBE.name)
    await sandbox.verifyBlurb(CORNER_PROBE.blurb)
    await sandbox.verifyBlurbKeepsClear()
  })
}

test('the hint goes once the stage is played with', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.verifyHint('poke anything - tap empty space for a marble, drag for sand')

  await sandbox.tapEmptySpace({ x: 900, y: 650 })

  await sandbox.verifyHintGone()
})

test('under reduced motion the hint still shows, offering only what a still stage can do', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.verifyHint('poke anything - tap empty space for a marble')
})

test('hovering a label shows that app’s blurb, and leaving it hides the blurb', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.hoverLabel('Silt')
  await sandbox.verifyBlurb(blurbOf('silt'))

  await sandbox.tapEmptySpace({ x: 900, y: 650 })
  await sandbox.verifyNoBlurb()
})

test('hovering a toy shows its app’s blurb', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.hoverToyIn(await sandbox.roomAboveLabel('espy', { width: 80, height: 80 }))

  await sandbox.verifyBlurb(blurbOf('espy'))
})

test('a label reached by keyboard shows its blurb and is described by it', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.tabToLabel('Boids')

  await sandbox.verifyBlurb(blurbOf('boids'))
  await sandbox.verifyLabelDescribedBy('Boids', blurbOf('boids'))
})

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true })

  test('tapping a toy opens its app’s blurb for a few seconds, then it closes', async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await HomePagePom.givenSavedHome(page, 'sandbox')
    await mountApp()
    const sandbox = new SandboxPom(page)

    await sandbox.tapToyIn(await sandbox.roomAboveLabel('espy', { width: 80, height: 80 }))

    await sandbox.verifyBlurb(blurbOf('espy'))
    await sandbox.verifyNoBlurb()
  })
})
