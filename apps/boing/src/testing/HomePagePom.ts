import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'

import { ARENA, type MapPart, type PartView, type Snapshot } from '../engine/index.ts'
import { BOING_TEST_HOOK_KEY, type BoingTestHook } from '../runner/onScreen/testHook.ts'
import { BOING_RELOAD_KEY, BOING_SHELF_KEY, type BoingShelfHook } from './shelfProtocol.ts'

export type Side = 'Left' | 'Right'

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
  readonly paintbrush = this.page.getByRole('button', { name: 'Themes and colours', exact: true })
  readonly paintPanel = this.page.getByRole('dialog', { name: 'Themes and colours' })

  sideColours(side: Side) {
    return this.paintPanel.getByRole('radiogroup', { name: `${side} side colour` })
  }

  colourDot(side: Side, colour: string) {
    return this.sideColours(side).getByRole('radio', { name: colour, exact: true })
  }

  themePicture(theme: string) {
    return this.paintPanel
      .getByRole('radiogroup', { name: 'Themes' })
      .getByRole('radio', { name: theme, exact: true })
  }

  async arenaSignature(side: Side): Promise<string> {
    return this.arena.evaluate(
      (arena, side) =>
        new Promise<string>((resolve, reject) => {
          const canvas = arena as HTMLCanvasElement
          const tries = { left: 60 }
          const read = () =>
            requestAnimationFrame(() => {
              const copy = document.createElement('canvas')
              copy.width = canvas.width
              copy.height = canvas.height
              const context = copy.getContext('2d')!
              context.drawImage(canvas, 0, 0)
              const half = Math.floor(copy.width / 2)
              const { data } = context.getImageData(
                side === 'Left' ? 0 : half,
                0,
                half,
                copy.height,
              )
              if (!data.some((byte) => byte !== 0)) {
                tries.left -= 1
                if (tries.left > 0) read()
                else reject(new Error('the arena never drew'))
                return
              }
              let hash = 0x811c9dc5
              for (const byte of data) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0
              resolve(hash.toString(16))
            })
          read()
        }),
      side,
    )
  }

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

  async storedSideColours(): Promise<readonly string[] | null> {
    return this.page.evaluate(
      (key) =>
        (globalThis as unknown as Record<string, BoingShelfHook>)[key]!.shelf.device().sideColours,
      BOING_SHELF_KEY,
    )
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
