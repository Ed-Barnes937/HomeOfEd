import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'
import type { CDPSession, Locator, Page } from '@playwright/test'

type Box = { x: number; y: number; width: number; height: number }

const intersects = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

type Point = { x: number; y: number }

type Centres = Record<string, Point>

const centreOf = (box: Box): Point => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 })

export class ToyboxPom extends BasePage {
  private finger: CDPSession | undefined

  static async countScheduledMotion(page: Page): Promise<() => Promise<number>> {
    await page.evaluate(() => {
      const scope = globalThis as unknown as { __scheduled: number }
      scope.__scheduled = 0
      const request = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (callback) => {
        scope.__scheduled += 1
        return request(callback)
      }
      const animate = Object.getOwnPropertyDescriptor(Element.prototype, 'animate')!
        .value as Element['animate']
      Element.prototype.animate = function (...args) {
        scope.__scheduled += 1
        return animate.apply(this, args)
      }
    })
    return () => page.evaluate(() => (globalThis as unknown as { __scheduled: number }).__scheduled)
  }

  static async holdTumbleAtStart(page: Page): Promise<void> {
    await page.evaluate(() => {
      const animate = Object.getOwnPropertyDescriptor(Element.prototype, 'animate')!
        .value as Element['animate']
      Element.prototype.animate = function (...args) {
        const animation = animate.apply(this, args)
        if (this instanceof HTMLElement && this.dataset.appId) animation.pause()
        return animation
      }
    })
  }

  async verifyAtRest(): Promise<void> {
    expect(await this.runningAnimations()).toBe(0)
    const before = await this.centres('[data-toy-body]')
    await this.page.waitForTimeout(400)
    expect(await this.centres('[data-toy-body]')).toEqual(before)
    expect(await this.runningAnimations()).toBe(0)
  }

  async verifyThemeToggleRepaints(): Promise<void> {
    const toggle = this.page.getByRole('button', { name: 'Toggle light/dark theme' })
    const before = await this.scenePaint()
    await toggle.click()
    await expect.poll(() => this.scenePaint()).not.toEqual(before)
    const after = await this.scenePaint()
    expect(after.theme).not.toBe(before.theme)
    expect(after.floor).not.toBe(before.floor)
    expect(after.rug).not.toBe(before.rug)
    expect(after.thread).not.toBe(before.thread)
  }

  async verifyToysStartInTheBox(tumbling: number): Promise<void> {
    await expect(this.labels().first()).toBeAttached()
    expect(await this.runningToyAnimations()).toBe(tumbling)
    await this.page.evaluate(() =>
      [...document.querySelectorAll('[data-app-id]')]
        .flatMap((toy) => toy.getAnimations())
        .forEach((animation) => {
          animation.pause()
          animation.currentTime = 0
        }),
    )
    const box = (await this.page.locator('[data-toy-box="back"]').boundingBox())!
    const inBox = (at: { x: number; y: number }) =>
      at.x > box.x && at.x < box.x + box.width && at.y > box.y && at.y < box.y + box.height
    const bodies = await this.centres('[data-toy-body]')
    const labels = await this.centres('[data-toy-label]')
    for (const id of Object.keys(bodies)) {
      expect(inBox(bodies[id]!), `${id} starts in the box`).toBe(true)
      expect(inBox(labels[id]!), `${id}'s label starts in the box`).toBe(true)
    }
  }

  async verifyTumbleEndsAtRest(): Promise<void> {
    await this.page.evaluate(() =>
      [...document.querySelectorAll('[data-app-id]')]
        .flatMap((toy) => toy.getAnimations())
        .forEach((animation) => {
          const { delay = 0, duration = 0 } = animation.effect!.getTiming()
          animation.pause()
          animation.currentTime = delay + Number(duration) - 1
        }),
    )
    const ending = await this.centres('[data-toy-body]')
    await this.page.evaluate(() =>
      [...document.querySelectorAll('[data-app-id]')]
        .flatMap((toy) => toy.getAnimations())
        .forEach((animation) => animation.finish()),
    )
    expect(await this.runningToyAnimations()).toBe(0)
    const resting = await this.centres('[data-toy-body]')
    expect(Object.keys(ending)).toEqual(Object.keys(resting))
    for (const [id, at] of Object.entries(resting)) {
      expect(ending[id]!.x, `${id} ends where it rests`).toBeCloseTo(at.x, 0)
      expect(ending[id]!.y, `${id} ends where it rests`).toBeCloseTo(at.y, 0)
    }
  }
  async verifyIsShown(): Promise<void> {
    await expect(this.home()).toBeVisible()
    await expect(this.page.getByRole('heading', { name: 'home of ed' })).toBeAttached()
    await expect(this.labels().first()).toBeVisible()
    await this.waitForToysAtRest()
  }

