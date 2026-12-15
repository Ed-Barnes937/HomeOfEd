import { ARENA, type Moment } from '../../engine/index.ts'
import { type MatchSoundName } from '../../sound/index.ts'

export type BoardSide = 0 | 1

export function momentOf(kind: MatchSoundName, side: BoardSide): Moment {
  const base = {
    step: 0,
    side,
    at: { x: side === 0 ? ARENA.width / 4 : (ARENA.width * 3) / 4, y: ARENA.height / 2 },
  }
  switch (kind) {
    case 'marbleCollected':
    case 'marbleDoubled':
      return { ...base, kind, marble: 0, value: 1, dropper: 0 }
    case 'cannonFired':
      return { ...base, kind, value: 1, cannon: 0, shot: 0 }
    case 'shotsMet':
      return { ...base, kind, shot: 0, value: 1, other: 1, otherValue: 1 }
    case 'blockCracked':
    case 'blockBroke':
    case 'coreCracked':
    case 'coreBroke':
      return { ...base, kind, part: 0, shot: 0, damage: 1, health: 1 }
    case 'matchWon':
      return { ...base, kind }
    case 'bumperBoing':
      return { ...base, kind, part: 0, marble: 0 }
  }
}
