import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'
import type { Locator } from '@playwright/test'

type Point = { x: number; y: number }

type Box = Point & { width: number; height: number }

const FAR = 520

const FINGERTIP = 22

export class ToyboxTorchPom extends BasePage {
  async verifyIsShown(): Promise<void> {
    await expect(this.home()).toBeVisible()
  }

  async verifyBeamFollowsThePointer(by: 'mouse' | 'finger' = 'mouse'): Promise<void> {
    const point = (at: Point) =>
      by === 'mouse' ? this.pointAt(at) : this.page.touchscreen.tap(at.x, at.y)
    const [spot, away] = await this.floorSpotsApart()
    await point(spot)
    const lit = await this.brightnessAt(spot)
    await point(away)
    await expect.poll(() => this.brightnessAt(spot)).toBeLessThan(lit * 0.7)
    const dark = await this.brightnessAt(spot)
    await point(spot)
    await expect.poll(() => this.brightnessAt(spot)).toBeGreaterThan(dark / 0.7)
  }

  async verifyRoomEvenlyLit(): Promise<void> {
    const [spot, away] = await this.floorSpotsApart()
    await this.pointAt(spot)
    const near = await this.settledBrightnessAt(spot)
    await this.pointAt(away)
    expect(Math.abs((await this.settledBrightnessAt(spot)) - near)).toBeLessThan(1)
  }

  private async settledBrightnessAt(at: Point): Promise<number> {
    let last = await this.brightnessAt(at)
    for (let i = 0; i < 20; i++) {
      await this.page.waitForTimeout(200)
      const now = await this.brightnessAt(at)
      if (Math.abs(now - last) < 0.5) return now
      last = now
    }
    throw new Error('the light never settled')
  }

  async verifyBeamRestsWhereThePrototypeRestsIt(): Promise<void> {
    const rest = this.beamRestingAt()
    const spots = await this.floorSpots()
    await this.page.waitForTimeout(900)
    const torchlit = await this.brightnessAtEach(spots)
    await this.page.emulateMedia({ reducedMotion: 'reduce' })
    const evenlyLit = await this.brightnessAtEach(spots)
    const lift = spots.map((spot, i) => ({ ...spot, lift: torchlit[i]! / evenlyLit[i]! }))
    const brightest = lift.reduce((best, spot) => (spot.lift > best.lift ? spot : best))
    expect(
      Math.hypot(brightest.x - rest.x, brightest.y - rest.y),
      `the brightest floor spot (${brightest.x}, ${brightest.y}) from the rest spot (${rest.x}, ${rest.y})`,
    ).toBeLessThan(60)
  }

  async verifyCornerKeepsClearOnlyTheToggleAndTheHint(): Promise<void> {
    await this.page.evaluate(() => document.fonts.ready.then(() => undefined))
    const corner = await this.hint().evaluate((hint) => {
      const toggle = document.querySelector('[aria-label="Toggle light/dark theme"]') as HTMLElement
      let corner = hint.parentElement!
      while (!corner.contains(toggle)) corner = corner.parentElement!
      const box = (element: HTMLElement) => {
        let [left, top] = [0, 0]
        for (let at: HTMLElement | null = element; at && at !== corner;) {
          left += at.offsetLeft
          top += at.offsetTop
          at = at.offsetParent as HTMLElement | null
        }
        return [left, top, left + element.offsetWidth, top + element.offsetHeight]
      }
      const [toggleBox, hintBox] = [box(toggle), box(hint as HTMLElement)]
      const { width, height } = corner.getBoundingClientRect()
      return {
        keptClear: [0, 0, width, height],
        both: [
          Math.min(toggleBox[0]!, hintBox[0]!),
          Math.min(toggleBox[1]!, hintBox[1]!),
          Math.max(toggleBox[2]!, hintBox[2]!),
          Math.max(toggleBox[3]!, hintBox[3]!),
        ],
        controls: [...corner.querySelectorAll('a[href], button')]
          .filter((control) => control.checkVisibility({ visibilityProperty: true }))
          .map((control) => control.getAttribute('aria-label')),
      }
    })
    corner.keptClear.forEach((edge, i) =>
      expect(
        Math.abs(edge - corner.both[i]!),
        'the kept-clear corner against the toggle and the hint',
      ).toBeLessThanOrEqual(1),
    )
    expect(corner.controls, 'the controls in the kept-clear corner').toEqual([
      'Toggle light/dark theme',
    ])
    const toggle = (await this.toggle().boundingBox())!
    const hint = (await this.hint().boundingBox())!
    const besideIt = hint.y < toggle.y + toggle.height
    const gap = besideIt ? hint.x - (toggle.x + toggle.width) : hint.y - (toggle.y + toggle.height)
    expect(gap, 'the space between the toggle and the hint').toBeLessThanOrEqual(24)
  }

  async verifyEveryLabelReadsAtLeast(ratio: number): Promise<void> {
    const labels = await this.apps().evaluate((apps) =>
      [...apps.querySelectorAll('[data-toy-label] > span')].map((tag) => {
        const style = getComputedStyle(tag)
        return { text: tag.textContent, ink: style.color, paper: style.backgroundColor }
      }),
    )
    expect(labels.length).toBeGreaterThan(0)
    for (const { text, ink, paper } of labels)
      expect(contrast(ink, paper), `"${text}" ink ${ink} on ${paper}`).toBeGreaterThanOrEqual(ratio)
  }