  async verifyAppLink(name: string, href: string): Promise<void> {
    const link = this.apps().getByRole('link', { name, exact: true })
    await expect(link).toBeVisible()
    await expect(link).toBeInViewport({ ratio: 0.99 })
    await expect(link).toHaveAttribute('href', href)
  }

  async verifyComingSoonIsNotALink(name: string): Promise<void> {
    await expect(this.apps().getByText(`${name} - soon`)).toBeVisible()
    await expect(this.apps().getByRole('link', { name })).toHaveCount(0)
  }

  async verifyFallbackToyWithWorkingLink(name: string, href: string): Promise<void> {
    const link = this.apps().getByRole('link', { name, exact: true })
    await expect(link).toHaveAttribute('data-toy', 'fallback')
    await this.verifyAppLink(name, href)
    const toy = this.toyNamed(name)
    await expect(toy.locator('[data-fallback-toy]')).toBeVisible()
    await this.page.route(`${href}/**`, (route) =>
      route.fulfill({ contentType: 'text/html', body: `<h1>${name}</h1>` }),
    )
    await link.click()
    await expect(this.page).toHaveURL(`${href}/`)
  }

  async openCardByTapping(name: string): Promise<void> {
    await this.toyButton(name).click()
    await expect(this.card()).toBeVisible()
  }

  async verifyCardFor(app: { name: string; blurb: string; href: string | null }): Promise<void> {
    const card = this.card()
    await expect(card.getByRole('heading', { name: app.name, exact: true })).toBeVisible()
    await expect(card.getByText(app.blurb, { exact: true })).toBeVisible()
    if (app.href)
      await expect(card.getByRole('link', { name: `Play ${app.name}` })).toHaveAttribute(
        'href',
        app.href,
      )
    else {
      await expect(card.getByRole('link')).toHaveCount(0)
      await expect(card.getByText(/play/i)).toHaveCount(0)
    }
  }

  async verifyCardShowsPill(pill: 'New' | 'Updated'): Promise<void> {
    await expect(this.card().getByText(pill, { exact: true })).toBeVisible()
  }

  async verifyCardShowsPreview(): Promise<void> {
    const preview = this.card().locator('canvas[data-toy-preview]')
    await expect(preview).toBeVisible()
    await expect
      .poll(() => preview.evaluate((canvas: HTMLCanvasElement) => canvas.width))
      .toBeGreaterThan(0)
  }

  async verifyMotionScheduledWhile(
    scheduled: () => Promise<number>,
    running: boolean,
  ): Promise<void> {
    const before = await scheduled()
    await this.page.waitForTimeout(300)
    const after = await scheduled()
    if (running) expect(after).toBeGreaterThan(before)
    else expect(after).toBe(before)
  }

  async closeCardWithEscape(): Promise<void> {
    await this.page.keyboard.press('Escape')
  }

  async tapOutsideTheCard(): Promise<void> {
    const viewport = this.page.viewportSize()!
    await this.page.mouse.click(viewport.width / 2, 40)
  }

  async verifyCardClosedAndFocusBackOn(name: string): Promise<void> {
    await expect(this.card()).toHaveCount(0)
    await expect(this.toyButton(name)).toBeFocused()
  }

  async verifyCardFitsOnScreenClearOf(corner: readonly Box[]): Promise<void> {
    const card = this.page.locator('[data-toy-card-body]')
    await expect(card).toBeInViewport({ ratio: 1 })
    await expect
      .poll(() =>
        card.evaluate(
          (body) =>
            body.getAnimations().filter((animation) => animation.playState !== 'finished').length,
        ),
      )
      .toBe(0)
    const box = (await card.boundingBox())!
    for (const control of corner) expect(intersects(box, control)).toBe(false)
  }

