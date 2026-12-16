import { expect } from '@playwright/experimental-ct-react'

import { type PartView, type QueuedView, type Snapshot } from './engine/index.ts'
import { THEMES } from './themes/index.ts'
import { ThemeProbe } from './testing/ThemeProbe.tsx'
import { THEME_PROBE_KEY, type ThemeProbeApi } from './testing/themeProbeApi.ts'
import { test } from './testing/iwftTest.tsx'

const QUEUED_AT = 10
const WHILE_QUEUED = [0, 3, 6, 12, 20]
const AFTER_LANDING = [22, 30, 45]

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
const OTHER_DROPPER: PartView = { ...DROPPER, id: 3, side: 1, x: 70, y: 12 }
const OTHER_DOUBLER: PartView = { ...DOUBLER, id: 4, side: 1, x: 60, y: 60 }

const QUEUE: QueuedView[] = [
  { dropper: DROPPER.id, by: DOUBLER.id, side: 0, value: 2, queuedAt: QUEUED_AT },
  { dropper: OTHER_DROPPER.id, by: OTHER_DOUBLER.id, side: 1, value: 4, queuedAt: QUEUED_AT + 2 },
]

function frame(steps: number, queued: QueuedView[]): Snapshot {
  return {
    step: QUEUED_AT + steps,
    pools: [0, 0],
    queued,
    parts: [DOUBLER, DROPPER, OTHER_DOUBLER, OTHER_DROPPER],
    marbles: [{ id: 1, side: 0, value: 1, dropper: DROPPER.id, x: 30, y: 40 }],
    cannons: [],
    shots: [{ id: 1, side: 1, cannon: 0, value: 1, x: 50, y: 30 }],
  }
}

const RECORDED: Record<string, string[]> = {
  'toy box': [
    '5b29c4f9',
    '871d616',
    '473f0e86',
    'f6a0a9ec',
    'f8d2fe75',
    '80568512',
    'ad5d7dbc',
    '13346430',
  ],
  neon: [
    '8c7e09fc',
    '7cc8a0e2',
    '58c105cb',
    '3c36efa7',
    '11ed213d',
    '1d9f8c47',
    '6e3caeb',
    '52adbf53',
  ],
  pixels: [
    '8b63b099',
    'fabc3e81',
    '7a9eda6',
    'b17f0955',
    'a99ac930',
    '25afef11',
    '25afef11',
    '25afef11',
  ],
  'cardboard and paper': [
    '8c9b62b6',
    'baddb500',
    'd845814e',
    '85d5e88e',
    '71a692bd',
    '76407c36',
    'cf657097',
    '454b2f47',
  ],
}

for (const theme of THEMES) {
  test(`${theme.name} draws a doubled marble in flight, and its trail, exactly as recorded`, async ({
    mount,
    page,
  }) => {
    await mount(<ThemeProbe themeName={theme.name} />)
    await expect.poll(() => page.evaluate((key) => key in window, THEME_PROBE_KEY)).toBe(true)

    const hashes = await page.evaluate(
      ({ key, snapshots }) => {
        const probe = (window as unknown as Record<string, ThemeProbeApi>)[key]!
        return snapshots.map((snapshot) => probe.signatureOf(snapshot))
      },
      {
        key: THEME_PROBE_KEY,
        snapshots: [
          ...WHILE_QUEUED.map((steps) => frame(steps, QUEUE)),
          ...AFTER_LANDING.map((steps) => frame(steps, [])),
        ],
      },
    )

    expect(hashes).toEqual(RECORDED[theme.name])
  })
}
