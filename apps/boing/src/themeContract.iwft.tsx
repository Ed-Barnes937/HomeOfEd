import { expect } from '@playwright/experimental-ct-react'

import { CompletenessProbe } from './testing/CompletenessProbe.tsx'
import {
  COMPLETENESS_PROBE_KEY,
  type CompletenessProbeApi,
} from './testing/completenessProbeApi.ts'
import { test } from './testing/iwftTest.tsx'

test('every theme draws every part kind in every state, its tray icon, every marble and every shot', async ({
  mount,
  page,
}) => {
  await mount(<CompletenessProbe />)
  await expect.poll(() => page.evaluate((key) => key in window, COMPLETENESS_PROBE_KEY)).toBe(true)

  const missing = await page.evaluate(
    (key) =>
      (window as unknown as Record<string, CompletenessProbeApi>)[key]!.missingFromEveryTheme(),
    COMPLETENESS_PROBE_KEY,
  )

  expect(missing).toEqual([])
})