  async shellCorner(): Promise<Box[]> {
    const corner = [
      ...(await this.boxes(this.page.getByRole('link', { name: /^Sign in$|^Playing as / }))),
      ...(await this.boxes(this.page.getByRole('button', { name: 'homes', exact: true }))),
    ]
    expect(corner).toHaveLength(2)
    return corner
  }

  async openCardByKeyboard(name: string, key: 'Enter' | ' '): Promise<void> {
    const toy = this.toyButton(name)
    for (let i = 0; i < 60 && !(await toy.evaluate((el) => el === document.activeElement)); i++)
      await this.page.keyboard.press('Tab')
    await expect(toy).toBeFocused()
    await this.page.keyboard.press(key)
    await expect(this.card()).toBeVisible()
  }

  async verifyTabReachesPlay(name: string): Promise<void> {
    const play = this.card().getByRole('link', { name: `Play ${name}` })
    for (let i = 0; i < 4 && !(await play.evaluate((el) => el === document.activeElement)); i++)
      await this.page.keyboard.press('Tab')
    await expect(play).toBeFocused()
  }

  async verifyToyAndLinkNamedApart(name: string): Promise<void> {
    await expect(this.apps().getByRole('link', { name, exact: true })).toHaveCount(1)
    await expect(this.apps().getByRole('button', { name, exact: true })).toHaveCount(0)
    await expect(this.toyButton(name)).toHaveCount(1)
  }

  async tapToyMidTumble(name: string): Promise<void> {
    await this.page.evaluate(() =>
      [...document.querySelectorAll('[data-app-id]')]
        .flatMap((toy) => toy.getAnimations())
        .forEach((animation) => {
          animation.pause()
          animation.currentTime = 600
        }),
    )
    await this.toyButton(name).dispatchEvent('click')
    await expect(this.card()).toBeVisible()
  }

  async pauseTumbleMidway(): Promise<void> {
    await this.page.evaluate(() =>
      document.getAnimations().forEach((animation) => {
        animation.pause()
        animation.currentTime = 600
      }),
    )
  }

  async restingSpot(name: string): Promise<Point> {
    const [x, y] = (await this.toyNamed(name).evaluate((toy: HTMLElement) => toy.style.transform))
      .match(/-?[\d.]+/g)!
      .map(Number)
    return { x: x!, y: y! }
  }

  async verifyToyCarriedFrom(name: string, spot: Point, by: Point): Promise<void> {
    const { body } = await this.toyPlace(name)
    expect(body.x - spot.x, `${name} is carried across from its spot`).toBeCloseTo(by.x, -1)
    expect(body.y - spot.y, `${name} is carried down from its spot`).toBeCloseTo(by.y, -1)
  }

  async verifyToyAtRest(name: string): Promise<void> {
    const running = await this.toyNamed(name).evaluate(
      (toy) => toy.getAnimations().filter((animation) => animation.playState !== 'finished').length,
    )
    expect(running).toBe(0)
  }

  async hoverToy(name: string): Promise<void> {
    await this.recordMotionStartingFromNow()
    await this.toyButton(name).hover()
  }

  private async recordMotionStartingFromNow(): Promise<void> {
    await this.page.evaluate(() => {
      const scope = globalThis as unknown as { __motionStarted?: Set<EventTarget> }
      if (!scope.__motionStarted) {
        const started = new Set<EventTarget>()
        for (const type of ['transitionrun', 'animationstart'])
          document.addEventListener(type, (event) => started.add(event.target!), true)
        scope.__motionStarted = started
      }
      scope.__motionStarted.clear()
    })
  }

  async moveMouseOffTheToys(): Promise<void> {
    const hint = this.home().getByText('drag the toys about - tap one to play', { exact: true })
    const { x, y } = centreOf((await hint.boundingBox())!)
    await this.page.mouse.move(x, y)
  }

