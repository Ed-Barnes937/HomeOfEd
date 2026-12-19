import { chalkboard } from './chalkboard/chalkboard.ts'
import { deepSpace } from './deepSpace.ts'
import { pencil } from './pencil/pencil.ts'
import { solarSystem } from './solarSystem.ts'
import type { Theme } from './theme.ts'
import type { UnlockRule } from './unlock.ts'

export type ThemeId =
  'deep-space' | 'solar-system' | 'pencil' | 'chalkboard' | 'neon' | 'islands' | 'crayon' | 'aurora'

export interface ThemeEntry {
  readonly id: ThemeId
  readonly unlock: UnlockRule
  readonly theme: Theme | null
}

export interface BuiltTheme extends ThemeEntry {
  readonly theme: Theme
}

export const themeRegistry: readonly ThemeEntry[] = [
  { id: 'deep-space', unlock: { kind: 'start' }, theme: deepSpace },
  { id: 'solar-system', unlock: { kind: 'start' }, theme: solarSystem },
  { id: 'pencil', unlock: { kind: 'start' }, theme: pencil },
  { id: 'chalkboard', unlock: { kind: 'level', level: 3 }, theme: chalkboard },
  { id: 'neon', unlock: { kind: 'level', level: 6 }, theme: null },
  { id: 'islands', unlock: { kind: 'level', level: 9 }, theme: null },
  { id: 'crayon', unlock: { kind: 'challenge' }, theme: null },
  { id: 'aurora', unlock: { kind: 'tough' }, theme: null },
]

export const builtThemes: readonly BuiltTheme[] = themeRegistry.filter(
  (entry): entry is BuiltTheme => entry.theme !== null,
)

export const defaultTheme: BuiltTheme = builtThemes.find((entry) => entry.id === 'deep-space')!
