import type { Page } from '@playwright/test'

import type { LevelPlanet } from '../game/game.ts'
import { TEST_SANDBOX_MAP_KEY } from '../sandbox/sandboxLevel.ts'

export async function setTestSandboxMap(
  page: Page,
  planets: readonly LevelPlanet[],
): Promise<void> {
  await page.evaluate(
    ({ key, planets }) => {
      ;(globalThis as unknown as Record<string, unknown>)[key] = planets
    },
    { key: TEST_SANDBOX_MAP_KEY, planets },
  )
}
