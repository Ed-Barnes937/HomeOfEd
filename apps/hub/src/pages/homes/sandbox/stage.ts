import type { AppEntry } from '../../appRegistry.ts'
import { frameClock } from './frameClock.ts'
import { type Box, type LabelArea, layoutLabels, placeBlurb, placeHint } from './labelLayout.ts'
import { slotsFor } from './slots.ts'
import type { Palette, Slot, Toy, ToyInstance, World } from './toy.ts'
import { toyFor } from './toyFor.ts'
import { wordmarkFont } from './wordmark.ts'
import { createWorld, refreshWorld } from './world.ts'

export interface StageEntry {
  app: AppEntry
  label: HTMLElement
}

export interface StageOptions {
  root: HTMLElement
  canvas: HTMLCanvasElement
  entries: readonly StageEntry[]
  toys: ReadonlyMap<string, Toy>
  reducedMotion: boolean
  isDark: () => boolean
  keepClear: readonly (Element | null)[]
  hint: HTMLElement
  blurb: HTMLElement
  onHover: (appId: string | undefined) => void
  onTap: (appId: string) => void
}

interface Gesture {
  pressed: PlacedToy | undefined
  owner: ToyInstance | undefined
  x0: number
  y0: number
  moved: boolean
}

interface PlacedToy {
  entry: StageEntry
  slot: Slot
  toy: ToyInstance
  width: number
  height: number
  box: Box | null
}

interface OpenBlurb {
  appId: string
  width: number
  height: number
}

const FONT_WAIT_MS = 1800
const RESIZE_SETTLE_MS = 120
const CORNER_MARGIN = 6
const TAP_SLOP = 8
const HINT_TOP = 20

const pillInsetOf = (label: HTMLElement | undefined): number =>
  label ? parseFloat(getComputedStyle(label, '::after').bottom) : 0

const readPalette = (root: HTMLElement, dark: boolean): Palette => {
  const style = getComputedStyle(root)
  const token = (name: string): string => style.getPropertyValue(name).trim()
  return {
    dark,
    fg: token('--fg'),
    muted: token('--muted'),
    faint: token('--faint'),
    accent: token('--accent'),
    line: token('--line'),
    card: token('--card-bg'),
    bg: token('--bg'),
  }
}

const sameSlot = (a: Slot, b: Slot): boolean => a.x === b.x && a.y === b.y && a.size === b.size

const labelArea = (width: number, height: number, keepOut: Box[]): LabelArea => ({
  bounds: { left: 8, top: 8, right: width - 8, bottom: height - 6 },
  keepOut,
})

export class SandboxStage {
  private readonly options: StageOptions
  private readonly ctx: CanvasRenderingContext2D
  private world: World | null = null
  private toys: PlacedToy[] = []
  private palette: Palette
  private frame = 0
  private laidOutWidth = 0
  private pillInset = 0
  private gesture: Gesture | null = null
  private keepOut: Box[] = []
  private openBlurb: OpenBlurb | null = null
  private hovered: string | undefined
  private entries: readonly StageEntry[]
  private resizeTimer: ReturnType<typeof setTimeout> | undefined
  private readonly resizeObserver: ResizeObserver
  private readonly cornerObserver: ResizeObserver
  private readonly framesSince = frameClock()
  private destroyed = false

  constructor(options: StageOptions) {
    this.options = options
    this.entries = options.entries
    this.ctx = options.canvas.getContext('2d')!
    this.palette = readPalette(options.root, options.isDark())
    this.resizeObserver = new ResizeObserver(() => {
      clearTimeout(this.resizeTimer)
      this.resizeTimer = setTimeout(() => this.layout(), RESIZE_SETTLE_MS)
    })
    this.cornerObserver = new ResizeObserver(() => {
      this.measureCorner()
      if (this.world) this.placeLabels(this.world)
    })
    options.canvas.addEventListener('pointerdown', this.onPointerDown)
    options.canvas.addEventListener('pointermove', this.onPointerMove)
    options.canvas.addEventListener('pointerup', this.onPointerUp)
    options.canvas.addEventListener('pointercancel', this.onPointerCancel)
    options.canvas.addEventListener('pointerleave', this.onPointerLeave)
    document.fonts?.addEventListener('loadingdone', this.onFontsLoaded)
    void this.whenFontsReady().then(() => {
      if (this.destroyed) return
      this.layout()
      this.resizeObserver.observe(options.root)
      for (const element of options.keepClear) if (element) this.cornerObserver.observe(element)
      this.cornerObserver.observe(options.hint)
      if (!options.reducedMotion) this.frame = requestAnimationFrame(this.loop)
    })
  }