  async focusToyByKeyboard(name: string): Promise<void> {
    const toy = this.toyButton(name)
    for (let i = 0; i < 60 && !(await toy.evaluate((el) => el === document.activeElement)); i++)
      await this.page.keyboard.press('Tab')
    await expect(toy).toBeFocused()
  }

  async tabAwayFrom(name: string): Promise<void> {
    const toy = this.toyNamed(name)
    for (let i = 0; i < 4 && (await toy.evaluate((el) => el.contains(document.activeElement))); i++)
      await this.page.keyboard.press('Tab')
    expect(await toy.evaluate((el) => el.contains(document.activeElement))).toBe(false)
  }

  async verifyHot(name: string, hot: boolean): Promise<void> {
    const toy = this.toyNamed(name)
    if (hot) await expect(toy).toHaveAttribute('data-hot', '')
    else await expect(toy).not.toHaveAttribute('data-hot')
  }

  async verifyTagShowsBlurb(name: string, blurb: string): Promise<void> {
    const shown = this.tagBlurb(name)
    await expect(shown).toHaveText(blurb)
    await expect(shown).toBeVisible()
  }

  async verifyTagBlurbHidden(name: string): Promise<void> {
    await expect(this.tagBlurb(name)).toBeHidden()
  }

  async toysNearestEachEdge(): Promise<string[]> {
    return this.apps().evaluate((apps) => {
      const toys = [...apps.querySelectorAll<HTMLElement>('[data-app-id]')].map((toy) => ({
        name: toy
          .querySelector('[data-toy-body]')!
          .getAttribute('aria-label')!
          .slice('About '.length),
        box: toy.querySelector('[data-toy-tag]')!.getBoundingClientRect(),
      }))
      const nearest = (gap: (box: DOMRect) => number) =>
        toys.reduce((best, toy) => (gap(toy.box) < gap(best.box) ? toy : best)).name
      return [
        ...new Set([
          nearest((box) => box.left),
          nearest((box) => innerWidth - box.right),
          nearest((box) => box.top),
          nearest((box) => innerHeight - box.bottom),
        ]),
      ]
    })
  }

  async verifyGrownTagOnScreen(name: string): Promise<void> {
    await this.toyNamed(name).locator('[data-toy-label]').hover()
    await this.verifyGrownTagInsideScreenBy(name, 0)
  }

  async verifyGrownTagInsideScreenBy(name: string, margin: number): Promise<void> {
    await expect(this.tagBlurb(name)).toBeVisible()
    const tag = this.toyNamed(name).locator('[data-toy-tag]')
    await expect
      .poll(() => tag.evaluate((el) => el.getAnimations({ subtree: true }).length))
      .toBe(0)
    const box = (await tag.boundingBox())!
    const screen = this.page.viewportSize()!
    const onScreen = `${name}'s grown tag is at least ${margin}px inside the screen`
    expect(box.x, onScreen).toBeGreaterThanOrEqual(margin)
    expect(box.y, onScreen).toBeGreaterThanOrEqual(margin)
    expect(box.x + box.width, onScreen).toBeLessThanOrEqual(screen.width - margin)
    expect(box.y + box.height, onScreen).toBeLessThanOrEqual(screen.height - margin)
  }

  async dragToyTagToTopEdge(name: string): Promise<void> {
    const tag = (await this.toyNamed(name).locator('[data-toy-tag]').boundingBox())!
    await this.dragToy(name, { x: 0, y: 4 - tag.y })
  }

  async toyNames(): Promise<string[]> {
    const bodies = await this.toyBodies().all()
    return Promise.all(
      bodies.map(async (body) => (await body.getAttribute('aria-label'))!.slice('About '.length)),
    )
  }

  async verifyGrownTagOnTop(name: string): Promise<void> {
    await this.toyNamed(name).locator('[data-toy-label]').hover()
    const blurb = this.tagBlurb(name)
    await expect(blurb).toBeVisible()
    await expect.poll(() => blurb.evaluate((el) => el.getAnimations().length)).toBe(0)
    const covered = await blurb.evaluate((el) => {
      const box = el.getBoundingClientRect()
      const [x, y, inset] = [box.left + box.width / 2, box.top + box.height / 2, 12]
      const points = [
        [x, y],
        [box.left + inset, y],
        [box.right - inset, y],
        [x, box.top + inset],
        [x, box.bottom - inset],
      ] as const
      return points.filter(
        ([px, py]) => !el.parentElement!.contains(document.elementFromPoint(px, py)),
      )
    })
    expect(covered, `${name}'s grown blurb is drawn above everything`).toEqual([])
  }

