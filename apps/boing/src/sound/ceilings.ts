import { type SoundName } from './soundList.ts'

export interface Ceiling {
  readonly perSecond: number | null
  readonly gapMs: number
}

const ALWAYS: Ceiling = { perSecond: null, gapMs: 0 }

export const CEILINGS: Readonly<Record<SoundName, Ceiling>> = {
  marbleCollected: { perSecond: 8, gapMs: 40 },
  marbleDoubled: { perSecond: 6, gapMs: 50 },
  cannonFired: { perSecond: 8, gapMs: 40 },
  shotsMet: { perSecond: 6, gapMs: 50 },
  blockCracked: { perSecond: 6, gapMs: 50 },
  blockBroke: { perSecond: 5, gapMs: 60 },
  coreCracked: ALWAYS,
  coreBroke: ALWAYS,
  matchWon: ALWAYS,
  bumperBoing: { perSecond: 5, gapMs: 120 },
  stamp: { perSecond: 8, gapMs: 80 },
  bin: { perSecond: 8, gapMs: 80 },
  noneLeft: { perSecond: 4, gapMs: 150 },
  click: { perSecond: 10, gapMs: 50 },
}

export const WINDOW_MS = 1000
export const WHOLE_MIX_PER_SECOND = 20
export const QUIETEST_SHARE = 0.35
export const STRAIN_MS = 1000
export const STRAIN_SHARE = 0.5