  setEntries(entries: readonly StageEntry[]): void {
    this.entries = entries
    const { world } = this
    if (!world) return
    const slots = slotsFor(
      entries.map((entry) => entry.app.id),
      world,
    )
    const placed = new Map(this.toys.map((toy) => [toy.entry.app.id, toy]))
    const staying = new Set(entries.map((entry) => entry.app.id))
    for (const [id, { toy }] of placed) if (!staying.has(id)) toy.dispose?.()
    this.pillInset = pillInsetOf(entries[0]?.label)
    this.toys = entries.map((entry) => {
      const slot = slots.get(entry.app.id)!
      const kept = placed.get(entry.app.id)
      if (kept) {
        if (!sameSlot(kept.slot, slot)) this.toyIn(entry, slot, kept.toy)
        return { ...kept, entry, slot }
      }
      return {
        entry,
        slot,
        toy: this.toyIn(entry, slot, undefined),
        width: entry.label.offsetWidth,
        height: entry.label.offsetHeight,
        box: null,
      }
    })
    this.draw()
  }

  showBlurb(appId: string | null): void {
    const { blurb } = this.options
    this.openBlurb = appId ? { appId, width: blurb.offsetWidth, height: blurb.offsetHeight } : null
    this.placeBlurb()
  }

  repaint(): void {
    this.palette = readPalette(this.options.root, this.options.isDark())
    if (this.world) this.draw()
  }

  destroy(): void {
    this.destroyed = true
    cancelAnimationFrame(this.frame)
    clearTimeout(this.resizeTimer)
    this.resizeObserver.disconnect()
    this.cornerObserver.disconnect()
    const { canvas } = this.options
    canvas.removeEventListener('pointerdown', this.onPointerDown)
    canvas.removeEventListener('pointermove', this.onPointerMove)
    canvas.removeEventListener('pointerup', this.onPointerUp)
    canvas.removeEventListener('pointercancel', this.onPointerCancel)
    canvas.removeEventListener('pointerleave', this.onPointerLeave)
    document.fonts?.removeEventListener('loadingdone', this.onFontsLoaded)
  }

  private async whenFontsReady(): Promise<void> {
    if (!document.fonts) return
    await Promise.race([
      Promise.all([
        document.fonts.load(wordmarkFont('bold', 100)),
        document.fonts.load(wordmarkFont('serif', 100)),
      ]).catch(() => undefined),
      new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
    ])
  }

  private layout(): void {
    const { root, canvas } = this.options
    const { entries } = this
    const width = root.clientWidth
    const height = root.clientHeight
    if (width === 0 || height === 0) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    if (this.world) refreshWorld(this.world, width, height)
    else this.world = createWorld(width, height)
    const slots = slotsFor(
      entries.map((entry) => entry.app.id),
      this.world,
    )
    const keepToys = width === this.laidOutWidth && this.toys.length === entries.length
    this.laidOutWidth = width
    this.pillInset = pillInsetOf(entries[0]?.label)
    this.toys = entries.map((entry, i) => {
      const slot = slots.get(entry.app.id)!
      return {
        entry,
        slot,
        toy: this.toyIn(entry, slot, keepToys ? this.toys[i]!.toy : undefined),
        width: entry.label.offsetWidth,
        height: entry.label.offsetHeight,
        box: null,
      }
    })
    this.measureCorner()
    this.palette = readPalette(root, this.options.isDark())
    this.draw()
  }

  private toyIn(entry: StageEntry, slot: Slot, kept: ToyInstance | undefined): ToyInstance {
    if (kept) {
      kept.resize(slot)
      return kept
    }
    const { toys, reducedMotion } = this.options
    return toyFor(entry.app, toys).toy.create({
      app: entry.app,
      slot,
      world: this.world!,
      reducedMotion,
    })
  }

  private readonly loop = (now: number): void => {
    this.frame = requestAnimationFrame(this.loop)
    const frames = this.framesSince(now)
    for (const { toy } of this.toys) toy.step(now, frames)
    this.draw()
  }

  private draw(): void {
    const world = this.world!
    const { ctx, palette } = this
    ctx.clearRect(0, 0, world.width, world.height)
    ctx.fillStyle = palette.dark ? 'rgba(236,229,218,.04)' : 'rgba(44,50,46,.04)'
    ctx.fillRect(0, world.floorY, world.width, world.height - world.floorY)
    ctx.fillStyle = palette.line
    ctx.fillRect(0, world.floorY, world.width, 1)
    for (const { toy } of this.toys) if (toy.behindWordmark) toy.draw(ctx, palette)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    for (const segment of world.wordmark.segments) {
      ctx.font = wordmarkFont(segment.style, world.wordmark.fontSize)
      ctx.fillStyle = segment.style === 'serif' ? palette.accent : palette.fg
      ctx.fillText(segment.text, segment.x, segment.baseline)
    }
    for (const { toy } of this.toys) if (!toy.behindWordmark) toy.draw(ctx, palette)
    this.placeLabels(world)
  }

  private placeLabels(world: World): void {
    const boxes = layoutLabels(
      this.toys.map(({ entry, toy, width, height, box }) => ({
        id: entry.app.id,
        anchor: toy.label(),
        width,
        height,
        moving: toy.labelMoves ?? false,
        ...(box ? { previous: box } : {}),
      })),
      {
        ...labelArea(world.width, world.height, this.keepOut),
        floorY: world.floorY + this.pillInset,
      },
    )
    for (const placed of this.toys) {
      const box = boxes.get(placed.entry.app.id)!
      if (
        placed.box &&
        Math.abs(placed.box.x - box.x) < 0.4 &&
        Math.abs(placed.box.y - box.y) < 0.4
      )
        continue
      placed.box = box
      placed.entry.label.style.transform = `translate(${box.x.toFixed(1)}px, ${box.y.toFixed(1)}px)`
      placed.entry.label.style.visibility = 'visible'
    }
    this.placeBlurb()
  }

