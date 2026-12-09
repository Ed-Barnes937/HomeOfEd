import type { StorageLike } from '@hoe/accounts'

import { foeStrengths, type FoeStrength } from '../game/foePresets.ts'
import type { Cut, ReadoutForm } from '../game/game.ts'
import { mapSizes, type MapSize } from '../game/mapGenerator.ts'
import { CHALLENGE_WINS, recordGame, type Challenge, type GameEnd } from './challenge.ts'

export const SANDBOX_KEY = 'fleet:sandbox'

export const cuts: readonly Cut[] = [2, 3, 4, 8]
export const readoutForms: readonly ReadoutForm[] = ['ships', 'fraction', 'percent']

export interface SandboxSettings {
  cut: Cut
  readout: ReadoutForm
  foe: FoeStrength
  size: MapSize
}

export const defaultSettings: SandboxSettings = {
  cut: 8,
  readout: 'percent',
  foe: 'sharp',
  size: 'medium',
}

export interface SandboxSave {
  readonly settings: SandboxSettings
  readonly challenge: Challenge
  choose(change: Partial<SandboxSettings>): SandboxSettings
  record(foe: FoeStrength, end: GameEnd): Challenge
}

export function openSandbox(storage: StorageLike | null): SandboxSave {
  let { settings, challenge } = read(storage)
  const save = () => {
    try {
      storage?.setItem(SANDBOX_KEY, JSON.stringify({ settings, challenge }))
    } catch {
      // Refused or full storage: the session keeps its choices in memory.
    }
  }
  return {
    get settings() {
      return settings
    },
    get challenge() {
      return challenge
    },
    choose(change) {
      settings = { ...settings, ...change }
      save()
      return settings
    },
    record(foe, end) {
      challenge = recordGame(challenge, foe, end)
      save()
      return challenge
    },
  }
}

function oneOf<T>(options: readonly T[], value: unknown, fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback
}

function read(storage: StorageLike | null): { settings: SandboxSettings; challenge: Challenge } {
  let stored: { settings?: Record<string, unknown>; challenge?: Record<string, unknown> } | null
  try {
    stored = JSON.parse(storage?.getItem(SANDBOX_KEY) ?? 'null') as typeof stored
  } catch {
    stored = null
  }
  const s = stored?.settings ?? {}
  const c = stored?.challenge ?? {}
  const storedStreak = Number.isInteger(c.streak) ? (c.streak as number) : 0
  const streak = Math.min(CHALLENGE_WINS, Math.max(0, storedStreak))
  return {
    settings: {
      cut: oneOf(cuts, s.cut, defaultSettings.cut),
      readout: oneOf(readoutForms, s.readout, defaultSettings.readout),
      foe: oneOf(foeStrengths, s.foe, defaultSettings.foe),
      size: oneOf(mapSizes, s.size, defaultSettings.size),
    },
    challenge: { streak, met: c.met === true },
  }
}
