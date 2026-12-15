import { type MomentKind } from '../engine/index.ts'

export const MATCH_SOUNDS = [
  'marbleCollected',
  'marbleDoubled',
  'cannonFired',
  'shotsMet',
  'blockCracked',
  'blockBroke',
  'coreCracked',
  'coreBroke',
  'matchWon',
  'bumperBoing',
] as const

export const EDITOR_SOUNDS = ['stamp', 'bin', 'noneLeft', 'click'] as const

export const SOUND_LIST = [...MATCH_SOUNDS, ...EDITOR_SOUNDS] as const

export type MatchSoundName = (typeof MATCH_SOUNDS)[number]
export type EditorSoundName = (typeof EDITOR_SOUNDS)[number]
export type SoundName = MatchSoundName | EditorSoundName

const SOUND_OF_MOMENT: Readonly<Record<MomentKind, MatchSoundName | null>> = {
  marbleReleased: null,
  marbleLost: null,
  marbleFaded: null,
  marbleCollected: 'marbleCollected',
  marbleDoubled: 'marbleDoubled',
  cannonFired: 'cannonFired',
  shotsMet: 'shotsMet',
  blockCracked: 'blockCracked',
  blockBroke: 'blockBroke',
  coreCracked: 'coreCracked',
  coreBroke: 'coreBroke',
  matchWon: 'matchWon',
  bumperBoing: 'bumperBoing',
}

export function soundOfMoment(kind: MomentKind): MatchSoundName | null {
  return SOUND_OF_MOMENT[kind]
}
