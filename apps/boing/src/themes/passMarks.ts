import { type SidePair } from './sideColours.ts'

export const TELL_APART_MARK = 18

export const CALIBRATION = {
  mustFail: ['red', 'pink'],
  mustPass: ['orange', 'teal'],
} as const satisfies Record<string, SidePair>
