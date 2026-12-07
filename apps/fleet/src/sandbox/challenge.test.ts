import { describe, expect, it } from 'vitest'

import { foeStrengths } from '../game/foePresets.ts'
import { recordGame, type Challenge, type GameEnd } from './challenge.ts'

const fresh: Challenge = { streak: 0, met: false }

const play = (ends: GameEnd[], foe: (typeof foeStrengths)[number] = 'toughest') =>
  ends.reduce((challenge, end) => recordGame(challenge, foe, end), fresh)

describe('the challenge', () => {
  it('counts up the streak on each win against the toughest foe', () => {
    expect(play(['won'])).toEqual({ streak: 1, met: false })
    expect(play(['won', 'won'])).toEqual({ streak: 2, met: false })
  })

  it('is met by three wins in a row against the toughest foe', () => {
    expect(play(['won', 'won', 'won'])).toEqual({ streak: 3, met: true })
  })

  it('resets the streak on a loss or a quit against the toughest foe', () => {
    expect(play(['won', 'won', 'lost'])).toEqual({ streak: 0, met: false })
    expect(play(['won', 'won', 'quit'])).toEqual({ streak: 0, met: false })
    expect(play(['won', 'lost', 'won', 'won'])).toEqual({ streak: 2, met: false })
  })

  it.each(foeStrengths.filter((foe) => foe !== 'toughest'))(
    'neither counts nor resets games against the %s foe',
    (foe) => {
      const two = play(['won', 'won'])
      for (const end of ['won', 'lost', 'quit'] as const) {
        expect(recordGame(two, foe, end)).toEqual(two)
      }
    },
  )

  it('stays met after a later loss, and the streak stops at three', () => {
    expect(play(['won', 'won', 'won', 'won'])).toEqual({ streak: 3, met: true })
    expect(play(['won', 'won', 'won', 'lost'])).toEqual({ streak: 0, met: true })
  })
})
