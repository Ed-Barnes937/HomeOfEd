import { builtThemes, defaultTheme } from './registry.ts'
import type { Theme } from './theme.ts'

export const TEST_THEME_KEY = '__fleetTestTheme'

export function startingTheme(): Theme {
  const id = (globalThis as unknown as Record<string, string | undefined>)[TEST_THEME_KEY]
  return builtThemes.find((entry) => entry.id === id)?.theme ?? defaultTheme.theme
}
