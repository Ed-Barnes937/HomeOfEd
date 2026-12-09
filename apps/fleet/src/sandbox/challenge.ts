import type { FoeStrength } from '../game/foePresets.ts'

export const CHALLENGE_WINS = 3

export interface Challenge {
  streak: number
  met: boolean
}

export type GameEnd = 'won' | 'lost' | 'quit'

export function recordGame(challenge: Challenge, foe: FoeStrength, end: GameEnd): Challenge {
  if (foe !== 'toughest') return challenge
  if (end !== 'won') return { ...challenge, streak: 0 }
  const streak = Math.min(CHALLENGE_WINS, challenge.streak + 1)
  return { streak, met: challenge.met || streak === CHALLENGE_WINS }
}
