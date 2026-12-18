import { type SidePair } from '../themes/sideColours.ts'
import { type ThemeMeasure } from '../themes/themeChecks.ts'

export const TELL_APART_PROBE_KEY = '__boingTellApartProbe'

export interface TellApartProbeApi {
  measureEveryTheme(cssPxPerStep: number, pairs: readonly SidePair[]): ThemeMeasure[]
}
