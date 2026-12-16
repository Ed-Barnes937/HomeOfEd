import { expect } from '@playwright/experimental-ct-react'
import type { Page } from '@playwright/test'

import { type PartView, type QueuedView, type Snapshot } from './engine/index.ts'
import { cardboard, type Ghost } from './themes/index.ts'
import { cardboardSounds } from './themes/cardboard/sounds.ts'
import { ThemeProbe } from './testing/ThemeProbe.tsx'
import { THEME_PROBE_KEY, type ThemeProbeApi } from './testing/themeProbeApi.ts'
import { test } from './testing/iwftTest.tsx'

const STEP = 40

const DOUBLER: PartView = {
  id: 1,
  kind: 'doubler',
  side: 0,
  x: 40,
  y: 70,
  angle: 0,
  size: 10,
  setting: {},
}
const DROPPER: PartView = {
  id: 2,
  kind: 'dropper',
  side: 0,
  x: 20,
  y: 6,
  angle: 0,
  size: 0,
  setting: {},
}

function board(queued: QueuedView[]): Snapshot {
  return {
    step: STEP,
    pools: [0, 0],
    queued,
    parts: [DOUBLER, DROPPER],
    marbles: [],
    cannons: [],
    shots: [],
  }
}

async function signatureOf(
  page: Page,
  snapshot: Snapshot,
  ghost: Ghost | null = null,
): Promise<string> {
  await expect.poll(() => page.evaluate((key) => key in window, THEME_PROBE_KEY)).toBe(true)
  return page.evaluate(
    ({ key, snapshot, ghost }) =>
      (window as unknown as Record<string, ThemeProbeApi>)[key]!.signatureOf(snapshot, ghost),
    { key: THEME_PROBE_KEY, snapshot, ghost },
  )
}

test('cardboard and paper draws a doubled marble on its way from the doubler to its dropper', async ({
  mount,
  page,
}) => {
  await mount(<ThemeProbe themeName={cardboard.name} />)
  const waiting = await signatureOf(page, board([]))
  const flying = await signatureOf(
    page,
    board([{ dropper: DROPPER.id, by: DOUBLER.id, side: 0, value: 2, queuedAt: STEP - 12 }]),
  )

  expect(cardboard.effects.marbleDoubled).toBe('flight')
  expect(flying).not.toBe(waiting)
})

for (const kind of ['cannon', 'bumper']) {
  test(`cardboard and paper keeps the stops-shots tape on a moved ghost of a ${kind}`, async ({
    mount,
    page,
  }) => {
    await mount(<ThemeProbe themeName={cardboard.name} />)
    const part: PartView = { id: 3, kind, side: 0, x: 30, y: 40, angle: 0, size: 0, setting: {} }
    const ghostOf = (setting: PartView['setting']): Ghost => ({
      part: { ...part, setting },
      refused: false,
    })

    const plain = await signatureOf(page, board([]), ghostOf({}))
    const taped = await signatureOf(page, board([]), ghostOf({ stopsShots: true }))

    expect(taped).not.toBe(plain)
  })
}

test('once cardboard and paper is picked, the editor plays its sounds', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.paintbrush.click()
  await root.themePicture('Cardboard and paper').click()
  await root.paintbrush.click()
  await root.pressPart('Peg')

  await expect
    .poll(async () => (await root.recordingsPlayed()).at(-1))
    .toEqual(cardboardSounds.click)
})

test('cardboard and paper draws every tray icon, shadow and all, on its plate', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.paintbrush.click()
  await root.themePicture('Cardboard and paper').click()
  await root.paintbrush.click()

  const icons = page.getByRole('group', { name: 'Parts' }).locator('img')
  await expect.poll(() => icons.count()).toBeGreaterThan(0)
  const overhangs = await icons.evaluateAll((images) =>
    Promise.all(
      (images as HTMLImageElement[]).map(async (image) => {
        await image.decode()
        const plateHeight = parseFloat(
          getComputedStyle(image.parentElement!).backgroundSize.split(' ')[1]!,
        )
        const canvas = document.createElement('canvas')
        canvas.width = image.naturalWidth
        canvas.height = image.naturalHeight
        const context = canvas.getContext('2d')!
        context.drawImage(image, 0, 0)
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
        let lowest = -1
        for (let i = 3; i < data.length; i += 4) if (data[i]! > 0) lowest = Math.floor(i / 4 / canvas.width)
        return { icon: image.closest('button')!.ariaLabel, overhang: lowest + 1 > (canvas.height * plateHeight) / 100 }
      }),
    ),
  )

  expect(overhangs.filter(({ overhang }) => overhang)).toEqual([])
})
