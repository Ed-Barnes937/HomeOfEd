import { readFileSync } from 'node:fs'

import { type BrowserType, chromium, expect, test, webkit } from '@playwright/test'

import { ENGINE_CAPS } from '../engine/index.ts'
import { startPageServer } from './pageServer.ts'
import { median, type TimedStress, tripwireLimit } from './stressTiming.ts'

interface RecordedFigure {
  readonly status: string
  readonly meanStepMillis: Readonly<Record<string, number>>
}

const recorded = JSON.parse(
  readFileSync(new URL('./tripwireFigure.json', import.meta.url), 'utf8'),
) as RecordedFigure

async function timeStressIn(type: BrowserType, origin: string): Promise<TimedStress> {
  const browser = await type.launch()
  try {
    const page = await browser.newPage()
    await page.goto(`${origin}/src/crossBrowser/index.html`)
    await page.waitForFunction(() => 'timeStressMatch' in window)
    return await page.evaluate(() => {
      const timed = window as unknown as { timeStressMatch: () => Promise<TimedStress> }
      return timed.timeStressMatch()
    })
  } finally {
    await browser.close()
  }
}

test.describe.configure({ mode: 'serial', timeout: 240_000 })

test.describe('the stress map in the headless runner', () => {
  let origin: string
  let close: () => Promise<void>

  test.beforeAll(async () => {
    ;({ origin, close } = await startPageServer())
  })

  test.afterAll(async () => {
    await close()
  })

  for (const [name, type] of [
    ['chromium', chromium],
    ['webkit', webkit],
  ] as const) {
    test(`loads, reaches the caps and stays under twice the recorded step time in ${name}`, async () => {
      const timed = await timeStressIn(type, origin)
      const measured = median(timed.windowMeans)
      const figure = recorded.meanStepMillis[name]!
      console.log(
        `stress ${name}: mean step ${measured.toFixed(3)} ms (windows ${timed.windowMeans
          .map((each) => each.toFixed(3))
          .join(
            ', ',
          )}); recorded ${figure} ms, ${recorded.status}, trips above ${tripwireLimit(figure).toFixed(3)} ms`,
      )

      expect(timed.parts).toBe(ENGINE_CAPS.parts)
      expect(timed.shots).toBeGreaterThan(ENGINE_CAPS.shots * 0.9)
      expect(timed.marbles).toBeGreaterThan(ENGINE_CAPS.marbles * 0.9)
      expect(timed.windowMeans.length).toBeGreaterThan(1)
      expect(measured).toBeLessThanOrEqual(tripwireLimit(figure))
    })
  }
})
