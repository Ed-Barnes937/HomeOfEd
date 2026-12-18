import { readFileSync } from 'node:fs'
import { cpus } from 'node:os'

import { type BrowserType, chromium, expect, test, webkit } from '@playwright/test'

import { ENGINE_CAPS } from '../engine/index.ts'
import { startPageServer } from './pageServer.ts'
import { judgeStress, type TimedStress } from './stressTiming.ts'

interface RecordedFigure {
  readonly status: string
  readonly stepToCalibrationRatio: Readonly<Record<string, number>>
}

const recorded = JSON.parse(
  readFileSync(new URL('./tripwireFigure.json', import.meta.url), 'utf8'),
) as RecordedFigure

function list(values: readonly number[]): string {
  return values.map((each) => each.toFixed(3)).join(', ')
}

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

test.describe.configure({ timeout: 240_000 })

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
    test(`loads, reaches the caps and stays under twice the recorded ratio to the calibration in ${name}`, async () => {
      const timed = await timeStressIn(type, origin)
      const judged = judgeStress(timed, recorded.stepToCalibrationRatio[name]!)
      console.log(
        `stress ${name}: ${judged.trips ? 'FAIL' : 'pass'}; stress step ${judged.stressMillis.toFixed(3)} ms, calibration step ${judged.calibrationMillis.toFixed(3)} ms, ratio ${judged.ratio.toFixed(3)}; recorded ratio ${judged.recordedRatio} (${recorded.status}), trips above ${judged.tripsAbove.toFixed(3)}; cpu ${cpus()[0]?.model ?? 'unknown'}`,
      )
      console.log(
        `stress ${name} detail: windows ${list(timed.windowMeans)} ms; calibrations ${list(timed.calibrationMeans)} ms; window ratios ${list(judged.windowRatios)}`,
      )

      expect(timed.parts).toBe(ENGINE_CAPS.parts)
      expect(timed.shots).toBeGreaterThan(ENGINE_CAPS.shots * 0.9)
      expect(timed.marbles).toBeGreaterThan(ENGINE_CAPS.marbles * 0.9)
      expect(timed.windowMeans.length).toBeGreaterThan(1)
      expect(judged.ratio).toBeLessThanOrEqual(judged.tripsAbove)
    })
  }
})
