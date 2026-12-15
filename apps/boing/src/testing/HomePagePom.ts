import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'

import { ARENA, type MapPart, type PartView, type Snapshot } from '../engine/index.ts'
import { BOING_TEST_HOOK_KEY, type BoingTestHook } from '../runner/onScreen/testHook.ts'
import { BOING_RELOAD_KEY, BOING_SHELF_KEY, type BoingShelfHook } from './shelfProtocol.ts'
import { BOING_SOUND_KEY, type BoingSoundHook } from './soundProtocol.ts'

export type ControlName = 'Play' | 'Pause' | 'Reset' | '1x speed' | '2x speed' | '4x speed'

export interface LimitRow {
  readonly filled: readonly string[]
  readonly hollow: number
}

export class HomePagePom extends BasePage {
  private touch = false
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

  get speaker() {
    return this.page.getByRole('switch', { name: 'Sound' })
  }

  async soundsPlayed(): Promise<string[]> {
    return this.page.evaluate(
      (key) => (globalThis as unknown as Record<string, BoingSoundHook>)[key]!.output.playedNames(),
      BOING_SOUND_KEY,
    )
  }

  async pressPart(name: string): Promise<void> {
    await this.trayPart(name).click()
  }

  async tapArena(x: number, y: number): Promise<void> {
    const box = (await this.arena.boundingBox())!
    const position = { x: (x / ARENA.width) * box.width, y: (y / ARENA.height) * box.height }
    if (this.touch) await this.arena.tap({ position })
    else await this.arena.click({ position })
  }

  useTouchTaps(): void {
    this.touch = true
  }

  async limitDots(name: string): Promise<LimitRow[]> {
    return this.trayPart(name)
      .getByTestId('limit-row')
      .evaluateAll((rows) =>
        rows.map((row) => {
          const fills = [...row.children].map((dot) => getComputedStyle(dot).backgroundColor)
          const hollow = fills.filter((fill) => fill === 'rgba(0, 0, 0, 0)').length
          return { filled: fills.filter((fill) => fill !== 'rgba(0, 0, 0, 0)'), hollow }
        }),
      )
  }

  async partIds(): Promise<Set<number>> {
    return new Set((await this.snapshot()).parts.map((part) => part.id))
  }

  async partsSince(before: Set<number>): Promise<PartView[]> {
    return (await this.snapshot()).parts.filter((part) => !before.has(part.id))
  }

  async savedParts(): Promise<MapPart[]> {
    return this.page.evaluate((key) => {
      const { shelf } = (globalThis as unknown as Record<string, BoingShelfHook>)[key]!
      const open = shelf.device().open
      const slot = shelf.slots().find((found) => found.id === open)
      return slot && 'map' in slot ? [...slot.map.parts] : []
    }, BOING_SHELF_KEY)
  }

  async playedAMatch(): Promise<boolean> {
    return this.page.evaluate(
      (key) =>
        (globalThis as unknown as Record<string, BoingShelfHook>)[key]!.shelf.device().playedAMatch,
      BOING_SHELF_KEY,
    )
  }

  async reopen(): Promise<void> {
    await this.page.evaluate((key) => {
      ;(globalThis as unknown as Record<string, () => void>)[key]!()
    }, BOING_RELOAD_KEY)
    await this.verifyIsShown()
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
