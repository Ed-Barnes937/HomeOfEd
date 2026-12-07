import type { Level } from './game.ts'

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
