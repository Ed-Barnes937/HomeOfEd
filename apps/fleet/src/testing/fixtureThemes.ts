import type { Page } from '@playwright/test'

import { deepSpace } from '../themes/deepSpace.ts'
import type { BuiltTheme } from '../themes/registry.ts'
import type { Theme } from '../themes/theme.ts'

export const FIXTURE_THEMES_KEY = '__fleetFixtureThemes'

export const FIXTURE_LAUNCH_FROM = 777

function fixtureTheme(name: string, journeyName: string, background: string, panel: string): Theme {
  return {
    ...deepSpace,
    name,
    journeyName,
    sounds: {
      ...deepSpace.sounds,
      launch: [
        { wave: 'sine', from: FIXTURE_LAUNCH_FROM, to: 400, start: 0, duration: 0.1, gain: 0.2 },
      ],
    },
    tokens: { ...deepSpace.tokens, '--fleet-background': background, '--fleet-panel': panel },
    drawBackground(ctx, width, height) {
      ctx.fillStyle = background
      ctx.fillRect(0, 0, width, height)
    },
  }
}

export const fixtureDay = fixtureTheme('day', 'sky', '#f4e9c8', '#fff0b0')
export const fixtureSlate = fixtureTheme('slate', 'rock', '#223a2a', '#335544')
export const fixtureWax = fixtureTheme('wax', 'paper', '#7a3a5c', '#a05080')

export const fixtureThemes: readonly BuiltTheme[] = [
  { id: 'deep-space', unlock: { kind: 'start' }, theme: deepSpace },
  { id: 'solar-system', unlock: { kind: 'start' }, theme: fixtureDay },
  { id: 'chalkboard', unlock: { kind: 'level', level: 1 }, theme: fixtureSlate },
  { id: 'crayon', unlock: { kind: 'challenge' }, theme: fixtureWax },
]

export async function useFixtureThemes(page: Page): Promise<void> {
  await page.evaluate((key) => {
    ;(globalThis as unknown as Record<string, unknown>)[key] = true
  }, FIXTURE_THEMES_KEY)
}

export function themesForHarness(): readonly BuiltTheme[] | undefined {
  return (globalThis as unknown as Record<string, boolean | undefined>)[FIXTURE_THEMES_KEY]
    ? fixtureThemes
    : undefined
}
