import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'
import type { Locator } from '@playwright/test'

import {
  JOURNEY_HOOK_KEY,
  TEST_HOOK_KEY,
  type FleetTestHook,
  type HookFleet,
  type HookHint,
  type HookStop,
  type JourneyTestHook,
} from '../board/testHook.ts'
import { BOARD_TEXT_KEY } from './fontWatch.ts'
import { FAKE_SOUND_KEY } from './IwftApp.tsx'
import type { StopState, ToughState } from '../journey/journey.ts'
import type { PickMode } from '../game/pickMode.ts'
import type { HintStep } from '../hints/hintsSave.ts'
import type { Outcome, Owner, PlanetId } from '../game/game.ts'
import type { SandboxSettings } from '../sandbox/sandboxSave.ts'

interface BoardSnapshot {
  planets: { owner: Owner; ships: number }[]
  fleets: HookFleet[]
}

export class HomePagePom extends BasePage {
  private readonly board = this.page.getByTestId('board-canvas')
  private readonly journey = this.page.getByTestId('journey-canvas')
  private readonly nextLevel = this.page.getByRole('button', { name: 'next level' })
  private readonly backToJourney = this.page.getByRole('button', { name: 'journey' })
  private readonly pauseButton = this.page.getByRole('button', { name: 'pause' })
  private readonly resumeButton = this.page.getByRole('button', { name: 'resume' })
  private readonly restartButton = this.page.getByRole('button', { name: 'restart' })
  private readonly pauseScreen = this.page.getByTestId('pause-screen')
  private readonly won = this.page.getByRole('img', { name: 'won' })
  private readonly retry = this.page.getByRole('button', { name: 'retry' })

  private readonly muteButton = this.page.getByRole('button', { name: 'mute' })
  private readonly sandbox = this.page.getByTestId('sandbox-screen')
  private readonly play = this.page.getByRole('button', { name: 'play', exact: true })

  private readonly themeButton = this.page.getByRole('button', { name: 'themes', exact: true })
  private readonly themePicker = this.page.getByTestId('theme-picker')

  private touch = false

  useTouchTaps(): void {
    this.touch = true
  }

  async verifyIsShown(): Promise<void> {
    await expect(this.journey).toBeVisible()
  }

  async verifyBoardShown(): Promise<void> {
    await expect(this.board).toBeVisible()
  }

  async verifyFontLoadedFromTheApp(family: string): Promise<void> {
    const loaded = () =>
      this.page.evaluate(
        (family) =>
          [...document.fonts].some(
            (face) => face.family.replace(/"/g, '') === family && face.status === 'loaded',
          ),
        family,
      )
    await expect.poll(loaded).toBe(true)
    const fonts = await this.page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .map((entry) => entry.name)
        .filter((url) => /\.(ttf|otf|woff2?)(\?|$)/.test(url)),
    )
    expect(fonts.length).toBeGreaterThan(0)
    for (const url of fonts) expect(new URL(url).origin).toBe(new URL(this.page.url()).origin)
  }

