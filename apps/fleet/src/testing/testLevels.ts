import type { Page } from '@playwright/test'

import type { Level } from '../game/game.ts'
import { TEST_LEVELS_KEY } from '../journey/journeyLevels.ts'

export async function setTestLevels(page: Page, levels: readonly Level[]): Promise<void> {
  await page.evaluate(
    ({ key, levels }) => {
      ;(globalThis as unknown as Record<string, unknown>)[key] = levels
    },
    { key: TEST_LEVELS_KEY, levels },
  )
}