  private tagBlurb(name: string): Locator {
    return this.toyNamed(name).locator('[data-toy-blurb]')
  }

  async verifyPartReacts(name: string, part: string): Promise<void> {
    const moving = this.toyNamed(name).locator(`[data-part="${part}"]`)
    await expect
      .poll(
        () =>
          moving.evaluateAll((parts) => {
            const started = (globalThis as unknown as { __motionStarted?: Set<EventTarget> })
              .__motionStarted
            return parts.some((el) => el.getAnimations().length > 0 || !!started?.has(el))
          }),
        { message: `${name}'s ${part} moves while hot` },
      )
      .toBe(true)
  }

  async verifyNoReactionRunning(): Promise<void> {
    const running = await this.apps().evaluate((apps) =>
      [...apps.querySelectorAll('[data-app-id] [data-part]')].flatMap((part) =>
        part
          .getAnimations()
          .filter((animation) => animation.playState !== 'finished')
          .map(() => part.getAttribute('data-part')),
      ),
    )
    expect(running.filter((part) => part !== 'bird')).toEqual([])
  }

  async verifyPartLoopsEvery(name: string, part: string, periods: number[]): Promise<void> {
    const looping = this.toyNamed(name).locator(`[data-part="${part}"]`)
    await expect
      .poll(() =>
        looping.evaluateAll((parts) =>
          parts
            .flatMap((el) => el.getAnimations())
            .map((animation) => animation.effect!.getTiming())
            .filter((timing) => timing.iterations === Infinity)
            .map((timing) => Number(timing.duration))
            .sort((a, b) => a - b),
        ),
      )
      .toEqual(periods)
  }

  async verifyPartStill(name: string, part: string): Promise<void> {
    const still = this.toyNamed(name).locator(`[data-part="${part}"]`)
    await expect
      .poll(() =>
        still.evaluateAll(
          (parts) =>
            parts
              .flatMap((el) => el.getAnimations())
              .filter((animation) => animation.playState !== 'finished').length,
        ),
      )
      .toBe(0)
  }

  async verifyPartKeepsMoving(name: string, part: string): Promise<void> {
    await this.verifyKeepsMoving(this.toyNamed(name).locator(`[data-part="${part}"]`), name, part)
  }

  async verifyPartDrawn(name: string, part: string, drawn: boolean): Promise<void> {
    await expect(this.toyNamed(name).locator(`[data-part="${part}"]`)).toHaveCount(drawn ? 1 : 0)
  }

  async verifyCardToyKeepsMoving(part: string): Promise<void> {
    await this.verifyKeepsMoving(this.card().locator(`[data-part="${part}"]`), 'the card', part)
  }

  async verifyCardToyDrawnStill(part: string): Promise<void> {
    await expect(this.card().locator(`[data-part="${part}"]`)).toHaveCount(1)
    expect(
      await this.card().evaluate(
        (card) =>
          card
            .getAnimations({ subtree: true })
            .filter((animation) => animation.playState !== 'finished').length,
      ),
    ).toBe(0)
  }

  private async verifyKeepsMoving(moving: Locator, name: string, part: string): Promise<void> {
    await expect
      .poll(
        () =>
          moving.evaluateAll(
            (parts) =>
              parts.length > 0 &&
              parts.every((el) =>
                el
                  .getAnimations({ subtree: true })
                  .some((animation) => animation.effect?.getTiming().iterations === Infinity),
              ),
          ),
        { message: `${name}'s ${part} keeps moving while hot` },
      )
      .toBe(true)
  }

  async toyPlace(name: string): Promise<{ body: Point; label: Point }> {
    const toy = this.toyNamed(name)
    return {
      body: centreOf((await toy.locator('[data-toy-body]').boundingBox())!),
      label: centreOf((await toy.locator('[data-toy-label]').boundingBox())!),
    }
  }