  async verifyFontStillLoading(family: string): Promise<void> {
    const loaded = await this.page.evaluate(
      (family) =>
        [...document.fonts].some(
          (face) => face.family.replace(/"/g, '') === family && face.status === 'loaded',
        ),
      family,
    )
    expect(loaded).toBe(false)
  }

  async verifyBoardTextOnlyDrawnOnceFontLoaded(): Promise<void> {
    const drawn = () =>
      this.page.evaluate(
        (key) => (globalThis as unknown as Record<string, boolean[]>)[key] ?? [],
        BOARD_TEXT_KEY,
      )
    await expect.poll(async () => (await drawn()).length).toBeGreaterThan(0)
    expect(await drawn()).not.toContain(false)
  }

  async verifyJourneyShown(): Promise<void> {
    await expect(this.journey).toBeVisible()
    await expect(this.board).toBeHidden()
  }

  /** The journey's stops in order: each level, then the sandbox. */
  async verifyJourney(expected: StopState[]): Promise<void> {
    await expect
      .poll(async () => (await this.readJourney()).map((stop) => stop.state))
      .toEqual(expected)
  }

  async tapJourneyStop(level: number): Promise<void> {
    const stop = (await this.readJourney()).find((s) => s.kind === 'level' && s.level === level)
    if (!stop) throw new Error(`no stop for level ${level} on the journey`)
    await this.tapOn(this.journey, stop.x, stop.y)
  }

  /** Each level's tough stop in order, undefined for a level with no tough level. */
  async verifyToughStops(expected: (ToughState | undefined)[]): Promise<void> {
    await expect
      .poll(async () =>
        (await this.readJourney()).flatMap((stop) => (stop.kind === 'level' ? [stop.tough] : [])),
      )
      .toEqual(expected)
  }

  async tapToughStop(level: number): Promise<void> {
    const stop = (await this.readJourney()).find((s) => s.kind === 'level' && s.level === level)
    if (!stop?.toughDisc) throw new Error(`no tough stop for level ${level} on the journey`)
    await this.tapOn(this.journey, stop.toughDisc.x, stop.toughDisc.y)
  }

  async startToughLevel(level: number): Promise<void> {
    await this.tapToughStop(level)
    await this.verifyBoardShown()
  }

  async tapSandboxStop(): Promise<void> {
    const stop = (await this.readJourney()).find((s) => s.kind === 'sandbox')
    if (!stop) throw new Error('no sandbox stop on the journey')
    await this.tapOn(this.journey, stop.x, stop.y)
  }

  async startLevel(level: number): Promise<void> {
    await this.tapJourneyStop(level)
    await this.verifyBoardShown()
  }

  async verifySandboxShown(): Promise<void> {
    await expect(this.sandbox).toBeVisible()
  }

  async verifySandboxHidden(): Promise<void> {
    await expect(this.sandbox).toBeHidden()
  }

  async chooseSandboxSettings(settings: Partial<SandboxSettings>): Promise<void> {
    for (const name of settingButtons(settings)) await this.sandboxButton(name).click()
  }

  async verifySandboxSettings(settings: SandboxSettings): Promise<void> {
    for (const name of settingButtons(settings)) {
      await expect(this.sandboxButton(name)).toHaveAttribute('aria-pressed', 'true')
    }
  }

  async playSandbox(): Promise<void> {
    await this.play.click()
    await this.verifyBoardShown()
  }

  async verifyStreak(wins: number): Promise<void> {
    await expect(
      this.sandbox.getByRole('img', { name: `streak ${wins}`, exact: true }),
    ).toBeVisible()
  }

  async verifyChallengeMet(met: boolean): Promise<void> {
    const name = met ? 'challenge met' : 'challenge'
    await expect(this.sandbox.getByRole('img', { name, exact: true })).toBeVisible()
  }

  private sandboxButton(name: string): Locator {
    return this.sandbox.getByRole('button', { name, exact: true })
  }

  async tapNextLevel(): Promise<void> {
    await this.nextLevel.click()
  }

  async verifyNoNextLevel(): Promise<void> {
    await expect(this.nextLevel).toBeHidden()
  }

  async tapBackToJourney(): Promise<void> {
    await this.backToJourney.click()
  }

  async verifyBoardFillsWindow(): Promise<void> {
    const { width, height } = this.page.viewportSize() ?? { width: 0, height: 0 }
    await expect.poll(() => this.boardSize()).toEqual({ width, height })
  }

  async verifyBoardResolutionMatchesWindow(): Promise<void> {
    const { width, height } = this.page.viewportSize() ?? { width: 0, height: 0 }
    const ratio = await this.page.evaluate(() => window.devicePixelRatio)
    await expect
      .poll(() =>
        this.board.evaluate((el: HTMLCanvasElement) => ({ width: el.width, height: el.height })),
      )
      .toEqual({ width: Math.round(width * ratio), height: Math.round(height * ratio) })
  }

  async tapPlanet(id: PlanetId): Promise<void> {
    const planet = await this.planet(id)
    await this.tapAt(planet.x, planet.y)
  }

  async clickPlanetHolding(key: 'Shift' | 'Control' | 'Meta', id: PlanetId): Promise<void> {
    await this.page.keyboard.down(key)
    await this.tapPlanet(id)
    await this.page.keyboard.up(key)
  }

  async watchContextMenu(): Promise<() => Promise<boolean[]>> {
    const prevented = await this.page.evaluateHandle(() => {
      const seen: boolean[] = []
      window.addEventListener('contextmenu', (event) => seen.push(event.defaultPrevented))
      return seen
    })
    return () => prevented.jsonValue()
  }

  async openContextMenuHolding(key: 'Control' | null, id: PlanetId): Promise<void> {
    const planet = await this.planet(id)
    await this.board.click({
      button: 'right',
      position: { x: planet.x, y: planet.y },
      modifiers: key ? [key] : [],
    })
  }

  async tapSlice(id: PlanetId, slice: number): Promise<void> {
    const [planet, cut] = await Promise.all([this.planet(id), this.read('cut')])
    const angle = -Math.PI / 2 + ((slice + 0.5) * Math.PI * 2) / cut
    await this.tapAt(
      planet.x + Math.cos(angle) * planet.radius * 0.6,
      planet.y + Math.sin(angle) * planet.radius * 0.6,
    )
  }

  async tapEmptySpace(): Promise<void> {
    await this.tapAt(12, 12)
  }

  async verifyPlanets(expected: { owner: Owner; ships: number }[]): Promise<void> {
    await expect
      .poll(async () => (await this.read('planets')).map(({ owner, ships }) => ({ owner, ships })))
      .toEqual(expected)
  }

  async verifyPlanet(id: PlanetId, expected: { owner: Owner; ships: number }): Promise<void> {
    await expect
      .poll(async () => {
        const { owner, ships } = await this.planet(id)
        return { owner, ships }
      })
      .toEqual(expected)
  }

  async verifyOwner(id: PlanetId, owner: Owner): Promise<void> {
    await expect.poll(async () => (await this.planet(id)).owner).toBe(owner)
  }

  async verifySelection(expected: { selected: PlanetId | null; pick: number[] }): Promise<void> {
    await expect
      .poll(async () => ({ selected: await this.read('selected'), pick: await this.read('pick') }))
      .toEqual(expected)
  }

  async verifyReadout(ships: number | null): Promise<void> {
    await expect.poll(async () => (await this.read('readout'))?.ships ?? null).toBe(ships)
  }

  async verifyPickMode(mode: PickMode): Promise<void> {
    await expect.poll(() => this.read('mode')).toBe(mode)
  }

  async verifyMapTurned(turned: boolean): Promise<void> {
    await expect.poll(() => this.read('turned')).toBe(turned)
  }

  async verifyBoardFitsWithoutScrolling(): Promise<void> {
    const { width, height } = this.page.viewportSize() ?? { width: 0, height: 0 }
    const scrolls = await this.page.evaluate(() => {
      const page = document.documentElement
      return page.scrollWidth > page.clientWidth || page.scrollHeight > page.clientHeight
    })
    expect(scrolls).toBe(false)
    for (const { x, y, radius } of await this.read('planets')) {
      expect(x - radius).toBeGreaterThanOrEqual(0)
      expect(x + radius).toBeLessThanOrEqual(width)
      expect(y - radius).toBeGreaterThanOrEqual(0)
      expect(y + radius).toBeLessThanOrEqual(height)
    }
  }

  async verifyReadoutShows(expected: {
    ships: number
    fraction: { numerator: number; denominator: number } | null
    percent: number | null
  }): Promise<void> {
    await expect
      .poll(async () => {
        const readout = await this.read('readout')
        return (
          readout && { ships: readout.ships, fraction: readout.fraction, percent: readout.percent }
        )
      })
      .toEqual(expected)
  }

  async verifyRefusalSign(expected: 'shake' | 'flash' | null): Promise<void> {
    await expect.poll(async () => (await this.read('readout'))?.refusal ?? null).toBe(expected)
  }

  async verifyHint(step: HintStep | null): Promise<void> {
    await expect.poll(async () => (await this.read('hint'))?.step ?? null).toBe(step)
  }

  async verifyHintAimedAt(id: PlanetId): Promise<void> {
    const planet = await this.planet(id)
    await expect
      .poll(async () => {
        const target = (await this.read('hint'))?.target
        return target
          ? Math.hypot(target.x - planet.x, target.y - planet.y) <= planet.radius
          : false
      })
      .toBe(true)
  }

  async verifyHandStill(): Promise<void> {
    const first = await this.readHand()
    await this.page.waitForTimeout(700)
    expect(await this.readHand()).toEqual(first)
    expect((await this.read('hint'))?.still).toBe(true)
  }

  async verifyHandMoves(): Promise<void> {
    const first = await this.readHand()
    await expect.poll(async () => await this.readHand()).not.toEqual(first)
    expect((await this.read('hint'))?.still).toBe(false)
  }

  private async readHand(): Promise<HookHint['hand'] | undefined> {
    return (await this.read('hint'))?.hand
  }

  async verifyFleets(expected: HookFleet[]): Promise<void> {
    await expect.poll(() => this.read('fleets')).toEqual(expected)
  }

  async verifyOutcome(outcome: Outcome): Promise<void> {
    await expect.poll(() => this.read('outcome')).toBe(outcome)
  }

  async verifyWinShown(): Promise<void> {
    await expect(this.won).toBeVisible()
  }

  async verifyWinNotShown(): Promise<void> {
    await expect(this.won).toBeHidden()
  }

  async pause(): Promise<void> {
    await this.pauseButton.click()
  }

  async resume(): Promise<void> {
    await this.resumeButton.click()
  }

  async restart(): Promise<void> {
    await this.restartButton.click()
  }

  async hidePage(): Promise<void> {
    await this.setPageVisibility('hidden')
  }

  async showPage(): Promise<void> {
    await this.setPageVisibility('visible')
  }

  async verifyPauseScreenShown(): Promise<void> {
    await expect(this.pauseScreen).toBeVisible()
  }

  async verifyPauseScreenHidden(): Promise<void> {
    await expect(this.pauseScreen).toBeHidden()
  }

  async toggleMute(): Promise<void> {
    await this.muteButton.click()
  }

  async verifyMuted(muted: boolean): Promise<void> {
    await expect(this.muteButton).toHaveAttribute('aria-pressed', String(muted))
  }

  async verifySoundsPlayed(expected: string[]): Promise<void> {
    await expect.poll(() => this.soundLog().then((log) => log.played)).toEqual(expected)
  }

  async verifySoundUnlocks(expected: number): Promise<void> {
    await expect.poll(() => this.soundLog().then((log) => log.unlocks)).toBe(expected)
  }

  private soundLog(): Promise<{ unlocks: number; played: string[] }> {
    return this.page.evaluate((key) => {
      const driver = (
        globalThis as unknown as Record<
          string,
          { unlocks: number; played: { name: string }[] } | undefined
        >
      )[key]
      return { unlocks: driver?.unlocks ?? 0, played: (driver?.played ?? []).map((p) => p.name) }
    }, FAKE_SOUND_KEY)
  }

  async verifyThemeButtonVisible(): Promise<void> {
    await expect(this.themeButton).toBeVisible()
  }

  async openThemePicker(): Promise<void> {
    await this.themeButton.click()
    await expect(this.themePicker).toBeVisible()
  }

  async verifyThemePickerClosed(): Promise<void> {
    await expect(this.themePicker).toBeHidden()
  }

  async pressEscape(): Promise<void> {
    await this.page.keyboard.press('Escape')
  }

  async tapOutsideThemePicker(): Promise<void> {
    await this.page.mouse.click(12, this.page.viewportSize()!.height - 12)
  }

  async tapJourneyStopUnderThemePicker(level: number): Promise<void> {
    await this.tapJourneyStop(level)
  }

  async verifyThemeButtonHidden(): Promise<void> {
    await expect(this.themeButton).toBeHidden()
  }

  async verifyThemeChoices(expected: { name: string; locked: string | null }[]): Promise<void> {
    await expect
      .poll(() =>
        this.themePicker.getByRole('button').evaluateAll((buttons) =>
          buttons.map((button) => ({
            name: button.getAttribute('data-theme-name'),
            locked: button.getAttribute('data-locked'),
          })),
        ),
      )
      .toEqual(expected)
  }

  async chooseTheme(name: string): Promise<void> {
    await this.themePicker.getByRole('button', { name, exact: true }).click()
  }

  async verifyThemeChosen(name: string): Promise<void> {
    await expect(this.themePicker.getByRole('button', { name, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  }

  async verifyThemeLockedUntilLevel(name: string, level: number): Promise<void> {
    const option = this.themePicker.getByRole('button', { name: `${name} locked`, exact: true })
    await expect(option).toHaveAttribute('data-locked', String(level))
    await expect(option).toHaveText(String(level))
  }

  async verifyLockedThemeCannotBeChosen(name: string): Promise<void> {
    await expect(
      this.themePicker.getByRole('button', { name: `${name} locked`, exact: true }),
    ).toBeDisabled()
  }

  async verifyLockedOptionDimsPreviewNotMark(name: string): Promise<void> {
    const option = this.themePicker.getByRole('button', { name: `${name} locked`, exact: true })
    const opacityOf = (selector: string) =>
      option.locator(selector).evaluate((el) => getComputedStyle(el).opacity)
    await expect.poll(() => opacityOf(':scope > svg')).not.toBe('1')
    await expect.poll(() => opacityOf(':scope > span svg')).toBe('1')
  }

  async verifyJourneyLabel(label: string): Promise<void> {
    await expect(this.journey).toHaveAttribute('aria-label', label)
  }

  async verifyBackground(which: 'journey' | 'board', colour: string): Promise<void> {
    const canvas = which === 'journey' ? this.journey : this.board
    await expect
      .poll(() =>
        canvas.evaluate((el) => {
          const pixel = (el as HTMLCanvasElement).getContext('2d')!.getImageData(2, 2, 1, 1).data
          return `#${[...pixel.slice(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('')}`
        }),
      )
      .toBe(colour)
  }

  async verifyMenuToken(menu: 'pause' | 'picker', token: string, value: string): Promise<void> {
    const element = menu === 'pause' ? this.pauseScreen : this.themePicker
    await expect
      .poll(() =>
        element.evaluate((el, name) => getComputedStyle(el).getPropertyValue(name).trim(), token),
      )
      .toBe(value)
  }

  async verifyLaunchSoundFrom(hz: number): Promise<void> {
    await expect
      .poll(() =>
        this.page.evaluate((key) => {
          const driver = (
            globalThis as unknown as Record<
              string,
              { played: { name: string; recipe: { from: number }[] }[] } | undefined
            >
          )[key]
          return driver?.played.findLast((p) => p.name === 'launch')?.recipe[0]?.from ?? null
        }, FAKE_SOUND_KEY),
      )
      .toBe(hz)
  }

  async snapshot(): Promise<BoardSnapshot> {
    const planets = await this.read('planets')
    return {
      planets: planets.map(({ owner, ships }) => ({ owner, ships })),
      fleets: await this.read('fleets'),
    }
  }

  async verifyBoardIs(expected: BoardSnapshot): Promise<void> {
    expect(await this.snapshot()).toEqual(expected)
  }

  private async setPageVisibility(state: 'hidden' | 'visible'): Promise<void> {
    await this.page.evaluate((visibilityState) => {
      Object.defineProperty(document, 'visibilityState', {
        value: visibilityState,
        configurable: true,
      })
      document.dispatchEvent(new Event('visibilitychange'))
    }, state)
  }

  async verifyLostShown(): Promise<void> {
    await expect(this.retry).toBeVisible()
  }

  async verifyLostNotShown(): Promise<void> {
    await expect(this.retry).toBeHidden()
  }

  async tapRetry(): Promise<void> {
    await this.retry.click()
  }

  private async planet(id: PlanetId) {
    const planet = (await this.read('planets')).find((p) => p.id === id)
    if (!planet) throw new Error(`no planet ${id} on the board`)
    return planet
  }

  private async tapAt(x: number, y: number): Promise<void> {
    await this.tapOn(this.board, x, y)
  }

  private async tapOn(target: Locator, x: number, y: number): Promise<void> {
    const box = await target.boundingBox()
    if (!box) throw new Error('the canvas is not on screen')
    if (this.touch) await this.page.touchscreen.tap(box.x + x, box.y + y)
    else await this.page.mouse.click(box.x + x, box.y + y)
  }

  private read<K extends keyof FleetTestHook>(name: K): Promise<ReturnType<FleetTestHook[K]>> {
    return this.board.evaluate(
      (el, { key, name }) => {
        const hook = (el as unknown as Record<string, FleetTestHook | undefined>)[key]
        if (!hook) throw new Error('the board has no test hook')
        return hook[name]() as ReturnType<FleetTestHook[K]>
      },
      { key: TEST_HOOK_KEY, name },
    )
  }

  /** The colour drawn just inside a planet's disc on the board, as [r, g, b, a]. */
  async planetColour(id: PlanetId): Promise<number[]> {
    const planet = await this.planet(id)
    return this.pixel(this.board, planet.x - planet.radius * 0.4, planet.y + planet.radius * 0.4)
  }

  /** The colour drawn just inside a stop's disc, as [r, g, b, a]. */
  async journeyStopColour(level: number): Promise<number[]> {
    const stop = (await this.readJourney()).find((s) => s.kind === 'level' && s.level === level)
    if (!stop) throw new Error(`no stop for level ${level} on the journey`)
    return this.pixel(this.journey, stop.x - stop.radius * 0.4, stop.y + stop.radius * 0.4)
  }

  /** The journey's background in an empty corner, as a flat list of [r, g, b, a] pixels. */
  async journeyBackground(): Promise<number[]> {
    return this.journey.evaluate((el) => {
      const canvas = el as HTMLCanvasElement
      const ratio = canvas.width / canvas.clientWidth
      const size = Math.round(24 * ratio)
      return [
        ...canvas
          .getContext('2d')!
          .getImageData(Math.round(16 * ratio), canvas.height - Math.round(40 * ratio), size, size)
          .data,
      ]
    })
  }

  private pixel(canvas: Locator, x: number, y: number): Promise<number[]> {
    return canvas.evaluate(
      (el, at) => {
        const canvas = el as HTMLCanvasElement
        const ratio = canvas.width / canvas.clientWidth
        const pixel = canvas
          .getContext('2d')!
          .getImageData(Math.round(at.x * ratio), Math.round(at.y * ratio), 1, 1).data
        return [...pixel]
      },
      { x, y },
    )
  }

  private readJourney(): Promise<HookStop[]> {
    return this.journey.evaluate((el, key) => {
      const hook = (el as unknown as Record<string, JourneyTestHook | undefined>)[key]
      if (!hook) throw new Error('the journey has no test hook')
      return hook.stops()
    }, JOURNEY_HOOK_KEY)
  }

  private async boardSize(): Promise<{ width: number; height: number }> {
    const box = await this.board.boundingBox()
    return { width: Math.round(box?.width ?? 0), height: Math.round(box?.height ?? 0) }
  }
}

function settingButtons(settings: Partial<SandboxSettings>): string[] {
  const names: string[] = []
  if (settings.cut) names.push(`cut ${settings.cut}`)
  if (settings.readout) names.push(`readout ${settings.readout}`)
  if (settings.foe) names.push(`foe ${settings.foe}`)
  if (settings.size) names.push(`map ${settings.size}`)
  return names
}
