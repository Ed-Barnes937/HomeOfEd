import type { FoeSettings } from './foe.ts'
import type { Level } from './game.ts'
import { foePresets } from './foePresets.ts'

export const toughFoes: readonly (FoeSettings | undefined)[] = [
  undefined,
  { ...foePresets.gentle },
  { ...foePresets.steady },
  { ...foePresets.steady },
  { ...foePresets.steady },
  { ...foePresets.steady },
  { ...foePresets.sharp },
  {
    ...foePresets.sharp,
    thinkInterval: 4,
    jitter: 0.1,
    targeting: 'weakest',
    reinforce: true,
    justEnough: true,
  },
  { ...foePresets.toughest },
]

const homebody = { moves: 'one', reach: 350 } as const
const greedy = { moves: 'one', targeting: 'biggest', share: 0.75 } as const
const hoarder = { moves: 'one', share: 0.75, fullness: 0.9 } as const

export const level1: Level = {
  cut: 2,
  readout: 'ships',
  planets: [
    { x: 0.14, y: 0.5, radius: 40, owner: 'you', ships: 20 },
    { x: 0.42, y: 0.22, radius: 24, owner: 'neutral', ships: 5 },
    { x: 0.48, y: 0.78, radius: 30, owner: 'neutral', ships: 10 },
    { x: 0.82, y: 0.48, radius: 36, owner: 'neutral', ships: 18 },
  ],
}

export const level2: Level = {
  cut: 2,
  readout: 'ships',
  planets: [
    { x: 0.17, y: 0.59, radius: 40, owner: 'you', ships: 20 },
    { x: 0.83, y: 0.41, radius: 40, owner: 'foe', ships: 37 },
    { x: 0.47, y: 0.86, radius: 26, owner: 'neutral', ships: 30 },
    { x: 0.53, y: 0.14, radius: 26, owner: 'neutral', ships: 30 },
    { x: 0.24, y: 0.26, radius: 32, owner: 'neutral', ships: 14 },
    { x: 0.76, y: 0.74, radius: 32, owner: 'neutral', ships: 14 },
  ],
  foe: { ...foePresets.gentle, ...homebody, thinkInterval: 9 },
}

export const level3: Level = {
  cut: 4,
  readout: 'ships',
  planets: [
    { x: 0.16, y: 0.57, radius: 36, owner: 'you', ships: 20 },
    { x: 0.84, y: 0.43, radius: 36, owner: 'foe', ships: 26 },
    { x: 0.39, y: 0.26, radius: 25, owner: 'neutral', ships: 5 },
    { x: 0.61, y: 0.74, radius: 25, owner: 'neutral', ships: 5 },
    { x: 0.45, y: 0.67, radius: 23, owner: 'neutral', ships: 6 },
    { x: 0.55, y: 0.33, radius: 23, owner: 'neutral', ships: 6 },
    { x: 0.21, y: 0.35, radius: 30, owner: 'neutral', ships: 33 },
    { x: 0.79, y: 0.65, radius: 30, owner: 'neutral', ships: 33 },
  ],
  foe: { ...foePresets.steady, ...homebody, thinkInterval: 7 },
}

export const level4: Level = {
  cut: 4,
  readout: 'fraction',
  planets: [
    { x: 0.12, y: 0.64, radius: 36, owner: 'you', ships: 20 },
    { x: 0.88, y: 0.36, radius: 36, owner: 'foe', ships: 32 },
    { x: 0.46, y: 0.64, radius: 29, owner: 'neutral', ships: 30 },
    { x: 0.54, y: 0.36, radius: 29, owner: 'neutral', ships: 30 },
    { x: 0.22, y: 0.28, radius: 29, owner: 'neutral', ships: 34 },
    { x: 0.78, y: 0.72, radius: 29, owner: 'neutral', ships: 34 },
    { x: 0.35, y: 0.15, radius: 28, owner: 'neutral', ships: 33 },
    { x: 0.65, y: 0.85, radius: 28, owner: 'neutral', ships: 33 },
  ],
  foe: { ...foePresets.steady, ...greedy, thinkInterval: 7 },
}

export const level5: Level = {
  cut: 3,
  readout: 'fraction',
  planets: [
    { x: 0.16, y: 0.57, radius: 34, owner: 'you', ships: 20 },
    { x: 0.84, y: 0.43, radius: 34, owner: 'foe', ships: 28 },
    { x: 0.37, y: 0.15, radius: 19, owner: 'neutral', ships: 21 },
    { x: 0.63, y: 0.85, radius: 19, owner: 'neutral', ships: 21 },
    { x: 0.26, y: 0.29, radius: 26, owner: 'neutral', ships: 19 },
    { x: 0.74, y: 0.71, radius: 26, owner: 'neutral', ships: 19 },
    { x: 0.24, y: 0.82, radius: 25, owner: 'neutral', ships: 30 },
    { x: 0.76, y: 0.18, radius: 25, owner: 'neutral', ships: 30 },
  ],
  foe: { ...foePresets.steady, ...greedy, thinkInterval: 6 },
}