  async verifyHintReadsAtLeastOnEveryBoard(ratio: number): Promise<void> {
    const { ink, boards } = await this.hint().evaluate((hint) => {
      const floor = document.querySelector('[data-scene="floor"]')!
      const probe = document.createElement('span')
      document.body.append(probe)
      const boards = ['--board-a', '--board-b', '--board-c'].map((board) => {
        probe.style.color = getComputedStyle(floor).getPropertyValue(board)
        return { board, paper: getComputedStyle(probe).color }
      })
      probe.remove()
      return { ink: getComputedStyle(hint).color, boards }
    })
    for (const { board, paper } of boards)
      expect(
        contrast(ink, paper),
        `the hint ink ${ink} on ${board} ${paper}`,
      ).toBeGreaterThanOrEqual(ratio)
  }

  async verifyAFingerDraggedAcrossTheFloorCarriesTheBeam(): Promise<void> {
    const [spot, away] = await this.floorSpotsApart()
    await this.home().evaluate((home) => {
      ;(window as unknown as { cancels: number }).cancels = 0
      home.addEventListener('pointercancel', () => {
        ;(window as unknown as { cancels: number }).cancels++
      })
    })
    const finger = await this.page.context().newCDPSession(this.page)
    const at = (x: number, y: number) => [{ x, y, id: 1 }]
    await finger.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: at(spot.x, spot.y),
    })
    await this.page.waitForTimeout(300)
    const dim = await this.brightnessAt(away)
    for (let step = 1; step <= 12; step++)
      await finger.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: at(
          spot.x + ((away.x - spot.x) * step) / 12,
          spot.y + ((away.y - spot.y) * step) / 12,
        ),
      })
    await expect.poll(() => this.brightnessAt(away)).toBeGreaterThan(dim / 0.7)
    await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await finger.detach()
    expect(
      await this.page.evaluate(() => (window as unknown as { cancels: number }).cancels),
      'pointercancels while the finger crossed the floor',
    ).toBe(0)
  }

  async switchToDark(): Promise<void> {
    await this.toggle().click()
    await expect(this.home()).toHaveAttribute('data-theme', 'dark')
  }

  async switchToLight(): Promise<void> {
    await this.toggle().click()
    await expect(this.home()).toHaveAttribute('data-theme', 'light')
  }

  async verifyNoTorchButton(): Promise<void> {
    await expect(
      this.page.getByRole('button', { name: /torch/i, includeHidden: true }),
    ).toHaveCount(0)
  }

  async verifyKeyboardFocusLightsAToyInTheDark(): Promise<void> {
    const name = await this.toyFarthestFrom(this.beamRestingAt())
    const centre = await this.centreOf(this.toyButton(name))
    const unlit = await this.brightnessAt(centre)
    await this.tabTo(this.toyButton(name))
    await expect.poll(() => this.brightnessAt(centre)).toBeGreaterThan(unlit / 0.7)
  }

  async verifyHotToyReactsAsPlainlyByTorchlight(
    name: string,
    by: 'hover' | 'keyboard',
  ): Promise<void> {
    const makeHot = () =>
      by === 'hover' ? this.toyButton(name).hover() : this.tabTo(this.toyButton(name))
    await makeHot()
    const torchlit = await this.settledReactionContrast(name)
    await this.switchToLight()
    await makeHot()
    const evenlyLit = await this.settledReactionContrast(name)
    expect(evenlyLit).toBeGreaterThan(0)
    expect(torchlit, `${name}'s reaction by torchlight`).toBeGreaterThan(evenlyLit * 0.8)
  }

  private async settledReactionContrast(name: string): Promise<number> {
    await this.page.waitForTimeout(900)
    const toy = this.apps()
      .locator('[data-app-id]')
      .filter({ has: this.page.getByRole('button', { name: `About ${name}`, exact: true }) })
    await expect(toy).toHaveAttribute('data-hot', '')
    const parts = toy.locator('[data-part]')
    await expect
      .poll(() => parts.evaluateAll((all) => all.some((part) => part.getAnimations().length > 0)))
      .toBe(true)
    const body = (await this.toyButton(name).boundingBox())!
    const clip = {
      x: body.x - 16,
      y: body.y - 16,
      width: body.width + 32,
      height: body.height + 32,
    }
    const lumasAt = async (time: number) => {
      await parts.evaluateAll(
        (all, time) =>
          all
            .flatMap((part) => part.getAnimations())
            .forEach((animation) => {
              animation.pause()
              animation.currentTime = time
            }),
        time,
      )
      return this.lumas(clip)
    }
    const start = await lumasAt(0)
    const settled = await lumasAt(1500)
    return start.reduce((sum, luma, i) => sum + Math.abs(luma - settled[i]!), 0)
  }

  async settledBrightnessOfChrome(): Promise<number[]> {
    await this.page.waitForTimeout(900)
    return this.brightnessOfChrome()
  }

  private async brightnessOfChrome(): Promise<number[]> {
    const shell = this.page.locator('[data-shell-corner]').getByRole('link').first()
    return [
      await this.brightnessAt(await this.centreOf(this.toggle())),
      Math.max(...(await this.lumas((await this.hint().boundingBox())!))),
      await this.brightnessAt(await this.centreOf(shell)),
    ]
  }

  async pointFarFromTheChrome(): Promise<void> {
    const { width, height } = this.page.viewportSize()!
    await this.pointAt({ x: width / 2, y: height - 40 })
  }

  private toggle(): Locator {
    return this.page.getByRole('button', { name: 'Toggle light/dark theme' })
  }

  private hint(): Locator {
    return this.home().getByText('drag the toys about - tap one to play', { exact: true })
  }

  private async tabTo(target: Locator): Promise<void> {
    for (let i = 0; i < 60; i++) {
      await this.page.keyboard.press('Tab')
      if (await target.evaluate((element) => element === document.activeElement)) return
    }
    throw new Error('Tab never reached the toy')
  }

  private beamRestingAt(): Point {
    const { width, height } = this.page.viewportSize()!
    return { x: width * 0.3, y: height * 0.4 }
  }

  private async toyFarthestFrom(from: Point): Promise<string> {
    return this.apps().evaluate((apps, from) => {
      let best = { name: '', distance: -1 }
      for (const body of apps.querySelectorAll<HTMLElement>('[data-toy-body]')) {
        const rect = body.getBoundingClientRect()
        const distance = Math.hypot(
          rect.x + rect.width / 2 - from.x,
          rect.y + rect.height / 2 - from.y,
        )
        const name = body.getAttribute('aria-label')!.replace(/^About /, '')
        if (distance > best.distance) best = { name, distance }
      }
      return best.name
    }, from)
  }

  private async floorSpotsApart(): Promise<[Point, Point]> {
    const spots = await this.floorSpots()
    for (const spot of spots)
      for (const away of spots.slice().reverse())
        if (Math.hypot(spot.x - away.x, spot.y - away.y) > FAR) return [spot, away]
    throw new Error('no two floor spots far enough apart')
  }

  private async floorSpots(): Promise<Point[]> {
    return this.home().evaluate((home, fingertip) => {
      const tappable = [...document.querySelectorAll('a[href], button')].map((element) =>
        element.getBoundingClientRect(),
      )
      const clearOfTappables = (x: number, y: number) =>
        tappable.every(
          (rect) =>
            Math.hypot(
              Math.max(rect.left - x, 0, x - rect.right),
              Math.max(rect.top - y, 0, y - rect.bottom),
            ) > fingertip,
        )
      const onFloor: { x: number; y: number }[] = []
      for (let y = 120; y < innerHeight - 40; y += 40)
        for (let x = 40; x < innerWidth - 40; x += 40) {
          const hit = document.elementFromPoint(x, y)
          if (hit && home.contains(hit) && !hit.closest('[data-app-id]') && clearOfTappables(x, y))
            onFloor.push({ x, y })
        }
      return onFloor
    }, FINGERTIP)
  }

  private async pointAt(at: Point): Promise<void> {
    await this.page.mouse.move(at.x, at.y, { steps: 4 })
  }

  private async centreOf(locator: Locator): Promise<Point> {
    const box = (await locator.boundingBox())!
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }

  private async brightnessAt(at: Point): Promise<number> {
    const lumas = await this.lumas({ x: at.x - 3, y: at.y - 3, width: 6, height: 6 })
    return lumas.reduce((sum, luma) => sum + luma, 0) / lumas.length
  }

  private async brightnessAtEach(spots: Point[]): Promise<number[]> {
    const { width, height } = this.page.viewportSize()!
    const lumas = await this.lumas({ x: 0, y: 0, width, height })
    return spots.map((at) => {
      let sum = 0
      for (let y = at.y - 3; y < at.y + 3; y++)
        for (let x = at.x - 3; x < at.x + 3; x++) sum += lumas[y * width + x]!
      return sum / 36
    })
  }

  private async lumas(clip: Box): Promise<number[]> {
    const png = await this.page.screenshot({ clip })
    return this.page.evaluate(async (base64) => {
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
      const context = canvas.getContext('2d')!
      context.drawImage(bitmap, 0, 0)
      const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height)
      const lumas: number[] = []
      for (let i = 0; i < data.length; i += 4)
        lumas.push(0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!)
      return lumas
    }, png.toString('base64'))
  }

  private toyButton(name: string): Locator {
    return this.apps().getByRole('button', { name: `About ${name}`, exact: true })
  }

  private home(): Locator {
    return this.page.locator('[data-home="toybox"]')
  }

  private apps(): Locator {
    return this.home().getByRole('navigation', { name: 'apps' })
  }
}

function contrast(a: string, b: string): number {
  const luminance = (css: string) => {
    const [r, g, b] = css
      .match(/\d+(\.\d+)?/g)!
      .slice(0, 3)
      .map((channel) => {
        const c = Number(channel) / 255
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      }) as [number, number, number]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}
