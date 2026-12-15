import { type Snapshot } from '../engine/index.ts'
import { type Ghost } from '../themes/index.ts'
import { type Rgb } from './rendererProbeApi.ts'

export const THEME_PROBE_KEY = '__boingThemeProbe'

export interface ThemeProbeApi {
  colourAt(snapshot: Snapshot, x: number, y: number): Rgb
  signatureOf(snapshot: Snapshot, ghost?: Ghost | null): string
}
