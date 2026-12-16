import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { expect } from '@playwright/experimental-ct-react'

import { ARENA } from './engine/index.ts'
import { TellApartProbe } from './testing/TellApartProbe.tsx'
import { TELL_APART_PROBE_KEY, type TellApartProbeApi } from './testing/tellApartProbeApi.ts'
import { test } from './testing/iwftTest.tsx'
import { THEMES } from './themes/index.ts'
import { CALIBRATION, TELL_APART_MARK } from './themes/passMarks.ts'
import { allowedPairs } from './themes/sideColours.ts'
import { failuresOf, reportOf } from './themes/themeChecks.ts'

const AIR = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }
const AIR_ARENA_WIDTH = 1137.5
const AIR_CSS_PX_PER_STEP = AIR_ARENA_WIDTH / ARENA.width
const REPORT = resolve(dirname(fileURLToPath(import.meta.url)), '../theme-checks.md')

test.use(AIR)

test('the arena on the Air is as wide as the checks measure it', async ({ mountApp, page }) => {
  await mountApp()

  const arena = await page.getByTestId('arena').boundingBox()

  expect(arena?.width).toBeCloseTo(AIR_ARENA_WIDTH, 0)
})

test('every theme tells apart the sides, the marble values and parts on the backdrop in every offered pair', async ({
  mount,
  page,
}) => {
  test.setTimeout(300_000)
  const offered = allowedPairs()
  await mount(<TellApartProbe />)
  await expect.poll(() => page.evaluate((key) => key in window, TELL_APART_PROBE_KEY)).toBe(true)

  const measures = await page.evaluate(
    ({ key, pxPerStep, pairs }) =>
      (window as unknown as Record<string, TellApartProbeApi>)[key]!.measureEveryTheme(
        pxPerStep,
        pairs,
      ),
    {
      key: TELL_APART_PROBE_KEY,
      pxPerStep: AIR_CSS_PX_PER_STEP,
      pairs: [...offered, CALIBRATION.mustFail],
    },
  )
  writeFileSync(REPORT, reportOf(measures, offered, TELL_APART_MARK, CALIBRATION))

  expect(measures.map(({ theme }) => theme)).toEqual(THEMES.map(({ name }) => name))
  expect(failuresOf(measures, offered, TELL_APART_MARK, CALIBRATION)).toEqual([])
})
