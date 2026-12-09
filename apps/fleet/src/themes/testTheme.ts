import type { ThemeId } from './registry.ts'

export const TEST_THEME_KEY = '__fleetTestTheme'

export function pinnedThemeId(): ThemeId | undefined {
  return (globalThis as unknown as Record<string, ThemeId | undefined>)[TEST_THEME_KEY]
}
