import { appById } from '../pages/appRegistry.ts'
import type { Palette, Slot, Toy, ToyInstance, World } from '../pages/homes/sandbox/toy.ts'

export const PALETTE: Palette = {
  dark: false,
  fg: '#2c322e',
  muted: '#6b6f68',
  faint: '#a6a69b',
  accent: '#c07a35',
  line: '#d8d0c2',
  card: '#fffaf0',
  bg: '#ece5da',
}

export function fakeWorld(width = 1440, height = 800, phone = false): World {
  const floorY = height - (phone ? 56 : 64)
  return {
    width,
    height,
    phone,
    floorY,
    wordmark: { phone, fontSize: 0, segments: [], lastBaseline: 0 },
    cell: 4,
    columns: 0,
    rows: 0,
    solid: new Uint8Array(0),
    sand: new Uint8Array(0),
    cellAt: () => -1,
    isSolid: () => false,
    occupied: () => false,
    pointer: { x: -999, y: -999, inside: false, down: false, grabbed: false, movedAt: -Infinity },
  }
}

export function createToy(
  toy: Toy,
  appId: string,
  slot: Slot,
  { reducedMotion = false, world = fakeWorld() }: { reducedMotion?: boolean; world?: World } = {},
): ToyInstance {
  return toy.create({ app: appById(appId)!, slot, world, reducedMotion })
}

export type DrawCall = { name: string; args: unknown[] }

export type TextMeasure = (text: string, fontSize: number) => number

export const evenGlyphs: TextMeasure = (text, fontSize) => text.length * fontSize * 0.5

export const fontSizeOf = (font: string): number =>
  Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 20)

export function drawnFrame(
  instance: ToyInstance,
  palette: Palette = PALETTE,
  measure: TextMeasure = evenGlyphs,
): DrawCall[] {
  const calls: DrawCall[] = []
  let font = ''
  const ctx = new Proxy(
    {},
    {
      get:
        (_, name: string) =>
        (...args: unknown[]) => {
          calls.push({ name, args })
          return name === 'measureText'
            ? { width: measure(String(args[0]), fontSizeOf(font)) }
            : undefined
        },
      set: (_, name: string, value: unknown) => {
        calls.push({ name: `set ${name}`, args: [value] })
        if (name === 'font') font = String(value)
        return true
      },
    },
  ) as CanvasRenderingContext2D
  instance.draw(ctx, palette)
  return calls
}

export function tap(instance: ToyInstance, x: number, y: number): void {
  instance.pointerDown?.(x, y)
  instance.pointerUp?.(x, y)
  instance.poke(x, y)
}

export function drag(instance: ToyInstance, from: [number, number], to: [number, number]): void {
  instance.pointerDown!(...from)
  for (let step = 1; step <= 4; step++) {
    instance.pointerMove!(
      from[0] + ((to[0] - from[0]) * step) / 4,
      from[1] + ((to[1] - from[1]) * step) / 4,
    )
  }
  instance.pointerUp!(...to)
}
