export const RENDERER_PROBE_KEY = '__boingRendererProbe'

export type Rgb = [number, number, number]

export interface RendererProbeApi {
  stretchTwoTexels(smoothing: boolean): Rgb[]
  overlapRedThenGreen(blend: 'normal' | 'additive'): Rgb
}
