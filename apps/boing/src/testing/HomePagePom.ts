import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'

import { type Snapshot } from '../engine/index.ts'
import { BOING_TEST_HOOK_KEY, type BoingTestHook } from '../runner/onScreen/testHook.ts'

export type ControlName = 'Play' | 'Pause' | 'Reset' | '1x speed' | '2x speed' | '4x speed'

export class HomePagePom extends BasePage {
  readonly arena = this.page.getByTestId('arena')
  readonly result = this.page.getByTestId('match-result')
  readonly resultMark = this.result.getByTestId('result-mark')
  readonly tray = this.page.getByRole('group', { name: 'Parts' })

  trayPart(name: string) {
    return this.tray.getByRole('button', { name, exact: true })
  }

  async verifyIsShown(): Promise<void> {
    await expect(this.page.getByTestId('game-page')).toBeAttached()
    await expect(this.arena).toBeVisible()
  }

  control(name: ControlName) {
    return this.page.getByRole('button', { name, exact: true })
  }

  async press(name: ControlName): Promise<void> {
    await this.control(name).click()
  }

  async snapshot(): Promise<Snapshot> {
    await this.hookIsSet()
    return this.arena.evaluate(
      (el, key) => (el as unknown as Record<string, BoingTestHook>)[key]!.snapshot(),
      BOING_TEST_HOOK_KEY,
    )
  }

  async seed(): Promise<number | null> {
    await this.hookIsSet()
    return this.arena.evaluate(
      (el, key) => (el as unknown as Record<string, BoingTestHook>)[key]!.seed,
      BOING_TEST_HOOK_KEY,
    )
  }

  private async hookIsSet(): Promise<void> {
    await expect
      .poll(() => this.arena.evaluate((el, key) => key in el, BOING_TEST_HOOK_KEY))
      .toBe(true)
  }
}
