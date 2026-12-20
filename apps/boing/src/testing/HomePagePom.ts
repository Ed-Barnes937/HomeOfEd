import { readFile } from 'node:fs/promises'

import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'
import { type CDPSession, type Locator } from '@playwright/test'

import { ARENA, type MapPart, type PartView, type Snapshot } from '../engine/index.ts'
import { BOING_TEST_HOOK_KEY, type BoingTestHook } from '../runner/onScreen/testHook.ts'
import { BOING_RELOAD_KEY, BOING_SHELF_KEY, type BoingShelfHook } from './shelfProtocol.ts'
import { type RecordedVoice } from '../sound/index.ts'
import { type Ghost } from '../themes/index.ts'
import { BOING_SOUND_KEY, type BoingSoundHook } from './soundProtocol.ts'

const PICTURE_SIDES = [
  [242, 140, 40],
  [31, 169, 156],
]

export type Side = 'Left' | 'Right'

const MOTIONS = ['shake', 'wiggle', 'pop'] as const

export type Motion = (typeof MOTIONS)[number]

interface SeenLook {
  readonly el: Element
  readonly outline: string
  readonly look: string
  readonly box: DOMRect
}

interface WatchedCues {
  readonly motionsStarted: {
    readonly name: string
    readonly path: EventTarget[]
    readonly easing: string
  }[]
  readonly looksSeen: SeenLook[]
  readonly arenaDraws: { count: number; build: number }
}

export interface ShownHalf {
  readonly side: string | null
  readonly x: number
  readonly outline: string
}

export type ControlName = 'Play' | 'Pause' | 'Reset' | '1x speed' | '2x speed' | '4x speed'

export type RingButtonName =
  'Turn left' | 'Turn right' | 'Longer' | 'Shorter' | 'Stops shots' | 'Spins clockwise' | 'Bin'

const SLIDE_STEPS = 5

export interface LimitRow {
  readonly filled: readonly string[]
  readonly hollow: number
}

export interface Box {
  readonly left: number
  readonly top: number
  readonly right: number
  readonly bottom: number
}

export interface PictureColours {
  readonly orangeLeft: number
  readonly orangeRight: number
  readonly tealLeft: number
  readonly tealRight: number
}

export class HomePagePom extends BasePage {
  private touch = false
  private cdp: CDPSession | null = null
  private pointer = { x: 0, y: 0 }
  readonly arena = this.page.getByTestId('arena')
  readonly result = this.page.getByTestId('match-result')
  readonly resultMark = this.result.getByTestId('result-mark')
  readonly tray = this.page.getByRole('group', { name: 'Parts' })
  readonly ring = this.page.getByRole('group', { name: 'Ring' })
  readonly ringBubble = this.ring.getByTestId('ring-bubble')
  readonly shelfButton = this.page.getByRole('button', { name: 'Shelf', exact: true })
  readonly shelf = this.page.getByRole('group', { name: 'Shelf' })
  readonly undo = this.page.getByRole('button', { name: 'Undo', exact: true })
  readonly clearAll = this.page.getByRole('button', { name: 'Clear all', exact: true })
  readonly clearEverything = this.page.getByRole('button', {
    name: 'Clear everything',
    exact: true,
  })
  readonly keepEverything = this.page.getByRole('button', { name: 'Keep everything', exact: true })
  readonly bareHalf = this.page.getByTestId('bare-half')
  readonly chain = this.page.getByRole('button', { name: 'Mirror link', exact: true })
  readonly home = this.page.getByRole('link', { name: 'Home', exact: true })
  readonly player = this.page.getByTestId('player')
  readonly runControls = this.page.getByRole('group', { name: 'Run controls' })
  readonly editTools = this.page.getByRole('group', { name: 'Edit' })

  async boxOf(owner: Locator): Promise<Box> {
    const { x, y, width, height } = (await owner.boundingBox())!
    return { left: x, top: y, right: x + width, bottom: y + height }
  }

  shelfMap(name: string) {
    return this.shelf.getByRole('button', { name, exact: true })
  }

  shelfNameTag(position: number) {
    return this.shelf.getByRole('button', { name: new RegExp(`^Name map ${position}(,|$)`) })
  }

  shelfNameField(position: number) {
    return this.shelf.getByRole('textbox', { name: `Name map ${position}`, exact: true })
  }

  async openShelf(): Promise<void> {
    await this.shelfButton.click()
    await expect(this.shelf).toBeVisible()
  }

  async shelfNames(): Promise<(string | null)[]> {
    return this.shelf
      .getByRole('button')
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label')))
  }

