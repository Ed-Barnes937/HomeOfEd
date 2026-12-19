import type { Page } from '@playwright/test'

import type { FoeSettings } from '../game/foe.ts'
import type { Level } from '../game/game.ts'
import { TEST_LEVELS_KEY, type TestLevels } from '../journey/journeyLevels.ts'

export async function setTestLevels(
  page: Page,
  levels: readonly Level[],
  toughFoes: readonly (FoeSettings | null)[] = [],
): Promise<void> {
  await page.evaluate(
    ({ key, swapped }) => {
      ;(globalThis as unknown as Record<string, unknown>)[key] = swapped
    },
    { key: TEST_LEVELS_KEY, swapped: { levels, toughFoes } satisfies TestLevels },
  )
}
