import type { Page } from '@playwright/test'

import { TEST_LEVEL_KEY } from '../board/level.ts'
import type { Level } from '../game/game.ts'

export async function setTestLevel(page: Page, level: Level): Promise<void> {
  await page.evaluate(
    ({ key, level }) => {
      ;(globalThis as unknown as Record<string, unknown>)[key] = level
    },
    { key: TEST_LEVEL_KEY, level },
  )
}