  async ownMapNames(): Promise<(string | null)[]> {
    return (await this.shelfNames()).filter((name) => /^Map \d+$/.test(name ?? ''))
  }

  async shelfRoundButtonBoxes(): Promise<Box[]> {
    return this.shelf.getByRole('button').evaluateAll((buttons) =>
      buttons
        .filter((button) => /^(Save map|Bin map|Bin it|Keep it)/.test(button.ariaLabel ?? ''))
        .map((button) => {
          const { left, top, right, bottom } = button.getBoundingClientRect()
          return { left, top, right, bottom }
        }),
    )
  }

  async shelfBoxesLabelled(pattern: RegExp): Promise<Box[]> {
    return this.shelf.locator('[aria-label]').evaluateAll(
      (labelled, source) =>
        labelled
          .filter((element) => new RegExp(source).test(element.ariaLabel ?? ''))
          .map((element) => {
            const { left, top, right, bottom } = element.getBoundingClientRect()
            return { left, top, right, bottom }
          }),
      pattern.source,
    )
  }

  async pictureColours(name: string): Promise<PictureColours | null> {
    return this.shelfMap(name)
      .locator('img')
      .evaluate(async (img: HTMLImageElement, [orange, teal]) => {
        if (!img.src) return null
        await img.decode()
        const canvas = document.createElement('canvas')
        canvas.width = img.naturalWidth
        canvas.height = img.naturalHeight
        const context = canvas.getContext('2d', { willReadFrequently: true })!
        context.drawImage(img, 0, 0)
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
        const near = (at: number, [r, g, b]: number[]) =>
          Math.abs(data[at]! - r!) + Math.abs(data[at + 1]! - g!) + Math.abs(data[at + 2]! - b!) <
          24
        const counts = { orangeLeft: 0, orangeRight: 0, tealLeft: 0, tealRight: 0 }
        for (let at = 0; at < data.length; at += 4) {
          const left = (at / 4) % canvas.width < canvas.width / 2
          if (near(at, orange!)) counts[left ? 'orangeLeft' : 'orangeRight'] += 1
          if (near(at, teal!)) counts[left ? 'tealLeft' : 'tealRight'] += 1
        }
        return counts
      }, PICTURE_SIDES)
  }

  async ownMapIds(): Promise<string[]> {
    return this.page.evaluate(
      (key) =>
        (globalThis as unknown as Record<string, BoingShelfHook>)
          [key]!.shelf.slots()
          .map((slot) => slot.id),
      BOING_SHELF_KEY,
    )
  }

  async plantInStorage(slot: number, text: string): Promise<void> {
    await this.page.evaluate(
      ([key, id, value]) =>
        (globalThis as unknown as Record<string, BoingShelfHook>)[key!]!.storage.setItem(
          `boing.map.${id}`,
          value!,
        ),
      [BOING_SHELF_KEY, String(slot), text],
    )
  }

  async loadFiles(files: { name: string; text: string }[]): Promise<void> {
    const chooser = this.page.waitForEvent('filechooser')
    await this.shelfMap('Load maps').click()
    await (
      await chooser
    ).setFiles(
      files.map(({ name, text }) => ({
        name,
        mimeType: 'application/json',
        buffer: Buffer.from(text),
      })),
    )
  }

  async saveMapFile(name: string): Promise<string> {
    return (await this.downloadMapFile(name)).text
  }

  async downloadMapFile(name: string): Promise<{ fileName: string; text: string }> {
    const waiting = this.page.waitForEvent('download')
    await this.shelfMap(name).click()
    const download = await waiting
    return {
      fileName: download.suggestedFilename(),
      text: await readFile(await download.path(), 'utf8'),
    }
  }