export const level6: Level = {
  cut: 8,
  readout: 'fraction',
  planets: [
    { x: 0.2, y: 0.69, radius: 40, owner: 'you', ships: 20 },
    { x: 0.8, y: 0.31, radius: 40, owner: 'foe', ships: 20 },
    { x: 0.43, y: 0.12, radius: 22, owner: 'neutral', ships: 18 },
    { x: 0.57, y: 0.88, radius: 22, owner: 'neutral', ships: 18 },
    { x: 0.35, y: 0.38, radius: 32, owner: 'neutral', ships: 35 },
    { x: 0.65, y: 0.62, radius: 32, owner: 'neutral', ships: 35 },
    { x: 0.26, y: 0.12, radius: 30, owner: 'neutral', ships: 34 },
    { x: 0.74, y: 0.88, radius: 30, owner: 'neutral', ships: 34 },
  ],
  foe: { ...foePresets.steady, ...hoarder, thinkInterval: 6 },
}

export const level7: Level = {
  cut: 8,
  readout: 'percent',
  planets: [
    { x: 0.1, y: 0.36, radius: 36, owner: 'you', ships: 20 },
    { x: 0.9, y: 0.64, radius: 36, owner: 'foe', ships: 25 },
    { x: 0.31, y: 0.51, radius: 34, owner: 'neutral', ships: 11 },
    { x: 0.69, y: 0.49, radius: 34, owner: 'neutral', ships: 11 },
    { x: 0.11, y: 0.76, radius: 33, owner: 'neutral', ships: 38 },
    { x: 0.89, y: 0.24, radius: 33, owner: 'neutral', ships: 38 },
    { x: 0.5, y: 0.5, radius: 23, owner: 'neutral', ships: 20 },
  ],
  foe: { ...foePresets.sharp, ...hoarder, thinkInterval: 5 },
}

export const level8: Level = {
  cut: 8,
  readout: 'percent',
  planets: [
    { x: 0.17, y: 0.39, radius: 38, owner: 'you', ships: 20 },
    { x: 0.83, y: 0.61, radius: 38, owner: 'foe', ships: 24 },
    { x: 0.12, y: 0.69, radius: 29, owner: 'neutral', ships: 29 },
    { x: 0.88, y: 0.31, radius: 29, owner: 'neutral', ships: 29 },
    { x: 0.36, y: 0.8, radius: 39, owner: 'neutral', ships: 29 },
    { x: 0.64, y: 0.2, radius: 39, owner: 'neutral', ships: 29 },
    { x: 0.42, y: 0.5, radius: 22, owner: 'neutral', ships: 12 },
    { x: 0.58, y: 0.5, radius: 22, owner: 'neutral', ships: 12 },
  ],
  foe: {
    ...foePresets.sharp,
    ...greedy,
    thinkInterval: 5,
    jitter: 0.1,
    reinforce: true,
    justEnough: true,
  },
}

export const level9: Level = {
  cut: 8,
  readout: 'percent',
  planets: [
    { x: 0.09, y: 0.38, radius: 38, owner: 'you', ships: 20 },
    { x: 0.91, y: 0.62, radius: 38, owner: 'foe', ships: 37 },
    { x: 0.42, y: 0.14, radius: 37, owner: 'neutral', ships: 50 },
    { x: 0.58, y: 0.86, radius: 37, owner: 'neutral', ships: 50 },
    { x: 0.14, y: 0.88, radius: 20, owner: 'neutral', ships: 12 },
    { x: 0.86, y: 0.12, radius: 20, owner: 'neutral', ships: 12 },
    { x: 0.35, y: 0.79, radius: 37, owner: 'neutral', ships: 52 },
    { x: 0.65, y: 0.21, radius: 37, owner: 'neutral', ships: 52 },
    { x: 0.46, y: 0.61, radius: 34, owner: 'neutral', ships: 11 },
    { x: 0.54, y: 0.39, radius: 34, owner: 'neutral', ships: 11 },
    { x: 0.36, y: 0.27, radius: 28, owner: 'neutral', ships: 10 },
    { x: 0.64, y: 0.73, radius: 28, owner: 'neutral', ships: 10 },
  ],
  foe: { ...foePresets.toughest, moves: 'one', thinkInterval: 4 },
}

export const levels: readonly Level[] = [
  level1,
  level2,
  level3,
  level4,
  level5,
  level6,
  level7,
  level8,
  level9,
]
