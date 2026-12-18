import { expect } from '@playwright/experimental-ct-react'

import { type Snapshot } from './engine/index.ts'
import { STARTING_RULES } from './modes/index.ts'
import { type HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'

const LEFT_AIM = Math.PI / 6
const IDLE_CANNONS = JSON.stringify({
  format: 1,
  mode: 'coreDestruction',
  mirrorLink: false,
  parts: [
    { id: 1, kind: 'cannon', x: 30, y: 36, turn: 2 },
    { id: 2, kind: 'cannon', x: 90, y: 36, turn: 0 },
    { id: 3, kind: 'core', x: 8, y: 60 },
    { id: 4, kind: 'core', x: 112, y: 60 },
  ].map((part) => ({ turn: 0, size: 0, ...part })),
})

function cannonAngles({ cannons }: Snapshot): number[] {
  return cannons.map((cannon) => cannon.angle)
}

async function pickTheme(root: HomePagePom, theme: string): Promise<void> {
  await root.paintbrush.click()
  await root.themePicture(theme).check()
  await root.paintbrush.click()
}

async function openIdleCannons(root: HomePagePom): Promise<void> {
  await root.openShelf()
  await root.loadFiles([{ name: 'idle.json', text: IDLE_CANNONS }])
  await root.shelfMap('Map 2').click()
  await expect.poll(async () => (await root.buildParts()).length).toBe(4)
}

for (const theme of ['Toy box', 'Cardboard and paper', 'Neon', 'Pixels']) {
  test(`${theme}: in the build each cannon rests at the aim its builder set, and nothing redraws`, async ({
    mountApp,
  }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()
    await pickTheme(root, theme)
    await openIdleCannons(root)

    const build = await root.snapshot()
    expect(build.step).toBe(0)
    expect(cannonAngles(build)[0]).toBeCloseTo(LEFT_AIM, 9)
    expect(cannonAngles(build)[1]).toBeCloseTo(0, 9)
    await expect.poll(() => root.arenaDrawsOver(30)).toBe(0)
    expect(await root.snapshot()).toEqual(build)
  })

  test(`${theme}: in play an idle cannon with an empty pool reports a changing barrel angle and is drawn differently, with no shot fired`, async ({
    mountApp,
  }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()
    await pickTheme(root, theme)
    await openIdleCannons(root)
    const build = await root.snapshot()

    await root.press('Play')
    await expect.poll(async () => (await root.snapshot()).step).toBeGreaterThan(0)

    const anglesSeen = new Set<number>()
    await expect
      .poll(
        async () => {
          const snapshot = await root.snapshot()
          expect(snapshot.pools).toEqual([0, 0])
          expect(snapshot.shots).toEqual([])
          anglesSeen.add(cannonAngles(snapshot)[0]!)
          return anglesSeen.size
        },
        { intervals: [50] },
      )
      .toBeGreaterThanOrEqual(3)
    const swung = [...anglesSeen].map((angle) => Math.abs(angle - LEFT_AIM))
    expect(Math.max(...swung)).toBeGreaterThan(0)
    expect(Math.max(...swung)).toBeLessThanOrEqual(
      (STARTING_RULES.cannonSwingDegrees * Math.PI) / 180 + 1e-9,
    )

    const picturesSeen = new Set<string>()
    await expect
      .poll(
        async () => {
          picturesSeen.add(await root.arenaSignature('Left'))
          return picturesSeen.size
        },
        { intervals: [50] },
      )
      .toBeGreaterThanOrEqual(3)
    expect((await root.snapshot()).shots).toEqual([])

    await root.press('Reset')
    await expect.poll(() => root.snapshot()).toEqual(build)
  })
}
