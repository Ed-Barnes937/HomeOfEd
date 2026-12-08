import { defaultTheme, type BuiltTheme, type ThemeId } from './registry.ts'
import { isUnlocked, type PlayerProgress, type UnlockRule } from './unlock.ts'

export interface ThemeChoice {
  readonly id: ThemeId
  readonly unlocked: boolean
  readonly unlock: UnlockRule
}

export function themeChoices(
  entries: readonly BuiltTheme[],
  progress: PlayerProgress,
): ThemeChoice[] {
  return entries.map(({ id, unlock }) => ({ id, unlock, unlocked: isUnlocked(unlock, progress) }))
}

export function themeToUse(
  entries: readonly BuiltTheme[],
  chosen: string | null,
  progress: PlayerProgress,
): BuiltTheme {
  const entry = entries.find((candidate) => candidate.id === chosen)
  if (entry && isUnlocked(entry.unlock, progress)) return entry
  return entries.find((candidate) => candidate.id === defaultTheme.id) ?? entries[0]!
}
