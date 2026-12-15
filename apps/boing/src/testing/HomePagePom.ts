import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'

import { ARENA, type PartView, type Snapshot } from '../engine/index.ts'
import { BOING_TEST_HOOK_KEY, type BoingTestHook } from '../runner/onScreen/testHook.ts'

export type ControlName = 'Play' | 'Pause' | 'Reset' | '1x speed' | '2x speed' | '4x speed'

export interface LimitRow {
  readonly filled: readonly string[]
  readonly hollow: number
}

interface WatchedPart {
  readonly looks: { readonly seen: Set<string>; readonly now: string }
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

  async tapArenaRepeatedly(x: number, y: number, times: number, apartMs: number): Promise<void> {
    const box = (await this.arena.boundingBox())!
    const at = {
      x: box.x + (x / ARENA.width) * box.width,
      y: box.y + (y / ARENA.height) * box.height,
    }
    for (let tap = 0; tap < times; tap++) {
      if (tap > 0) await this.page.waitForTimeout(apartMs)
      await this.page.mouse.click(at.x, at.y)
    }
  }

  async watchShakes(name: string): Promise<void> {
    await this.page.evaluate((name) => {
      const shakes = { lastTap: Infinity, lastShake: -Infinity }
      Object.assign(window, { shakes })
      const arena = document.querySelector('[data-testid="arena"]')!
      arena.addEventListener('click', (event) => (shakes.lastTap = event.timeStamp))
      document.addEventListener('animationstart', (event) => {
        const part = (event.target as Element).closest('button')?.getAttribute('aria-label')
        if (part === name && event.animationName.includes('shake')) {
          shakes.lastShake = event.timeStamp
        }
      })
    }, name)
  }

  async shookSinceLastTap(): Promise<boolean> {
    return this.page.evaluate(() => {
      const { shakes } = window as unknown as { shakes: { lastTap: number; lastShake: number } }
      return shakes.lastShake >= shakes.lastTap
    })
  }

  async watchLooks(name: string): Promise<void> {
    await this.trayPart(name).evaluate((part) => {
      const looks = { seen: new Set<string>(), now: '' }
      Object.assign(part, { looks })
      requestAnimationFrame(function sample() {
        const style = getComputedStyle(part)
        looks.now = [style.outlineStyle, style.outlineColor, style.borderColor].join(' ')
        looks.seen.add(looks.now)
        requestAnimationFrame(sample)
      })
    })
  }

  async lookOf(name: string): Promise<string> {
    return this.trayPart(name).evaluate((part) => (part as unknown as WatchedPart).looks.now)
  }

  async looksSeen(name: string): Promise<string[]> {
    return this.trayPart(name).evaluate((part) => [...(part as unknown as WatchedPart).looks.seen])
  }

  async partIds(): Promise<Set<number>> {
    return new Set((await this.snapshot()).parts.map((part) => part.id))
  }

  async partsSince(before: Set<number>): Promise<PartView[]> {
    return (await this.snapshot()).parts.filter((part) => !before.has(part.id))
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