  async towardsTheMiddle(name: string, distance: number): Promise<Point> {
    const { body } = await this.toyPlace(name)
    const viewport = this.page.viewportSize()!
    return {
      x: Math.sign(viewport.width / 2 - body.x) * distance,
      y: Math.sign(viewport.height / 2 - body.y) * distance * 0.5,
    }
  }

  async dragToy(name: string, by: Point): Promise<void> {
    const from = (await this.toyPlace(name)).body
    await this.page.mouse.move(from.x, from.y)
    await this.page.mouse.down()
    await this.page.mouse.move(from.x + by.x, from.y + by.y, { steps: 12 })
    await this.page.waitForTimeout(150)
    await this.page.mouse.up()
  }

  async dragToyThenComeBackWithNoButtonHeld(name: string, by: Point): Promise<Point> {
    const from = (await this.toyPlace(name)).body
    await this.page.mouse.move(from.x, from.y)
    await this.page.mouse.down()
    await this.page.mouse.move(from.x + by.x, from.y + by.y, { steps: 12 })
    await this.page.waitForTimeout(150)
    const released = (await this.toyPlace(name)).body
    await this.toyNamed(name)
      .locator('[data-toy-body]')
      .evaluate(
        (body, at) =>
          body.dispatchEvent(
            new PointerEvent('pointermove', {
              bubbles: true,
              pointerId: 1,
              pointerType: 'mouse',
              isPrimary: true,
              buttons: 0,
              clientX: at.x,
              clientY: at.y,
            }),
          ),
        { x: released.x + by.x, y: released.y + by.y },
      )
    await this.page.mouse.up()
    return released
  }