  async openMapId(): Promise<string | null> {
    return this.page.evaluate(
      (key) => (globalThis as unknown as Record<string, BoingShelfHook>)[key]!.shelf.device().open,
      BOING_SHELF_KEY,
    )
  }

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
    await this.hookIsSet()
    return this.arena.evaluate(
      (arena, [side, key]) =>
        new Promise<string>((resolve, reject) => {
          const canvas = arena as HTMLCanvasElement
          const tries = { left: 60 }
          const read = () => {
            ;(arena as unknown as Record<string, BoingTestHook>)[key]!.redraw?.()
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
          }
          read()
        }),
      [side, BOING_TEST_HOOK_KEY] as const,
    )
  }

  async arenaShown({ withoutFurniture = false } = {}): Promise<Buffer> {
    if (!withoutFurniture) return this.arena.screenshot()
    return this.arena.screenshot({
      style:
        'body *:not([data-testid="arena"], [data-testid="arena"] *, :has([data-testid="arena"])) { visibility: hidden !important }',
    })
  }

  async redrawArena(): Promise<void> {
    await this.hookIsSet()
    await this.arena.evaluate(
      (arena, key) =>
        new Promise<void>((resolve) => {
          ;(arena as unknown as Record<string, BoingTestHook>)[key]!.redraw?.()
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        }),
      BOING_TEST_HOOK_KEY,
    )
  }

  trayPart(name: string) {
    return this.tray.getByRole('button', { name, exact: true })
  }

  async verifyIsShown(): Promise<void> {
    await this.watchCues()
    await expect(this.page.getByTestId('game-page')).toBeAttached()
    await expect(this.arena).toBeVisible()
  }

  ringButton(name: RingButtonName) {
    return this.ring.getByRole('button', { name, exact: true })
  }

  async ringButtonNames(): Promise<(string | null)[]> {
    return this.ring
      .getByRole('button')
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label')))
  }

  async ringButtonBoxes(): Promise<Box[]> {
    return this.ring.getByRole('button').evaluateAll((buttons) =>
      buttons.map((button) => {
        const { left, top, right, bottom } = button.getBoundingClientRect()
        return { left, top, right, bottom }
      }),
    )
  }

  async onScreen(box: Box): Promise<Box> {
    const topLeft = await this.onArena(box.left, box.top)
    const bottomRight = await this.onArena(box.right, box.bottom)
    return { left: topLeft.x, top: topLeft.y, right: bottomRight.x, bottom: bottomRight.y }
  }

  async pressRing(name: RingButtonName, times = 1): Promise<void> {
    for (let press = 0; press < times; press++) await this.ringButton(name).click()
  }

  async ringButtonCentre(name: RingButtonName): Promise<{ x: number; y: number }> {
    const box = (await this.ringButton(name).boundingBox())!
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }

  async touchRingButton(name: RingButtonName): Promise<void> {
    const centre = await this.ringButtonCentre(name)
    this.pointer = centre
    await this.touchEvent('touchStart', centre)
  }

  async tapScreenSpot(spot: { x: number; y: number }, times = 1): Promise<void> {
    for (let tap = 0; tap < times; tap++) await this.page.mouse.click(spot.x, spot.y)
  }

  async buildPart(id: number): Promise<MapPart | undefined> {
    await this.hookIsSet()
    return this.arena.evaluate(
      (el, { key, id }) =>
        (el as unknown as Record<string, BoingTestHook>)
          [key]!.build?.()
          .parts.find((part) => part.id === id),
      { key: BOING_TEST_HOOK_KEY, id },
    )
  }

  async buildParts(): Promise<MapPart[]> {
    await this.hookIsSet()
    return this.arena.evaluate(
      (el, key) => [
        ...((el as unknown as Record<string, BoingTestHook>)[key]!.build?.().parts ?? []),
      ],
      BOING_TEST_HOOK_KEY,
    )
  }

  async dragArena(from: { x: number; y: number }, to: { x: number; y: number }): Promise<void> {
    await this.pressArena(from.x, from.y)
    await this.slideTo(to.x, to.y)
    await this.lift()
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

  async soundPans(): Promise<number[]> {
    return this.page.evaluate(
      (key) =>
        (globalThis as unknown as Record<string, BoingSoundHook>)[key]!.output.played.map(
          ({ pan }) => pan,
        ),
      BOING_SOUND_KEY,
    )
  }

  async recordingsPlayed(): Promise<RecordedVoice[]> {
    return this.page.evaluate(
      (key) =>
        (globalThis as unknown as Record<string, BoingSoundHook>)[key]!.output.played.flatMap(
          ({ voice }) => (voice.kind === 'recorded' ? [voice] : []),
        ),
      BOING_SOUND_KEY,
    )
  }

  async setTabHidden(hidden: boolean): Promise<void> {
    await this.page.evaluate((next) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => next })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  }

  async openSoundBoard(): Promise<void> {
    await this.page.evaluate(() => {
      window.history.pushState({}, '', '/sound-board')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    await expect(this.page.getByTestId('sound-board-page')).toBeVisible()
  }

  soundBoardButton(sound: string, button: string): Locator {
    return this.page.getByRole('group', { name: sound, exact: true }).getByRole('button', {
      name: button,
      exact: true,
    })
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

  async pressArena(x: number, y: number): Promise<void> {
    const at = await this.onArena(x, y)
    this.pointer = at
    if (this.touch) return this.touchEvent('touchStart', at)
    await this.page.mouse.move(at.x, at.y)
    await this.page.mouse.down()
  }

  async slideTo(x: number, y: number): Promise<void> {
    const to = await this.onArena(x, y)
    if (!this.touch) return this.page.mouse.move(to.x, to.y, { steps: SLIDE_STEPS })
    const from = this.pointer
    for (let step = 1; step <= SLIDE_STEPS; step++) {
      const share = step / SLIDE_STEPS
      await this.touchEvent('touchMove', {
        x: from.x + (to.x - from.x) * share,
        y: from.y + (to.y - from.y) * share,
      })
    }
    this.pointer = to
  }

  async lift(): Promise<void> {
    if (this.touch) return this.touchEvent('touchEnd')
    await this.page.mouse.up()
  }

  async pxPerStep(): Promise<number> {
    return (await this.arena.boundingBox())!.width / ARENA.width
  }

  private async touchEvent(
    type: 'touchStart' | 'touchMove' | 'touchEnd',
    at?: { x: number; y: number },
  ): Promise<void> {
    this.cdp ??= await this.page.context().newCDPSession(this.page)
    await this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] })
  }

  async ghost(): Promise<Ghost | null> {
    await this.hookIsSet()
    return this.arena.evaluate(
      (el, key) => (el as unknown as Record<string, BoingTestHook>)[key]!.ghost?.() ?? null,
      BOING_TEST_HOOK_KEY,
    )
  }

  private async onArena(x: number, y: number): Promise<{ x: number; y: number }> {
    const box = (await this.arena.boundingBox())!
    return {
      x: box.x + (x / ARENA.width) * box.width,
      y: box.y + (y / ARENA.height) * box.height,
    }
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

  async motionStarts(owner: Locator, motion: Motion): Promise<number> {
    return owner.evaluate(
      (el, motion) =>
        new Promise<number>((resolve) => {
          let frames = 3
          requestAnimationFrame(function wait() {
            frames -= 1
            if (frames > 0) return requestAnimationFrame(wait)
            resolve(
              (window as unknown as WatchedCues).motionsStarted.filter(
                ({ name, path }) => name.includes(motion) && path.includes(el),
              ).length,
            )
          })
        }),
      motion,
    )
  }

  async motionEasings(owner: Locator, motion: Motion): Promise<string[]> {
    return owner.evaluate(
      (el, motion) =>
        (window as unknown as WatchedCues).motionsStarted
          .filter(({ name, path }) => name.includes(motion) && path.includes(el))
          .map(({ easing }) => easing),
      motion,
    )
  }

  async easingsNow(owner: Locator): Promise<string[]> {
    return owner.evaluate((el) =>
      el
        .getAnimations({ subtree: true })
        .filter((animation): animation is CSSAnimation => animation instanceof CSSAnimation)
        .map(
          ({ effect }) =>
            getComputedStyle((effect as KeyframeEffect).target!).animationTimingFunction,
        ),
    )
  }

  async motionsNow(owner: Locator): Promise<Motion[]> {
    return owner.evaluate((el, motions) => {
      const running = el
        .getAnimations({ subtree: true })
        .filter((animation): animation is CSSAnimation => animation instanceof CSSAnimation)
      return running.flatMap(({ animationName }) =>
        motions.filter((motion) => animationName.includes(motion)),
      )
    }, MOTIONS)
  }

  private async watchCues(): Promise<void> {
    await this.page.evaluate((key) => {
      if ('motionsStarted' in window) return
      const cues: WatchedCues = {
        motionsStarted: [],
        looksSeen: [],
        arenaDraws: { count: 0, build: 0 },
      }
      Object.assign(window, cues)
      const clear = Object.getOwnPropertyDescriptor(WebGL2RenderingContext.prototype, 'clear')!
        .value as (this: WebGL2RenderingContext, mask: GLbitfield) => void
      WebGL2RenderingContext.prototype.clear = function (mask) {
        if (this.canvas instanceof HTMLCanvasElement && this.canvas.dataset.testid === 'arena') {
          cues.arenaDraws.count += 1
          const hook = (this.canvas as unknown as Record<string, BoingTestHook | undefined>)[key]
          if (hook?.build) cues.arenaDraws.build += 1
        }
        clear.call(this, mask)
      }
      document.addEventListener('animationstart', (event) =>
        cues.motionsStarted.push({
          name: event.animationName,
          path: event.composedPath(),
          easing: getComputedStyle(event.target as Element).animationTimingFunction,
        }),
      )
      const sample = (el: Element): SeenLook => {
        const style = getComputedStyle(el)
        return {
          el,
          outline: style.outlineStyle,
          look: [style.outlineStyle, style.outlineColor, style.borderColor].join(' '),
          box: el.getBoundingClientRect(),
        }
      }
      const changed = new Set<Element>()
      const painted = { looks: [] as SeenLook[], next: false }
      const paint = () => {
        painted.next = false
        for (const seen of painted.looks) {
          if (seen.el.isConnected && sample(seen.el).look === seen.look) cues.looksSeen.push(seen)
        }
        painted.looks = [...changed].filter((el) => el.isConnected).map(sample)
        changed.clear()
        if (painted.looks.length > 0) awaitPaint()
      }
      const awaitPaint = () => {
        if (painted.next) return
        painted.next = true
        requestAnimationFrame(paint)
      }
      const see = (el: Element) => {
        changed.add(el)
        awaitPaint()
      }
      new MutationObserver((changes) => {
        for (const change of changes) {
          if (change.target instanceof Element && change.type === 'attributes') see(change.target)
          for (const added of change.addedNodes) if (added instanceof Element) see(added)
        }
      }).observe(document.documentElement, { subtree: true, childList: true, attributes: true })
    }, BOING_TEST_HOOK_KEY)
  }

  async arenaDraws(): Promise<number> {
    return this.page.evaluate(() => (window as unknown as WatchedCues).arenaDraws.count)
  }

  async buildDraws(): Promise<number> {
    return this.page.evaluate(() => (window as unknown as WatchedCues).arenaDraws.build)
  }

  async cueMark(): Promise<number> {
    return this.page.evaluate(
      () =>
        new Promise<number>((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() =>
              resolve((window as unknown as WatchedCues).looksSeen.length),
            ),
          ),
        ),
    )
  }

  async arenaDrawsOver(frames: number): Promise<number> {
    return this.page.evaluate(
      (frames) =>
        new Promise<number>((resolve) => {
          const { arenaDraws } = window as unknown as WatchedCues
          const from = arenaDraws.count
          let left = frames
          requestAnimationFrame(function wait() {
            left -= 1
            if (left > 0) requestAnimationFrame(wait)
            else resolve(arenaDraws.count - from)
          })
        }),
      frames,
    )
  }

  async lookOf(owner: Locator): Promise<string> {
    return owner.evaluate((el) => {
      const style = getComputedStyle(el)
      return [style.outlineStyle, style.outlineColor, style.borderColor].join(' ')
    })
  }

  async looksSeen(owner: Locator, since: number): Promise<string[]> {
    return owner.evaluate(
      (el, since) =>
        (window as unknown as WatchedCues).looksSeen
          .slice(since)
          .filter((seen) => seen.el === el)
          .map(({ look }) => look),
      since,
    )
  }

  async outlinesSeen(owner: Locator, since: number): Promise<string[]> {
    return owner.evaluate(
      (el, since) =>
        (window as unknown as WatchedCues).looksSeen
          .slice(since)
          .filter((seen) => seen.el === el)
          .map(({ outline }) => outline),
      since,
    )
  }

  async bareHalvesShown(since: number): Promise<ShownHalf[]> {
    return this.page.evaluate(
      (since) =>
        (window as unknown as WatchedCues).looksSeen
          .slice(since)
          .filter(({ el }) => el.getAttribute('data-testid') === 'bare-half')
          .map(({ el, box, outline }) => ({
            side: el.getAttribute('data-side'),
            x: box.x,
            outline,
          })),
      since,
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

  async savedMap(): Promise<unknown> {
    return this.page.evaluate((key) => {
      const { shelf } = (globalThis as unknown as Record<string, BoingShelfHook>)[key]!
      const open = shelf.device().open
      const slot = shelf.slots().find((found) => found.id === open)
      return slot && 'map' in slot ? slot.map : null
    }, BOING_SHELF_KEY)
  }

  async savedMirrorLink(): Promise<boolean | null> {
    return this.page.evaluate((key) => {
      const { shelf } = (globalThis as unknown as Record<string, BoingShelfHook>)[key]!
      const open = shelf.device().open
      const slot = shelf.slots().find((found) => found.id === open)
      return slot && 'map' in slot ? slot.map.mirrorLink : null
    }, BOING_SHELF_KEY)
  }

  async unlink(): Promise<void> {
    await this.chain.click()
    await expect(this.chain).toHaveAttribute('aria-pressed', 'false')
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
