import { cardboard } from './cardboard/index.ts'
import { type SidePair, sidePairOf } from './sideColours.ts'
import { type SideColours, sidesIn, type Theme } from './theme.ts'
import { neon } from './neon/index.ts'
import { pixels } from './pixels/index.ts'
import { toyBox } from './toyBox/index.ts'

export const THEMES: readonly Theme[] = [toyBox, neon, pixels, cardboard]

export interface ThemeChoice {
  readonly theme: Theme
  readonly pair: SidePair
}

export interface StoredChoice {
  readonly theme: string | null
  readonly sideColours: readonly string[] | null
}

export function choiceOf(stored: StoredChoice, themes: readonly Theme[]): ThemeChoice {
  return {
    theme: themes.find((theme) => theme.name === stored.theme) ?? toyBox,
    pair: sidePairOf(stored.sideColours),
  }
}

export function sidesOf(choice: ThemeChoice): SideColours {
  return sidesIn(choice.theme, choice.pair)
}

export function heaviestTheme(themes: readonly Theme[]): Theme {
  return themes.reduce((heaviest, theme) => (theme.weight > heaviest.weight ? theme : heaviest))
}
