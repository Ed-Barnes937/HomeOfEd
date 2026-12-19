import type { AppEntry } from '../../appRegistry.ts'
import { type Box, type LabelArea, layoutLabels } from './labelLayout.ts'
import { slotsFor } from './slots.ts'
import type { Palette, ToyInstance, World } from './toy.ts'
import { toyFor } from './toyFor.ts'
import { wordmarkFont } from './wordmark.ts'
import { createWorld } from './world.ts'

export interface StageEntry {
  app: AppEntry
  label: HTMLElement
}

export interface StageOptions {
  root: HTMLElement
  canvas: HTMLCanvasElement
  entries: readonly StageEntry[]
  reducedMotion: boolean
  isDark: () => boolean
}

interface PlacedToy {
  entry: StageEntry
  toy: ToyInstance
  width: number
  height: number
  box: Box | null
}

const FONT_WAIT_MS = 1800
const RESIZE_SETTLE_MS = 120
const THEME_TOGGLE_ZONE = 72
const SHELL_CORNER_HEIGHT = 80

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

const labelArea = (width: number, height: number): LabelArea => {
  const cornerWidth = Math.min(320, width * 0.6)
  return {
    bounds: { left: 8, top: 8, right: width - 8, bottom: height - 6 },
    keepOut: [
      { x: 0, y: 0, width: THEME_TOGGLE_ZONE, height: THEME_TOGGLE_ZONE },
      { x: width - cornerWidth, y: 0, width: cornerWidth, height: SHELL_CORNER_HEIGHT },
    ],
  }
}

export class SandboxStage {
  private readonly options: StageOptions
  private readonly ctx: CanvasRenderingContext2D
  private world: World | null = null
  private toys: PlacedToy[] = []
  private palette: Palette
  private frame = 0
  private resizeTimer: ReturnType<typeof setTimeout> | undefined
  private readonly resizeObserver: ResizeObserver
  private destroyed = false

  constructor(options: StageOptions) {
    this.options = options
    this.ctx = options.canvas.getContext('2d')!
    this.palette = readPalette(options.root, options.isDark())
    this.resizeObserver = new ResizeObserver(() => {
      clearTimeout(this.resizeTimer)
      this.resizeTimer = setTimeout(() => this.layout(), RESIZE_SETTLE_MS)
    })
    options.canvas.addEventListener('pointerdown', this.onPointerDown)
    options.canvas.addEventListener('pointermove', this.onPointerMove)
    options.canvas.addEventListener('pointerleave', this.onPointerLeave)
    document.fonts?.addEventListener('loadingdone', this.onFontsLoaded)
    void this.whenFontsReady().then(() => {
      if (this.destroyed) return
      this.layout()
      this.resizeObserver.observe(options.root)
      if (!options.reducedMotion) this.frame = requestAnimationFrame(this.loop)
    })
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
    const { canvas } = this.options
    canvas.removeEventListener('pointerdown', this.onPointerDown)
    canvas.removeEventListener('pointermove', this.onPointerMove)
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
    const { root, canvas, entries, reducedMotion } = this.options
    const width = root.clientWidth
    const height = root.clientHeight
    if (width === 0 || height === 0) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const world = createWorldFor(width, height, this.world)
    this.world = world
    const slots = slotsFor(
      entries.map((entry) => entry.app.id),
      world,
    )
    this.toys = entries.map((entry) => ({
      entry,
      toy: toyFor(entry.app).toy.create({
        app: entry.app,
        slot: slots.get(entry.app.id)!,
        world,
        reducedMotion,
      }),
      width: entry.label.offsetWidth,
      height: entry.label.offsetHeight,
      box: null,
    }))
    this.palette = readPalette(root, this.options.isDark())
    this.draw()
  }

  private readonly loop = (now: number): void => {
    this.frame = requestAnimationFrame(this.loop)
    for (const { toy } of this.toys) toy.step(now)
    this.draw()
  }

  private draw(): void {
    const world = this.world!
    const { ctx, palette } = this
    ctx.clearRect(0, 0, world.width, world.height)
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
      this.toys.map(({ entry, toy, width, height }) => ({
        id: entry.app.id,
        anchor: toy.label(),
        width,
        height,
        moving: toy.labelMoves ?? false,
      })),
      labelArea(world.width, world.height),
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
  }

  private toyAt(x: number, y: number): ToyInstance | undefined {
    const frontFirst = [
      ...this.toys.filter(({ toy }) => !toy.behindWordmark),
      ...this.toys.filter(({ toy }) => toy.behindWordmark),
    ].reverse()
    return frontFirst.find(({ toy }) => toy.hits(x, y))?.toy
  }

  private pointAt(event: PointerEvent): [number, number] {
    const rect = this.options.canvas.getBoundingClientRect()
    return [event.clientX - rect.left, event.clientY - rect.top]
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (!this.world) return
    const [x, y] = this.pointAt(event)
    const toy = this.toyAt(x, y)
    if (!toy) return
    toy.poke(x, y)
    if (this.options.reducedMotion) this.draw()
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (!this.world) return
    const [x, y] = this.pointAt(event)
    Object.assign(this.world.pointer, { x, y, inside: true, movedAt: performance.now() })
    this.options.canvas.style.cursor = this.toyAt(x, y) ? 'pointer' : ''
  }

  private readonly onPointerLeave = (): void => {
    if (this.world) this.world.pointer.inside = false
  }

  private readonly onFontsLoaded = (): void => {
    if (this.world) this.layout()
  }
}

const createWorldFor = (width: number, height: number, previous: World | null): World => {
  const world = createWorld(width, height)
  if (previous) Object.assign(world.pointer, previous.pointer)
  return world
}
