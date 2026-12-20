import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'
import type { Locator, Page } from '@playwright/test'

import type { AppEntry } from '../pages/appRegistry.ts'
import { EXTRA_APPS_KEY, PROBE_TOYS_KEY, SANDBOX_OFF_KEY } from './homeFixture.ts'
import {
  CORNER_PROBE,
  POURING_PROBE,
  PROBE_LOG_KEY,
  type ProbeEntry,
  READING_PROBE,
  SAND_PROBE,
  TOP_LEFT_PROBE,
} from './probeToys.ts'

type Box = { x: number; y: number; width: number; height: number }
type Point = { x: number; y: number }
type DrawnText = { text: string; x: number; y: number; width: number; size: number }

const WOTD_CAPTION = 'do you know the meaning of'

const TAP_SLOP = 8
const PROBES = [POURING_PROBE, READING_PROBE, CORNER_PROBE]

const intersects = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

export class SandboxPom extends BasePage {
  static async givenSwitchedOff(page: Page, ids: string[]): Promise<void> {
    await page.evaluate(
      ({ key, value }) => ((globalThis as unknown as Record<string, unknown>)[key] = value),
      {
        key: SANDBOX_OFF_KEY,
        value: ids,
      },
    )
  }

  static async givenAppAddedToRegistry(page: Page, app: AppEntry): Promise<void> {
    await page.evaluate(
      ({ key, value }) => ((globalThis as unknown as Record<string, unknown>)[key] = value),
      {
        key: EXTRA_APPS_KEY,
        value: [app],
      },
    )
  }

  static async givenProbeToys(page: Page): Promise<void> {
    await SandboxPom.givenToys(page, [POURING_PROBE, READING_PROBE])
  }

  static async givenToyWhoseLabelWantsTheCorner(page: Page): Promise<void> {
    await SandboxPom.givenToys(page, [CORNER_PROBE])
  }

  static async givenToyWhoseLabelWantsTheTopLeft(page: Page): Promise<void> {
    await SandboxPom.givenToys(page, [TOP_LEFT_PROBE])
  }

  static async givenToyCountingSand(page: Page): Promise<void> {
    await SandboxPom.givenToys(page, [SAND_PROBE])
  }

  private static async givenToys(page: Page, apps: AppEntry[]): Promise<void> {
    await page.evaluate(
      ({ appsKey, toysKey, apps }) => {
        const scope = globalThis as unknown as Record<string, unknown>
        scope[appsKey] = apps
        scope[toysKey] = true
      },
      { appsKey: EXTRA_APPS_KEY, toysKey: PROBE_TOYS_KEY, apps },
    )
  }

  static async countAnimationFrames(page: Page): Promise<() => Promise<number>> {
    await page.evaluate(() => {
      const scope = globalThis as unknown as { __frames: number }
      scope.__frames = 0
      const request = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (callback) => {
        scope.__frames += 1
        return request(callback)
      }
    })
    return () => page.evaluate(() => (globalThis as unknown as { __frames: number }).__frames)
  }

