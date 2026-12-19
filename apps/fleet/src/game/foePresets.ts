import type { FoeSettings } from './foe.ts'

export const foeStrengths = ['gentle', 'steady', 'sharp', 'toughest'] as const
export type FoeStrength = (typeof foeStrengths)[number]

export const foePresets: Record<FoeStrength, FoeSettings> = {
  gentle: {
    thinkInterval: 10,
    jitter: 0.3,
    fewestShips: 12,
    share: 0.5,
    targeting: 'nearest',
    reinforce: false,
    justEnough: false,
    keepsASlice: false,
    moves: 'every-planet',
    reach: null,
    fullness: 0,
  },
  steady: {
    thinkInterval: 7,
    jitter: 0.25,
    fewestShips: 10,
    share: 0.5,
    targeting: 'weakest',
    reinforce: false,
    justEnough: false,
    keepsASlice: false,
    moves: 'every-planet',
    reach: null,
    fullness: 0,
  },
  sharp: {
    thinkInterval: 5,
    jitter: 0.2,
    fewestShips: 8,
    share: 0.5,
    targeting: 'takeable',
    reinforce: false,
    justEnough: false,
    keepsASlice: true,
    moves: 'every-planet',
    reach: null,
    fullness: 0,
  },
  toughest: {
    thinkInterval: 4,
    jitter: 0.1,
    fewestShips: 10,
    share: 0.5,
    targeting: 'takeable',
    reinforce: true,
    justEnough: true,
    keepsASlice: true,
    moves: 'every-planet',
    reach: null,
    fullness: 0,
  },
}
