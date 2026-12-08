import { seededRandom } from '../wobble.ts'

export const SLATE = '#2c4636'

const TILE = 384
const CELLS = 6
const DUST = 0.06

let tile: HTMLCanvasElement | null | undefined
const patterns = new WeakMap<CanvasRenderingContext2D, CanvasPattern | null>()

// The swap-in point for Ed's look/slate.png: return the decoded image here instead of the
// code-drawn tile, and drawSlate repeats it under every board and journey.
export function slateTile(): CanvasImageSource | null {
  if (tile === undefined) tile = typeof document === 'undefined' ? null : drawDustTile()
  return tile
}

export function drawSlate(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.fillStyle = SLATE
  ctx.fillRect(0, 0, width, height)
  const source = slateTile()
  if (!source) return
  if (!patterns.has(ctx)) patterns.set(ctx, ctx.createPattern(source, 'repeat'))
  const pattern = patterns.get(ctx)
  if (!pattern) return
  ctx.fillStyle = pattern
  ctx.fillRect(0, 0, width, height)
}

function drawDustTile(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = TILE
  canvas.height = TILE
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(TILE, TILE)
  const coarse = latticeNoise(CELLS, 11)
  const fine = latticeNoise(CELLS * 4, 12)
  for (let py = 0; py < TILE; py++) {
    for (let px = 0; px < TILE; px++) {
      const u = px / TILE
      const v = py / TILE
      const dust = Math.max(0, coarse(u, v) * 0.75 + fine(u, v) * 0.25 - 0.45) * 2
      const i = (py * TILE + px) * 4
      image.data[i] = 255
      image.data[i + 1] = 255
      image.data[i + 2] = 255
      image.data[i + 3] = Math.round(Math.min(1, dust) * DUST * 255)
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas
}

function latticeNoise(cells: number, seed: number) {
  const random = seededRandom(seed)
  const grid = Array.from({ length: cells * cells }, () => random())
  const at = (cx: number, cy: number) =>
    grid[((cy + cells) % cells) * cells + ((cx + cells) % cells)]!
  const ease = (t: number) => t * t * (3 - 2 * t)
  return (u: number, v: number) => {
    const x = u * cells
    const y = v * cells
    const cx = Math.floor(x)
    const cy = Math.floor(y)
    const tx = ease(x - cx)
    const ty = ease(y - cy)
    const top = at(cx, cy) * (1 - tx) + at(cx + 1, cy) * tx
    const bottom = at(cx, cy + 1) * (1 - tx) + at(cx + 1, cy + 1) * tx
    return top * (1 - ty) + bottom * ty
  }
}
