import { type SpriteDrawing } from '../spriteAtlas.ts'

export type Pixels = readonly string[]

export type Palette = Readonly<Record<string, string>>

export const CLEAR = '.'

export const INK = 'k'

function at(pixels: Pixels, x: number, y: number): string {
  return pixels[y]?.[x] ?? CLEAR
}

function grid(width: number, height: number, cell: (x: number, y: number) => string): Pixels {
  return Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => cell(x, y)).join(''),
  )
}

export function widthOf(pixels: Pixels): number {
  return pixels[0]?.length ?? 0
}

export function outlined(pixels: Pixels, ink = INK): Pixels {
  return grid(widthOf(pixels) + 2, pixels.length + 2, (x, y) => {
    const inside = at(pixels, x - 1, y - 1)
    if (inside !== CLEAR) return inside
    const touches = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ].some(([dx, dy]) => at(pixels, x - 1 + dx!, y - 1 + dy!) !== CLEAR)
    return touches ? ink : CLEAR
  })
}

export function mirrored(pixels: Pixels): Pixels {
  return pixels.map((row) => [...row].reverse().join(''))
}

export function overlaid(under: Pixels, over: Pixels, dx = 0, dy = 0): Pixels {
  return grid(widthOf(under), under.length, (x, y) => {
    const top = at(over, x - dx, y - dy)
    return top === CLEAR ? at(under, x, y) : top
  })
}

export function disc(size: number, fill: string): Pixels {
  const reach = (size / 2 - 0.25) ** 2
  const centre = size / 2
  return grid(size, size, (x, y) =>
    (x + 0.5 - centre) ** 2 + (y + 0.5 - centre) ** 2 <= reach ? fill : CLEAR,
  )
}

export function diamond(size: number, fill: string): Pixels {
  const centre = (size - 1) / 2
  const reach = Math.floor(size / 2)
  return grid(size, size, (x, y) =>
    Math.abs(x - centre) + Math.abs(y - centre) <= reach ? fill : CLEAR,
  )
}

export function ring(size: number, fill: string): Pixels {
  const inner = disc(size - 2, fill)
  const outer = disc(size, fill)
  return grid(size, size, (x, y) => {
    return at(inner, x - 1, y - 1) === CLEAR ? at(outer, x, y) : CLEAR
  })
}

export function square(width: number, height: number, fill: string): Pixels {
  return grid(width, height, () => fill)
}

export const CHIPPED = 'x'

export function damaged(pixels: Pixels, marks: Pixels): Pixels {
  return grid(widthOf(pixels), pixels.length, (x, y) => {
    const mark = at(marks, x, y)
    if (mark === CHIPPED) return CLEAR
    return mark === CLEAR ? at(pixels, x, y) : mark
  })
}

export function rising(size: number, thickness: number, fill: string): Pixels {
  return grid(size, size, (x, y) => {
    const along = x + y - (size - 1)
    return along >= 0 && along < thickness ? fill : CLEAR
  })
}

export function beside(...pieces: readonly Pixels[]): Pixels {
  const height = Math.max(...pieces.map((piece) => piece.length))
  return Array.from({ length: height }, (_, y) =>
    pieces.map((piece) => piece[y] ?? CLEAR.repeat(widthOf(piece))).join(''),
  )
}

export function centredIn(under: Pixels, over: Pixels, dy = 0): Pixels {
  const dx = Math.floor((widthOf(under) - widthOf(over)) / 2)
  return overlaid(under, over, dx, Math.floor((under.length - over.length) / 2) + dy)
}

export function bevelled(pixels: Pixels, fill: string, light: string, dark: string): Pixels {
  return grid(widthOf(pixels), pixels.length, (x, y) => {
    const key = at(pixels, x, y)
    if (key !== fill) return key
    if (at(pixels, x - 1, y) === CLEAR || at(pixels, x, y - 1) === CLEAR) return light
    if (at(pixels, x + 1, y) === CLEAR || at(pixels, x, y + 1) === CLEAR) return dark
    return key
  })
}

export function pixelSprite(
  name: string,
  pixels: Pixels,
  palette: Palette,
  perStep: number,
): SpriteDrawing {
  const columns = widthOf(pixels)
  const rows = pixels.length
  return {
    name,
    width: columns / perStep,
    height: rows / perStep,
    paint(c) {
      c.scale(1 / perStep, 1 / perStep)
      c.translate(-columns / 2, -rows / 2)
      pixels.forEach((row, y) => {
        ;[...row].forEach((key, x) => {
          if (key === CLEAR) return
          const colour = palette[key]
          if (!colour) throw new Error(`pixels has no colour for "${key}" in ${name}`)
          c.fillStyle = colour
          c.fillRect(x, y, 1, 1)
        })
      })
    },
  }
}

export function mix(from: string, to: string, amount: number): string {
  const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
  const [a, b] = [channels(from), channels(to)]
  return `#${a
    .map((channel, index) =>
      Math.round(channel + (b[index]! - channel) * amount)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}