  async dragToyByTouch(name: string, by: Point): Promise<void> {
    const from = (await this.toyPlace(name)).body
    const touch = await this.page.context().newCDPSession(this.page)
    const at = (x: number, y: number) => [{ x, y, id: 1 }]
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: at(from.x, from.y),
    })
    for (let step = 1; step <= 12; step++)
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: at(from.x + (by.x * step) / 12, from.y + (by.y * step) / 12),
      })
    await this.page.waitForTimeout(150)
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await touch.detach()
  }

  async pressToyByTouch(name: string): Promise<void> {
    const from = (await this.toyPlace(name)).body
    this.finger = await this.page.context().newCDPSession(this.page)
    await this.finger.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: from.x, y: from.y, id: 1 }],
    })
  }

  async liftFinger(): Promise<void> {
    await this.finger!.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await this.finger!.detach()
    this.finger = undefined
  }

  async dragToyLabelOnto(name: string, other: string): Promise<void> {
    const { label } = await this.toyPlace(name)
    const { body } = await this.toyPlace(other)
    await this.dragToy(name, { x: body.x - label.x, y: body.y - label.y })
  }

  async verifyLabelOnTop(name: string): Promise<void> {
    const label = this.toyNamed(name).locator('[data-toy-label]')
    const at = centreOf((await label.boundingBox())!)
    const onTop = await label.evaluate(
      (label, at) => label.contains(document.elementFromPoint(at.x, at.y)),
      at,
    )
    expect(onTop, `${name}'s label sits on top`).toBe(true)
  }

  async holdToyOverThemeToggle(name: string): Promise<void> {
    const from = (await this.toyPlace(name)).body
    const to = centreOf((await this.themeToggle().boundingBox())!)
    await this.page.mouse.move(from.x, from.y)
    await this.page.mouse.down()
    await this.page.mouse.move(to.x, to.y, { steps: 12 })
  }

  async verifyThemeToggleOnTop(): Promise<void> {
    const toggle = this.themeToggle()
    const at = centreOf((await toggle.boundingBox())!)
    const onTop = await toggle.evaluate(
      (toggle, at) => toggle.contains(document.elementFromPoint(at.x, at.y)),
      at,
    )
    expect(onTop, 'the theme toggle sits on top').toBe(true)
  }

  async letGo(): Promise<void> {
    await this.page.mouse.up()
  }

  async pressToyBarelyMoving(name: string): Promise<void> {
    const from = (await this.toyPlace(name)).body
    await this.page.mouse.move(from.x, from.y)
    await this.page.mouse.down()
    await this.page.mouse.move(from.x + 3, from.y + 2, { steps: 3 })
    await this.page.mouse.up()
  }

  async throwToy(name: string, by: Point): Promise<Point> {
    const from = (await this.toyPlace(name)).body
    const released = { x: from.x + by.x, y: from.y + by.y }
    const hand = await this.page.context().newCDPSession(this.page)
    const startedAt = Date.now() / 1000
    const send = (
      type: 'mouseMoved' | 'mousePressed' | 'mouseReleased',
      at: Point,
      frame: number,
      buttons: number,
    ) =>
      hand.send('Input.dispatchMouseEvent', {
        type,
        x: at.x,
        y: at.y,
        button: 'left',
        buttons,
        clickCount: 1,
        timestamp: startedAt + frame / 60,
      })
    await send('mouseMoved', from, 0, 0)
    await send('mousePressed', from, 0, 1)
    for (let frame = 1; frame <= 6; frame++)
      await send(
        'mouseMoved',
        { x: from.x + (by.x * frame) / 6, y: from.y + (by.y * frame) / 6 },
        frame,
        1,
      )
    await send('mouseReleased', released, 7, 0)
    await hand.detach()
    return released
  }

  async verifyToyMovedBy(name: string, before: { body: Point; label: Point }, by: Point) {
    const after = await this.toyPlace(name)
    for (const part of ['body', 'label'] as const) {
      expect(after[part].x - before[part].x, `${name}'s ${part} moves across`).toBeCloseTo(by.x, -1)
      expect(after[part].y - before[part].y, `${name}'s ${part} moves down`).toBeCloseTo(by.y, -1)
    }
  }

  async verifyNoCard(): Promise<void> {
    await this.page.waitForTimeout(200)
    await expect(this.card()).toHaveCount(0)
  }

  async verifyCardOpen(): Promise<void> {
    await expect(this.card()).toBeVisible()
  }

  async pressEnterOnToy(name: string): Promise<void> {
    await this.toyButton(name).focus()
    await this.page.keyboard.press('Enter')
  }

  async verifyToyGlidedOnPast(name: string, released: Point, by: Point): Promise<void> {
    const along = (at: Point) => (at.x * by.x + at.y * by.y) / Math.hypot(by.x, by.y)
    let last = released
    for (let i = 0; i < 40; i++) {
      await this.page.waitForTimeout(100)
      const now = (await this.toyPlace(name)).body
      const settled = Math.hypot(now.x - last.x, now.y - last.y) < 0.5
      last = now
      if (settled) break
    }
    expect(
      along(last) - along(released),
      `${name} glides on past where it was let go`,
    ).toBeGreaterThan(30)
  }

  async verifyToyStaysAt(name: string, released: Point): Promise<void> {
    await this.page.waitForTimeout(400)
    const { body } = await this.toyPlace(name)
    expect(Math.hypot(body.x - released.x, body.y - released.y), `${name} stays put`).toBeLessThan(
      0.5,
    )
  }

  async verifyToysAndLabelsKeepClear(): Promise<void> {
    await expect(this.labels().first()).toBeVisible()
    const boxes = [...(await this.boxes(this.labels())), ...(await this.boxes(this.toyBodies()))]
    const hint = this.home().getByText('drag the toys about - tap one to play', { exact: true })
    await expect(hint).toBeInViewport({ ratio: 1 })
    const shell = await this.shellCorner()
    for (const control of shell)
      expect(intersects((await hint.boundingBox())!, control)).toBe(false)
    const corner = [
      ...shell,
      ...(await this.boxes(this.page.getByRole('button', { name: 'Toggle light/dark theme' }))),
      ...(await this.boxes(hint)),
    ]
    for (const box of boxes)
      for (const control of corner) expect(intersects(box, control)).toBe(false)
    const labels = await this.boxes(this.labels())
    for (const [i, label] of labels.entries())
      for (const other of labels.slice(i + 1)) expect(intersects(label, other)).toBe(false)
  }

  async verifyLabelTargetsWholeAndApart(count: number): Promise<void> {
    await expect(this.labels()).toHaveCount(count)
    const screen = this.page.viewportSize()!
    const labels = await this.boxes(this.labels())
    for (const [i, label] of labels.entries()) {
      expect(Math.round(label.height), `label ${i} is a 44px target`).toBeGreaterThanOrEqual(44)
      expect(label.x, `label ${i} is on screen`).toBeGreaterThanOrEqual(0)
      expect(label.y, `label ${i} is on screen`).toBeGreaterThanOrEqual(0)
      expect(label.x + label.width, `label ${i} is on screen`).toBeLessThanOrEqual(screen.width)
      expect(label.y + label.height, `label ${i} is on screen`).toBeLessThanOrEqual(screen.height)
      for (const [j, other] of labels.slice(i + 1).entries())
        expect(intersects(label, other), `labels ${i} and ${i + 1 + j} overlap`).toBe(false)
    }
  }

  async verifyReachableByKeyboard(names: readonly string[]): Promise<void> {
    const reached: string[] = []
    for (let i = 0; i < names.length * 2 + 8; i++) {
      await this.page.keyboard.press('Tab')
      reached.push(
        await this.page.evaluate(() => {
          const spoken = document.activeElement?.cloneNode(true) as HTMLElement | undefined
          spoken?.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove())
          return spoken?.textContent?.trim() ?? ''
        }),
      )
    }
    for (const name of names) expect(reached).toContain(name)
  }

  private runningAnimations(): Promise<number> {
    return this.home().evaluate(
      (home) =>
        home
          .getAnimations({ subtree: true })
          .filter((animation) => animation.playState !== 'finished').length,
    )
  }

  private runningToyAnimations(): Promise<number> {
    return this.home().evaluate(
      (home) =>
        [...home.querySelectorAll('[data-app-id]')]
          .flatMap((toy) => toy.getAnimations())
          .filter((animation) => animation.playState !== 'finished').length,
    )
  }

  private async waitForToysAtRest(): Promise<void> {
    await expect.poll(() => this.runningToyAnimations(), { timeout: 5000 }).toBe(0)
  }

  private centres(selector: string): Promise<Centres> {
    return this.home().evaluate((home, selector) => {
      const centres: Record<string, { x: number; y: number }> = {}
      for (const toy of home.querySelectorAll<HTMLElement>('[data-app-id]')) {
        const rect = toy.querySelector(selector)!.getBoundingClientRect()
        centres[toy.dataset.appId!] = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
      }
      return centres
    }, selector)
  }

  private scenePaint(): Promise<{ theme: string; floor: string; rug: string; thread: string }> {
    return this.home().evaluate((home) => {
      const paint = (selector: string, property: string) =>
        getComputedStyle(home.querySelector(selector)!).getPropertyValue(property)
      return {
        theme: home.dataset.theme ?? '',
        floor: paint('[data-scene="floor"]', 'background-color'),
        rug: paint('[data-scene="rug"]', 'background-image'),
        thread: paint('[data-scene="stitch"] text', 'fill'),
      }
    })
  }

  private toyNamed(name: string): Locator {
    return this.apps()
      .locator('[data-app-id]')
      .filter({ has: this.page.getByRole('button', { name: `About ${name}`, exact: true }) })
  }

  private themeToggle(): Locator {
    return this.page.getByRole('button', { name: 'Toggle light/dark theme' })
  }

  private toyButton(name: string): Locator {
    return this.apps().getByRole('button', { name: `About ${name}`, exact: true })
  }

  private card(): Locator {
    return this.page.getByRole('dialog')
  }

  private async boxes(locator: Locator): Promise<Box[]> {
    return Promise.all((await locator.all()).map(async (each) => (await each.boundingBox())!))
  }

  private home(): Locator {
    return this.page.locator('[data-home="toybox"]')
  }

  private apps(): Locator {
    return this.home().getByRole('navigation', { name: 'apps' })
  }

  private labels(): Locator {
    return this.apps().locator('[data-toy-label]')
  }

  private toyBodies(): Locator {
    return this.apps().locator('[data-toy-body]')
  }
}
