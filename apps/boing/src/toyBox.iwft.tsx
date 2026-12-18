import { expect } from '@playwright/experimental-ct-react'
import type { Page } from '@playwright/test'

import { type PartView, type Snapshot } from './engine/index.ts'
import { type Ghost } from './themes/index.ts'
import { type Rgb } from './testing/rendererProbeApi.ts'
import { ThemeProbe } from './testing/ThemeProbe.tsx'
import { THEME_PROBE_KEY, type ThemeProbeApi } from './testing/themeProbeApi.ts'
import { test } from './testing/iwftTest.tsx'

const AT = { x: 30, y: 30 }

function board(parts: PartView[]): Snapshot {
  return { step: 1, pools: [0, 0], queued: [], parts, marbles: [], cannons: [], shots: [] }
}

function hurtable(kind: string, damage: number, health: number): PartView {
  return { id: 1, kind, side: 0, ...AT, angle: 0, size: 0, damage, health, setting: {} }
}

function placed(kind: string, extra: Partial<PartView> = {}): PartView {
  return { id: 1, kind, side: 0, ...AT, angle: 0, size: 8, setting: {}, ...extra }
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

async function colourAt(page: Page, snapshot: Snapshot, at = AT): Promise<Rgb> {
  await expect.poll(() => page.evaluate((key) => key in window, THEME_PROBE_KEY)).toBe(true)
  return page.evaluate(
    ({ key, snapshot, at }) =>
      (window as unknown as Record<string, ThemeProbeApi>)[key]!.colourAt(snapshot, at.x, at.y),
    { key: THEME_PROBE_KEY, snapshot, at },
  )
}

for (const [kind, health] of [
  ['block', 3],
  ['core', 20],
] as const) {
  test(`toy box hides a broken ${kind} and still draws a nearly broken one`, async ({
    mount,
    page,
  }) => {
    await mount(<ThemeProbe />)

    const table = await colourAt(page, board([]))
    const broken = await colourAt(page, board([hurtable(kind, health, health)]))
    const nearlyBroken = await colourAt(page, board([hurtable(kind, health - 1, health)]))

    expect(broken).toEqual(table)
    expect(nearlyBroken).not.toEqual(table)
  })
}

const TEN_KINDS = [
  'core',
  'block',
  'cannon',
  'dropper',
  'collector',
  'doubler',
  'peg',
  'spinner',
  'wall',
  'bumper',
]

test('toy box draws each of the ten part kinds', async ({ mount, page }) => {
  await mount(<ThemeProbe />)
  const table = await signatureOf(page, board([]))

  for (const kind of TEN_KINDS) {
    expect(await signatureOf(page, board([placed(kind)])), kind).not.toEqual(table)
  }
})

test('toy box draws a part in the side the snapshot gives it, wherever it sits', async ({
  mount,
  page,
}) => {
  await mount(<ThemeProbe />)

  for (const kind of ['block', 'core', 'cannon', 'dropper', 'collector', 'doubler']) {
    const left = await signatureOf(page, board([placed(kind, { side: 0 })]))
    const right = await signatureOf(page, board([placed(kind, { side: 1 })]))
    expect(right, kind).not.toEqual(left)
  }
})

test('toy box draws a part that stops shots differently from one that does not', async ({
  mount,
  page,
}) => {
  await mount(<ThemeProbe />)

  for (const kind of ['wall', 'cannon', 'peg', 'bumper']) {
    const on = await signatureOf(page, board([placed(kind, { setting: { stopsShots: true } })]))
    const off = await signatureOf(page, board([placed(kind, { setting: { stopsShots: false } })]))
    expect(on, kind).not.toEqual(off)
  }
})

test('toy box marks a peg that stops shots beyond where a plain peg ends', async ({
  mount,
  page,
}) => {
  await mount(<ThemeProbe />)
  const outsidePeg = { x: AT.x, y: AT.y - 1 }

  const table = await colourAt(page, board([]), outsidePeg)
  const plain = await colourAt(page, board([placed('peg')]), outsidePeg)
  const stopsShots = await colourAt(
    page,
    board([placed('peg', { setting: { stopsShots: true } })]),
    outsidePeg,
  )

  expect(plain).toEqual(table)
  expect(stopsShots).not.toEqual(table)
})

test('toy box draws a ghost of each of the ten part kinds, unlike the part once placed', async ({
  mount,
  page,
}) => {
  await mount(<ThemeProbe />)
  const table = await signatureOf(page, board([]))

  for (const kind of TEN_KINDS) {
    const ghost = await signatureOf(page, board([]), { part: placed(kind), refused: false })
    expect(ghost, kind).not.toEqual(table)
    expect(ghost, kind).not.toEqual(await signatureOf(page, board([placed(kind)])))
  }
})

test('toy box draws a ghost that would be refused differently from one that can land', async ({
  mount,
  page,
}) => {
  await mount(<ThemeProbe />)

  for (const kind of TEN_KINDS) {
    const lands = await signatureOf(page, board([]), { part: placed(kind), refused: false })
    const refused = await signatureOf(page, board([]), { part: placed(kind), refused: true })
    expect(refused, kind).not.toEqual(lands)
  }
})
