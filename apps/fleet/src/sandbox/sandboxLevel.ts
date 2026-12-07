import { foePresets } from '../game/foePresets.ts'
import type { Level, LevelPlanet } from '../game/game.ts'
import { generateMap } from '../game/mapGenerator.ts'
import type { SandboxSettings } from './sandboxSave.ts'

export const TEST_SANDBOX_MAP_KEY = '__fleetTestSandboxMap'

export function sandboxLevel(settings: SandboxSettings, seed: number): Level {
  const testMap = (globalThis as unknown as Record<string, LevelPlanet[] | undefined>)[
    TEST_SANDBOX_MAP_KEY
  ]
  return {
    cut: settings.cut,
    readout: settings.readout,
    planets: testMap ?? generateMap(settings.size, seed),
    foe: foePresets[settings.foe],
  }
}
