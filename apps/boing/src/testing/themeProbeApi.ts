import { type Snapshot } from '../engine/index.ts'
import { type Ghost } from '../themes/index.ts'
import { type Rgb } from './rendererProbeApi.ts'

export const THEME_PROBE_KEY = '__boingThemeProbe'

export interface IconPixels {
  readonly colours: number
  readonly partlySeeThrough: number
}

export interface ThemeProbeApi {
  colourAt(snapshot: Snapshot, x: number, y: number): Rgb
  signatureOf(snapshot: Snapshot, ghost?: Ghost | null): string
  rowAt(snapshot: Snapshot, y: number): Rgb[]
  trayIconPixels(kind: string): Promise<IconPixels>
  pictureColourAt(snapshot: Snapshot, x: number, y: number): Promise<Rgb>
}