  private placeBlurb(): void {
    const { blurb } = this.options
    const { openBlurb, world } = this
    const label = openBlurb && this.toys.find((toy) => toy.entry.app.id === openBlurb.appId)?.box
    if (!openBlurb || !label || !world) {
      delete blurb.dataset.open
      return
    }
    const box = placeBlurb(label, openBlurb, labelArea(world.width, world.height, this.keepOut))
    blurb.style.transform = `translate(${box.x.toFixed(1)}px, ${box.y.toFixed(1)}px)`
    blurb.dataset.open = ''
  }

  private placedAt(x: number, y: number): PlacedToy | undefined {
    const frontFirst = [
      ...this.toys.filter(({ toy }) => !toy.behindWordmark),
      ...this.toys.filter(({ toy }) => toy.behindWordmark),
    ].reverse()
    return frontFirst.find(({ toy }) => toy.hits(x, y))
  }

  private pointAt(event: PointerEvent): [number, number] {
    const rect = this.options.canvas.getBoundingClientRect()
    return [event.clientX - rect.left, event.clientY - rect.top]
  }

  private measureCorner(): void {
    const { keepClear, root, hint } = this.options
    const origin = root.getBoundingClientRect()
    const corners = keepClear.flatMap((element) => {
      if (!element) return []
      const rect = element.getBoundingClientRect()
      return {
        x: rect.left - origin.left - CORNER_MARGIN,
        y: rect.top - origin.top - CORNER_MARGIN,
        width: rect.width + CORNER_MARGIN * 2,
        height: rect.height + CORNER_MARGIN * 2,
      }
    })
    const spot = placeHint(
      { width: hint.offsetWidth, height: hint.offsetHeight },
      labelArea(root.clientWidth, root.clientHeight, corners),
      HINT_TOP,
    )
    hint.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)`
    hint.dataset.placed = ''
    this.keepOut = [
      ...corners,
      {
        x: spot.x - CORNER_MARGIN,
        y: spot.y - CORNER_MARGIN,
        width: spot.width + CORNER_MARGIN * 2,
        height: spot.height + CORNER_MARGIN * 2,
      },
    ]
  }

  private hover(appId: string | undefined): void {
    if (appId === this.hovered) return
    this.hovered = appId
    this.options.onHover(appId)
  }

  private trackPointer(event: PointerEvent): [number, number] {
    const [x, y] = this.pointAt(event)
    Object.assign(this.world!.pointer, { x, y, inside: true, movedAt: performance.now() })
    return [x, y]
  }

  private afterGesture(): void {
    if (this.options.reducedMotion) this.draw()
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (!this.world) return
    this.options.canvas.setPointerCapture(event.pointerId)
    const [x, y] = this.trackPointer(event)
    const pressed = this.placedAt(x, y)
    const owner = pressed?.toy.pointerDown ? pressed.toy : undefined
    Object.assign(this.world.pointer, { down: true, grabbed: owner !== undefined })
    this.gesture = { pressed, owner, x0: x, y0: y, moved: false }
    owner?.pointerDown!(x, y)
    this.afterGesture()
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (!this.world) return
    const [x, y] = this.trackPointer(event)
    const { gesture } = this
    if (gesture) {
      if (Math.hypot(x - gesture.x0, y - gesture.y0) > TAP_SLOP) gesture.moved = true
      gesture.owner?.pointerMove?.(x, y)
      this.afterGesture()
      return
    }
    const placed = this.placedAt(x, y)
    this.options.canvas.style.cursor = placed ? 'pointer' : ''
    if (event.pointerType !== 'touch') this.hover(placed?.entry.app.id)
  }

  private readonly onPointerUp = (event: PointerEvent): void => {
    const gesture = this.endGesture(event)
    if (!gesture || gesture.moved) return
    const [x, y] = this.pointAt(event)
    if (gesture.pressed) {
      gesture.pressed.toy.poke(x, y)
      this.options.onTap(gesture.pressed.entry.app.id)
    } else for (const { toy } of this.toys) toy.pokeEmpty?.(x, y)
    this.afterGesture()
  }

  private readonly onPointerCancel = (event: PointerEvent): void => {
    this.endGesture(event)
  }

  private endGesture(event: PointerEvent): Gesture | null {
    const { gesture, world } = this
    if (!gesture || !world) return null
    this.gesture = null
    const [x, y] = this.trackPointer(event)
    Object.assign(world.pointer, { down: false, grabbed: false })
    gesture.owner?.pointerUp?.(x, y)
    this.afterGesture()
    return gesture
  }

  private readonly onPointerLeave = (): void => {
    if (this.world) this.world.pointer.inside = false
    this.hover(undefined)
  }

  private readonly onFontsLoaded = (): void => {
    if (this.world) this.layout()
  }
}
