export const RENDERER_PROBE_KEY = '__boingRendererProbe'

import { type PixelGrid } from '../themes/renderer.ts'

export type Rgb = [number, number, number]

export interface Bar {
  readonly x: number
  readonly width: number
  readonly angle: number
}

export interface RendererProbeApi {
  stretchTwoTexels(grid: PixelGrid | null, loadedUnder?: PixelGrid | null): Rgb[]
  drawRedBar(grid: PixelGrid | null, bar: Bar): Rgb[]
  overlapRedThenGreen(blend: 'normal' | 'additive'): Rgb
}