  static async recordCanvasText(page: Page): Promise<void> {
    await page.evaluate(() => {
      const scope = globalThis as unknown as { __canvasText: DrawnText[] }
      scope.__canvasText = []
      const proto = CanvasRenderingContext2D.prototype
      const original = (name: 'clearRect' | 'fillText'): ((...args: unknown[]) => void) =>
        Object.getOwnPropertyDescriptor(proto, name)!.value as (...args: unknown[]) => void
      const clear = original('clearRect')
      const fill = original('fillText')
      proto.clearRect = function (...args) {
        scope.__canvasText = []
        return clear.apply(this, args)
      }
      proto.fillText = function (text, x, y, maxWidth) {
        const size = Number(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] ?? 0)
        const width = this.measureText(text).width
        scope.__canvasText.push({ text, x, y, width, size })
        return maxWidth === undefined
          ? fill.call(this, text, x, y)
          : fill.call(this, text, x, y, maxWidth)
      }
    })
  }

  async verifyIsShown(): Promise<void> {
    await expect(this.page.locator('[data-home="sandbox"]')).toBeVisible()
    await expect(this.page.getByRole('heading', { name: 'home of ed' })).toBeAttached()
    await expect(this.page.locator('[data-home="sandbox"] canvas')).toBeVisible()
  }

  async verifyAppLink(name: string, href: string): Promise<void> {
    const link = this.apps().getByRole('link', { name, exact: true })
    await expect(link).toBeVisible()
    await expect(link).toBeInViewport({ ratio: 0.99 })
    await expect(link).toHaveAttribute('href', href)
  }

  async verifyComingSoonIsNotALink(name: string): Promise<void> {
    await expect(this.apps().getByText(name)).toBeVisible()
    await expect(this.apps().getByRole('link', { name })).toHaveCount(0)
  }

  async verifyAbsent(name: string): Promise<void> {
    await expect(this.apps().getByText(name, { exact: true })).toHaveCount(0)
  }

  async verifyReachableByKeyboard(names: readonly string[]): Promise<void> {
    const reached: string[] = []
    for (let i = 0; i < names.length + 6; i++) {
      await this.page.keyboard.press('Tab')
      reached.push(
        await this.page.evaluate(() => document.activeElement?.textContent?.trim() ?? ''),
      )
    }
    for (const name of names) expect(reached).toContain(name)
  }

  async verifyPlaying(name: string): Promise<void> {
    await expect(
      this.page.getByRole('link', { name: `Playing as ${name}. Switch player` }),
    ).toBeVisible()
  }

  async verifyLabelsKeepClear(): Promise<void> {
    await expect(this.labels().first()).toBeVisible()
    const labels = await this.boxes(this.labels())
    const chrome = [
      ...(await this.boxes(this.page.getByRole('link', { name: /^Sign in$|^Playing as / }))),
      ...(await this.boxes(this.page.getByRole('button', { name: 'homes', exact: true }))),
      ...(await this.boxes(this.page.getByRole('button', { name: 'Toggle light/dark theme' }))),
      ...(await this.boxes(this.allToysButton())),
    ]
    expect(chrome).toHaveLength(4)
    const hint = (await this.hint().isVisible()) ? await this.boxes(this.hint()) : []
    for (const [i, label] of labels.entries()) {
      for (const other of labels.slice(i + 1)) expect(intersects(label, other)).toBe(false)
      for (const corner of [...chrome, ...hint]) expect(intersects(label, corner)).toBe(false)
    }
    for (const box of hint) for (const corner of chrome) expect(intersects(box, corner)).toBe(false)
  }

  async verifyLinkTargetsAtLeast(size: number): Promise<void> {
    const links = this.page.locator('a[data-toy]')
    await expect(links.first()).toBeVisible()
    const reach = size / 2 - 0.5
    const offsets = [-reach, 0, reach].flatMap((dx) => [-reach, 0, reach].map((dy) => [dx, dy]))
    for (const link of await links.all()) {
      const hits = await link.evaluate((element, spots) => {
        const box = element.getBoundingClientRect()
        const x = box.x + box.width / 2
        const y = box.y + box.height / 2
        return spots.map(
          ([dx, dy]) => document.elementFromPoint(x + dx!, y + dy!)?.closest('a') === element,
        )
      }, offsets)
      expect(hits, `${await link.textContent()} target`).toEqual(offsets.map(() => true))
    }
  }

  async verifyOnlyPillInFloorBand(name: string, bandHeight: number): Promise<void> {
    await expect(this.labels().first()).toBeVisible()
    const floorY = this.page.viewportSize()!.height - bandHeight
    for (const label of await this.labels().all()) {
      const text = (await label.textContent())!
      const pillBottom = await label.evaluate(
        (element) =>
          element.getBoundingClientRect().bottom -
          parseFloat(getComputedStyle(element, '::after').bottom),
      )
      if (text === name) expect(pillBottom, `${text} label`).toBeGreaterThan(floorY)
      else expect(pillBottom, `${text} label`).toBeLessThanOrEqual(floorY)
    }
  }

  async verifyNoSidewaysScroll(): Promise<void> {
    const { scrollWidth, innerWidth } = await this.page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth)
  }

  async verifyHint(text: string): Promise<void> {
    await expect(this.hint()).toBeVisible()
    await expect(this.hint()).toHaveText(text)
    await expect(this.hint()).toBeInViewport({ ratio: 1 })
  }

  async verifyHintAboveTheSand(): Promise<void> {
    await this.waitForSettledStage()
    await this.page.waitForTimeout(1500)
    const hint = (await this.hint().boundingBox())!
    const sand = await this.page.evaluate((box) => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const scale = canvas.width / canvas.getBoundingClientRect().width
      const { data } = canvas
        .getContext('2d')!
        .getImageData(box.x * scale, box.y * scale, box.width * scale, box.height * scale)
      let count = 0
      for (let i = 0; i < data.length; i += 4) {
        const [r, g, b, a] = [data[i]!, data[i + 1]!, data[i + 2]!, data[i + 3]!]
        if (a === 255 && r > g && g > b && r - b > 90) count++
      }
      return count
    }, hint)
    expect(sand).toBe(0)
  }

  async verifyHintGone(): Promise<void> {
    await expect(this.hint()).toBeHidden()
  }

  async hoverLabel(name: string): Promise<void> {
    await this.waitForSettledStage()
    await this.apps().getByText(name, { exact: true }).hover()
  }

  async hoverToyIn(room: Box): Promise<void> {
    const at = await this.inkCentre(room)
    await this.page.mouse.move(at.x, at.y)
  }

  async tapToyIn(room: Box): Promise<void> {
    const at = await this.inkCentre(room)
    await this.page.touchscreen.tap(at.x, at.y)
  }

  async tabToLabel(name: string): Promise<void> {
    await this.waitForSettledStage()
    const link = this.apps().getByRole('link', { name, exact: true })
    for (let i = 0; i < 20; i++) {
      await this.page.keyboard.press('Tab')
      if (await link.evaluate((element) => element === document.activeElement)) return
    }
    throw new Error(`Tab never reached ${name}`)
  }

  async verifyBlurb(text: string): Promise<void> {
    await expect(this.blurb()).toBeVisible()
    await expect(this.blurb()).toHaveText(text)
    await expect(this.blurb()).toBeInViewport({ ratio: 1 })
  }

  async verifyNoBlurb(): Promise<void> {
    await expect(this.blurb()).toBeHidden()
  }

  async verifyBlurbKeepsClear(): Promise<void> {
    const blurb = (await this.blurb().boundingBox())!
    const chrome = [
      ...(await this.boxes(this.page.getByRole('link', { name: /^Sign in$|^Playing as / }))),
      ...(await this.boxes(this.page.getByRole('button', { name: 'homes', exact: true }))),
    ]
    expect(chrome).toHaveLength(2)
    for (const corner of chrome) expect(intersects(blurb, corner)).toBe(false)
  }

  async verifyLabelDescribedBy(name: string, blurb: string): Promise<void> {
    await expect(this.apps().getByRole('link', { name, exact: true })).toHaveAccessibleDescription(
      blurb,
    )
  }

  async verifyFallbackToyWithWorkingLink(name: string, href: string): Promise<void> {
    const link = this.apps().getByRole('link', { name, exact: true })
    await expect(link).toHaveAttribute('data-toy', 'fallback')
    await this.verifyAppLink(name, href)
    const label = (await link.boundingBox())!
    await expect
      .poll(() => this.paintedPixels({ ...label, y: label.y - 50, height: 50 }))
      .toBeGreaterThan(50)
    await this.page.route(`${href}/**`, (route) =>
      route.fulfill({ contentType: 'text/html', body: `<h1>${name}</h1>` }),
    )
    await link.click()
    await expect(this.page).toHaveURL(`${href}/`)
  }

  async verifyColoursApart(colours: readonly string[], area: Box): Promise<void> {
    await this.waitForSettledStage()
    const bounds = await Promise.all(colours.map((colour) => this.colourBounds(colour, area)))
    for (const [i, box] of bounds.entries()) {
      expect(box, colours[i]).not.toBeNull()
      for (const other of bounds.slice(i + 1)) expect(intersects(box!, other!)).toBe(false)
    }
  }

  async dragProbeOntoItsLabel(app: string): Promise<{ from: Point; to: Point }> {
    const from = await this.probeAt(app)
    const { name } = PROBES.find((probe) => probe.id === app)!
    const label = (await this.apps().getByRole('link', { name, exact: true }).boundingBox())!
    const to = {
      x: Math.round(label.x + label.width / 2),
      y: Math.round(label.y + label.height / 2),
    }
    expect(Math.hypot(to.x - from.x, to.y - from.y)).toBeGreaterThan(TAP_SLOP)
    await this.page.mouse.move(from.x, from.y)
    await this.page.mouse.down()
    await this.page.mouse.move(to.x, to.y, { steps: 6 })
    await this.page.mouse.up()
    return { from, to }
  }

  async pokeProbe(app: string): Promise<void> {
    await this.waitForSettledStage()
    const at = await this.probeAt(app)
    await this.page.mouse.click(at.x, at.y)
  }

  async roomAboveLabel(name: string, { width = 140, height = 108 } = {}): Promise<Box> {
    await this.waitForSettledStage()
    const label = (await this.apps().getByRole('link', { name, exact: true }).boundingBox())!
    return { x: label.x + label.width / 2 - width / 2, y: label.y - height - 2, width, height }
  }

  async verifyWordOfTheDayAsks(word: string): Promise<void> {
    await expect
      .poll(async () => (await this.wordOfTheDayText()).map(({ text }) => text).join(' '))
      .toBe(`${WOTD_CAPTION} "${word}"?`)
  }

  async verifyWordOfTheDayKeepsToItsRoom(roomWidth: number): Promise<void> {
    await this.waitForSettledStage()
    const own = (await this.apps().getByRole('link', { name: 'WOTD', exact: true }).boundingBox())!
    const neighbours = (await this.boxes(this.labels())).filter(
      (box) => box.x !== own.x || box.y !== own.y,
    )
    const centre = own.x + own.width / 2
    const lines = await this.wordOfTheDayText()
    expect(lines).toHaveLength(2)
    for (const { x, y, width, size } of lines) {
      const ink = { x, y: y - size * 0.8, width, height: size * 1.05 }
      expect(ink.x).toBeGreaterThanOrEqual(centre - roomWidth / 2)
      expect(ink.x + ink.width).toBeLessThanOrEqual(centre + roomWidth / 2)
      for (const label of neighbours) expect(intersects(ink, label)).toBe(false)
    }
  }

  async pokeToyIn(room: Box): Promise<void> {
    const at = await this.inkCentre(room)
    await this.page.mouse.click(at.x, at.y)
  }

  async dragToyIn(room: Box, to: Point): Promise<void> {
    const from = await this.inkCentre(room)
    await this.page.mouse.move(from.x, from.y)
    await this.page.mouse.down()
    await this.page.mouse.move(to.x, to.y, { steps: 8 })
    await this.page.mouse.up()
  }

  countColour(area: Box, colours: readonly string[]): Promise<number> {
    return this.page.evaluate(
      ({ box, hexes }) => {
        const wanted = new Set(hexes.map((hex) => hex.toLowerCase()))
        const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
        const scale = canvas.width / canvas.getBoundingClientRect().width
        const { data } = canvas
          .getContext('2d')!
          .getImageData(box.x * scale, box.y * scale, box.width * scale, box.height * scale)
        let count = 0
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] !== 255) continue
          const rgb = [data[i]!, data[i + 1]!, data[i + 2]!]
          if (wanted.has(`#${rgb.map((c) => c.toString(16).padStart(2, '0')).join('')}`)) count++
        }
        return count
      },
      { box: area, hexes: [...colours] },
    )
  }

  accentLook(area: Box): Promise<{ count: number; checksum: number }> {
    return this.page.evaluate((box) => {
      const root = document.querySelector<HTMLElement>('[data-home="sandbox"]')!
      const probe = document.createElement('canvas').getContext('2d')!
      probe.fillStyle = getComputedStyle(root).getPropertyValue('--accent').trim()
      probe.fillRect(0, 0, 1, 1)
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
      const canvas = root.querySelector('canvas')!
      const scale = canvas.width / canvas.getBoundingClientRect().width
      const { data } = canvas
        .getContext('2d')!
        .getImageData(box.x * scale, box.y * scale, box.width * scale, box.height * scale)
      let count = 0
      let checksum = 0
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] !== r || data[i + 1] !== g || data[i + 2] !== b || data[i + 3] !== 255) continue
        count++
        checksum = (checksum * 31 + i + 1) % 2147483647
      }
      return { count, checksum }
    }, area)
  }

  private colourBounds(colour: string, area: Box): Promise<Box | null> {
    return this.page.evaluate(
      ({ box, hex }) => {
        const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
        const scale = canvas.width / canvas.getBoundingClientRect().width
        const width = Math.round(box.width * scale)
        const { data } = canvas
          .getContext('2d')!
          .getImageData(box.x * scale, box.y * scale, width, box.height * scale)
        const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
        let left = Infinity
        let right = -Infinity
        let top = Infinity
        let bottom = -Infinity
        for (let i = 0; i < data.length; i += 4) {
          if (data[i] !== r || data[i + 1] !== g || data[i + 2] !== b || data[i + 3] !== 255)
            continue
          const column = (i / 4) % width
          const row = Math.floor(i / 4 / width)
          left = Math.min(left, column)
          right = Math.max(right, column)
          top = Math.min(top, row)
          bottom = Math.max(bottom, row)
        }
        if (right < left) return null
        return {
          x: box.x + left / scale,
          y: box.y + top / scale,
          width: (right - left + 1) / scale,
          height: (bottom - top + 1) / scale,
        }
      },
      { box: area, hex: colour },
    )
  }

  inkSpan(area: Box): Promise<number> {
    return this.page.evaluate((box) => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const scale = canvas.width / canvas.getBoundingClientRect().width
      const width = Math.round(box.width * scale)
      const { data } = canvas
        .getContext('2d')!
        .getImageData(box.x * scale, box.y * scale, width, box.height * scale)
      let left = Infinity
      let right = -Infinity
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] === 0) continue
        const column = ((i - 3) / 4) % width
        left = Math.min(left, column)
        right = Math.max(right, column)
      }
      return right < left ? 0 : (right - left + 1) / scale
    }, area)
  }

  private async inkCentre(room: Box): Promise<Point> {
    const at = await this.page.evaluate((box) => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const scale = canvas.width / canvas.getBoundingClientRect().width
      const width = Math.round(box.width * scale)
      const { data } = canvas
        .getContext('2d')!
        .getImageData(box.x * scale, box.y * scale, width, box.height * scale)
      let count = 0
      let sumX = 0
      let sumY = 0
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] === 0) continue
        const pixel = (i - 3) / 4
        sumX += pixel % width
        sumY += Math.floor(pixel / width)
        count++
      }
      return { x: box.x + sumX / count / scale, y: box.y + sumY / count / scale }
    }, room)
    return { x: Math.round(at.x), y: Math.round(at.y) }
  }

  roomLook(room: Box): Promise<{ painted: number; checksum: number }> {
    return this.page.evaluate((box) => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const scale = canvas.width / canvas.getBoundingClientRect().width
      const { data } = canvas
        .getContext('2d')!
        .getImageData(box.x * scale, box.y * scale, box.width * scale, box.height * scale)
      let painted = 0
      let checksum = 0
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue
        painted++
        const px = data[i]! + data[i + 1]! * 3 + data[i + 2]! * 7 + data[i + 3]! * 11
        checksum = (checksum * 31 + px * (i + 1)) % 2147483647
      }
      return { painted, checksum }
    }, room)
  }

  async verifyComingSoonAt(name: string, ring: Point): Promise<void> {
    await this.waitForSettledStage()
    const room = { x: ring.x - 30, y: ring.y - 30, width: 60, height: 60 }
    await expect.poll(() => this.paintedPixels(room)).toBeGreaterThan(0)
    const inkAt = await this.inkCentre(room)
    expect(Math.abs(inkAt.x - ring.x)).toBeLessThanOrEqual(3)
    expect(Math.abs(inkAt.y - ring.y)).toBeLessThanOrEqual(3)
    const label = (await this.apps().getByText(`${name} - soon`).boundingBox())!
    expect(Math.abs(label.x + label.width / 2 - ring.x)).toBeLessThanOrEqual(3)
    expect(label.y).toBeGreaterThan(ring.y)
    expect(label.y).toBeLessThan(ring.y + 40)
  }

  async verifyRoomIsBlank(room: Box): Promise<void> {
    await this.waitForSettledStage()
    expect(await this.paintedPixels(room)).toBe(0)
  }

  async tapEmptySpace(at: Point): Promise<void> {
    await this.waitForSettledStage()
    await expect
      .poll(() => this.page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.tagName, at))
      .toBe('CANVAS')
    await this.page.mouse.click(at.x, at.y)
  }

  async resizeHeight(height: number): Promise<void> {
    const { width } = this.page.viewportSize()!
    await this.resizeStage(width, height)
  }

  async resizeWidth(width: number): Promise<void> {
    const { height } = this.page.viewportSize()!
    await this.resizeStage(width, height)
  }

  async verifyProbeGotTheWholeDrag(app: string, drag: { from: Point; to: Point }): Promise<void> {
    await expect.poll(async () => (await this.gestures(app)).at(-1)?.event).toBe('pointerUp')
    const gestures = await this.gestures(app)
    expect(gestures[0]).toMatchObject({ event: 'pointerDown', ...drag.from, down: true })
    const moves = gestures.filter((entry) => entry.event === 'pointerMove')
    expect(moves.length).toBeGreaterThan(1)
    for (const move of moves) expect(move.down).toBe(true)
    expect(moves.at(-1)).toMatchObject(drag.to)
    expect(gestures.at(-1)).toMatchObject({ event: 'pointerUp', ...drag.to, down: false })
    expect(gestures.some((entry) => entry.event === 'poke')).toBe(false)
  }

  async verifyProbeGotNoGesture(app: string): Promise<void> {
    expect(await this.gestures(app)).toEqual([])
  }

  async verifyProbeGotEmptyTap(app: string, at: Point): Promise<void> {
    await expect
      .poll(async () => (await this.gestures(app)).map(({ event, x, y }) => ({ event, x, y })))
      .toEqual([{ event: 'pokeEmpty', ...at }])
  }

  async verifyProbePoked(app: string, times: number): Promise<void> {
    await expect
      .poll(
        async () =>
          (await this.probeLog(app)).filter((entry) => entry.event === 'poke').at(-1)?.pokes,
      )
      .toBe(times)
  }

  async verifyProbeReadSand(app: string, at: Point): Promise<void> {
    await expect
      .poll(async () => (await this.probeLog(app)).filter((entry) => entry.event === 'read').at(-1))
      .toMatchObject({ ...at, occupied: true })
  }

  async verifySharedSandLayerHolds(grains: 'some' | 'none'): Promise<void> {
    const counted = async () =>
      (await this.probeLog(SAND_PROBE.id)).filter((entry) => entry.event === 'sand').at(-1)
        ?.grains ?? 0
    if (grains === 'some') await expect.poll(counted).toBeGreaterThan(0)
    else await expect.poll(counted).toBe(0)
  }

  async verifyProbeBuilt(app: string, times: number): Promise<void> {
    const log = await this.probeLog(app)
    expect(log.filter((entry) => entry.event === 'create')).toHaveLength(times)
  }

  async verifyProbeKeptItsState(app: string): Promise<void> {
    await expect
      .poll(async () => (await this.probeLog(app)).some((entry) => entry.event === 'resize'))
      .toBe(true)
    const log = await this.probeLog(app)
    expect(log.filter((entry) => entry.event === 'create')).toHaveLength(1)
  }

  async verifyFloorBandIsDrawn(bandHeight: number): Promise<void> {
    await this.waitForSettledStage()
    const { width, height } = this.page.viewportSize()!
    const floorY = height - bandHeight
    const hairline = { x: width * 0.3, y: floorY, width: width * 0.4, height: 1 }
    const band = { x: width * 0.3, y: floorY + 4, width: width * 0.4, height: bandHeight - 8 }
    expect(await this.coverage(hairline)).toBeGreaterThan(0.95)
    expect(await this.coverage(band)).toBeGreaterThan(0.95)
  }

  async verifyStaticAndPainted(): Promise<void> {
    await this.waitForSettledStage()
    const before = await this.signature()
    expect(before.painted).toBeGreaterThan(0)
    await this.page.waitForTimeout(400)
    expect(await this.signature()).toEqual(before)
  }

  async verifyStageMoves(): Promise<void> {
    await this.waitForSettledStage()
    const before = await this.signature()
    await expect.poll(() => this.signature(), { timeout: 5000 }).not.toEqual(before)
  }

  async verifyThemeToggleRepaints(): Promise<void> {
    await this.waitForSettledStage()
    const before = await this.signature()
    await this.page.getByRole('button', { name: 'Toggle light/dark theme' }).click()
    await expect.poll(async () => (await this.signature()).checksum).not.toBe(before.checksum)
    const repainted = await this.signature()
    await this.page.waitForTimeout(400)
    expect(await this.signature()).toEqual(repainted)
  }

  async openAllToys(): Promise<void> {
    await this.waitForSettledStage()
    await this.allToysButton().click()
    await expect(this.allToysList()).toBeVisible()
  }

  async verifyAllToysCount(on: number): Promise<void> {
    await expect(this.allToysButton()).toHaveAccessibleName(`all toys, ${on} on`)
  }

  async verifyAllToysListsInOrder(names: readonly string[]): Promise<void> {
    await expect(this.allToysList().getByRole('listitem')).toHaveCount(names.length)
    const listed = await this.allToysList()
      .getByRole('listitem')
      .evaluateAll((items) => items.map((item) => item.querySelector('strong')?.textContent))
    expect(listed).toEqual(names)
  }

  async verifyListedWithLinkAndSwitch(name: string, href: string, on: boolean): Promise<void> {
    const row = this.allToysRow(name)
    const link = row.getByRole('link')
    await expect(link).toHaveAttribute('href', href)
    await expect(link).toHaveAccessibleName(new RegExp(`^${name}\\b`))
    await expect(row.getByRole('switch', { name: `${name} in the sandbox` })).toHaveAttribute(
      'aria-checked',
      String(on),
    )
  }

  async verifyListedWithNoLinkAndNoSwitch(name: string): Promise<void> {
    const row = this.allToysRow(name)
    await expect(row).toBeVisible()
    await expect(row.getByRole('link')).toHaveCount(0)
    await expect(row.getByRole('switch')).toHaveCount(0)
  }

  async openAllToysByKeyboard(): Promise<void> {
    await this.waitForSettledStage()
    await this.allToysButton().focus()
    await this.page.keyboard.press('Enter')
    await expect(this.allToysList()).toBeVisible()
    await expect(this.allToysButton()).toHaveAttribute('aria-expanded', 'true')
  }

  async tabTo(name: RegExp): Promise<void> {
    await this.page.keyboard.press('Tab')
    await expect(this.page.locator(':focus')).toHaveAccessibleName(name)
  }

  async pressSpaceAndVerifySwitch(name: string, on: boolean): Promise<void> {
    await this.page.keyboard.press('Space')
    await expect(this.allToysSwitch(name)).toHaveAttribute('aria-checked', String(on))
  }

  async closeAllToysWithEscape(): Promise<void> {
    await this.page.keyboard.press('Escape')
    await expect(this.allToysList()).toHaveCount(0)
    await expect(this.allToysButton()).toBeFocused()
    await expect(this.allToysButton()).toHaveAttribute('aria-expanded', 'false')
  }

  async verifyAllToysListScrollsInsideItself(): Promise<void> {
    const list = this.allToysList()
    const viewport = this.page.viewportSize()!
    const box = (await list.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height)
    expect(await list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    const last = list.getByRole('listitem').last()
    await expect(last).not.toBeInViewport({ ratio: 1 })
    await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await this.page.mouse.wheel(0, 4000)
    await expect(last).toBeInViewport({ ratio: 1 })
    expect(await this.page.evaluate(() => window.scrollY)).toBe(0)
  }

  async switchToy(name: string, on: boolean): Promise<void> {
    const toggle = this.allToysSwitch(name)
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-checked', String(on))
  }

  async verifyRefusesToSwitchOff(name: string, reason: string): Promise<void> {
    const toggle = this.allToysSwitch(name)
    await expect(this.allToysList().getByText(reason, { exact: true })).toBeVisible()
    await expect(toggle).toHaveAttribute('aria-disabled', 'true')
    await expect(toggle).toHaveAccessibleDescription(reason)
    await toggle.click({ force: true })
    await toggle.focus()
    await expect(toggle).toBeFocused()
    await this.page.keyboard.press('Space')
    await expect(toggle).toHaveAttribute('aria-checked', 'true')
  }

  async followListedLink(name: string, href: string): Promise<void> {
    await this.page.route(`${href}/**`, (route) =>
      route.fulfill({ contentType: 'text/html', body: `<h1>${name}</h1>` }),
    )
    await this.allToysRow(name).getByRole('link').click()
    await expect(this.page).toHaveURL(`${href}/`)
  }

  async verifyProbeIsDrawn(app: string, drawn: boolean): Promise<void> {
    await expect(this.labels().first()).toBeVisible()
    const at = await this.probeAt(app)
    const square = { x: at.x - 10, y: at.y - 10, width: 20, height: 20 }
    if (drawn) await expect.poll(() => this.accentShare(square)).toBeGreaterThan(0.95)
    else await expect.poll(() => this.accentShare(square)).toBeLessThan(0.5)
  }

  private accentShare(area: Box): Promise<number> {
    return this.page.evaluate((box) => {
      const root = document.querySelector<HTMLElement>('[data-home="sandbox"]')!
      const probe = document.createElement('canvas').getContext('2d')!
      probe.fillStyle = getComputedStyle(root).getPropertyValue('--accent').trim()
      probe.fillRect(0, 0, 1, 1)
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
      const canvas = root.querySelector('canvas')!
      const scale = canvas.width / canvas.getBoundingClientRect().width
      const { data } = canvas
        .getContext('2d')!
        .getImageData(box.x * scale, box.y * scale, box.width * scale, box.height * scale)
      let accent = 0
      for (let i = 0; i < data.length; i += 4)
        if (data[i] === r && data[i + 1] === g && data[i + 2] === b && data[i + 3] === 255) accent++
      return accent / (data.length / 4)
    }, area)
  }

  private allToysSwitch(name: string): Locator {
    return this.allToysList().getByRole('switch', { name: `${name} in the sandbox` })
  }

  private allToysButton(): Locator {
    return this.page.getByRole('button', { name: /^all toys/ })
  }

  private allToysList(): Locator {
    return this.page.getByRole('region', { name: 'all toys' })
  }

  private allToysRow(name: string): Locator {
    return this.allToysList()
      .getByRole('listitem')
      .filter({ has: this.page.locator('strong').getByText(name, { exact: true }) })
  }

  private async resizeStage(width: number, height: number): Promise<void> {
    const canvasSize = () =>
      this.page.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
        return `${canvas.width}x${canvas.height}`
      })
    const before = await canvasSize()
    await this.page.setViewportSize({ width, height })
    await expect.poll(canvasSize).not.toBe(before)
  }

  private async probeLog(app: string): Promise<ProbeEntry[]> {
    const log = await this.page.evaluate(
      (key) => (globalThis as unknown as Record<string, ProbeEntry[] | undefined>)[key] ?? [],
      PROBE_LOG_KEY,
    )
    return log.filter((entry) => entry.app === app)
  }

  private async gestures(app: string): Promise<ProbeEntry[]> {
    return (await this.probeLog(app)).filter(
      (entry) => !['create', 'resize', 'read'].includes(entry.event),
    )
  }

  private async probeAt(app: string): Promise<Point> {
    await expect(this.labels().first()).toBeVisible()
    await expect.poll(async () => (await this.probeLog(app)).length).toBeGreaterThan(0)
    const placed = (await this.probeLog(app)).filter(
      ({ event }) => event === 'create' || event === 'resize',
    )
    const { x, y } = placed.at(-1)!
    return { x: Math.round(x), y: Math.round(y) }
  }

  private async wordOfTheDayText(): Promise<DrawnText[]> {
    const drawn = await this.page.evaluate(
      () => (globalThis as unknown as { __canvasText: DrawnText[] }).__canvasText,
    )
    return drawn.filter(({ text }) => text === WOTD_CAPTION || /^".*"\?$/.test(text))
  }

  private apps(): Locator {
    return this.page.getByRole('navigation', { name: 'apps' })
  }

  private hint(): Locator {
    return this.page.locator('[data-home="sandbox"] [data-hint]')
  }

  private blurb(): Locator {
    return this.page.locator('[data-home="sandbox"] [data-blurb]')
  }

  private labels(): Locator {
    return this.page.locator('[data-toy]')
  }

  private async boxes(locator: Locator): Promise<Box[]> {
    const all = await locator.all()
    return (await Promise.all(all.map((item) => item.boundingBox()))).filter(
      (box): box is Box => box !== null,
    )
  }

  protected async waitForSettledStage(): Promise<void> {
    await this.verifyIsShown()
    await expect(this.labels().first()).toBeVisible()
    await this.page.evaluate(() => document.fonts.ready.then(() => undefined))
    await expect.poll(async () => (await this.signature()).painted).toBeGreaterThan(0)
  }

  private signature(): Promise<{ painted: number; checksum: number }> {
    return this.page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
      let painted = 0
      let checksum = 0
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue
        painted++
        const px = data[i]! + data[i + 1]! * 3 + data[i + 2]! * 7 + data[i + 3]! * 11
        checksum = (checksum * 31 + px * (i + 1)) % 2147483647
      }
      return { painted, checksum }
    })
  }

  private async coverage(area: Box): Promise<number> {
    const scale = await this.page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      return canvas.width / canvas.getBoundingClientRect().width
    })
    const pixels = Math.round(area.width * scale) * Math.round(area.height * scale)
    return (await this.paintedPixels(area)) / pixels
  }

  private paintedPixels(area: Box): Promise<number> {
    return this.page.evaluate((box) => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const scale = canvas.width / canvas.getBoundingClientRect().width
      const { data } = canvas
        .getContext('2d')!
        .getImageData(box.x * scale, box.y * scale, box.width * scale, box.height * scale)
      let painted = 0
      for (let i = 3; i < data.length; i += 4) if (data[i]! > 0) painted++
      return painted
    }, area)
  }
}
