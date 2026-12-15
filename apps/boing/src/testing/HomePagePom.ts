import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'

import { type Snapshot } from '../engine/index.ts'
import { BOING_TEST_HOOK_KEY, type BoingTestHook } from '../runner/onScreen/testHook.ts'

export class HomePagePom extends BasePage {
  readonly arena = this.page.getByTestId('arena')

  async verifyIsShown(): Promise<void> {
    await expect(this.page.getByTestId('game-page')).toBeAttached()
    await expect(this.arena).toBeVisible()
  }

  async snapshot(): Promise<Snapshot> {
    await expect
      .poll(() => this.arena.evaluate((el, key) => key in el, BOING_TEST_HOOK_KEY))
      .toBe(true)
    return this.arena.evaluate(
      (el, key) => (el as unknown as Record<string, BoingTestHook>)[key]!.snapshot(),
      BOING_TEST_HOOK_KEY,
    )
  }
}
