import type { Page } from '@playwright/test'

import type { ThemeId } from '../themes/registry.ts'
import { TEST_THEME_KEY } from '../themes/startingTheme.ts'

export async function setTestTheme(page: Page, id: ThemeId): Promise<void> {
  await page.evaluate(
    ({ key, id }) => {
      ;(globalThis as unknown as Record<string, unknown>)[key] = id
    },
    { key: TEST_THEME_KEY, id },
  )
}
