import { describe, expect, it } from 'vitest'

import {
  BIN_RECORDING,
  CLICK_RECORDING,
  EDITOR_SOUNDS,
  MATCH_SOUNDS,
  NONE_LEFT_RECORDING,
  SOUND_LIST,
  STAMP_RECORDING,
} from '../../sound/index.ts'
import { toyBoxSounds } from '../toyBox/sounds.ts'
import { cardboardSounds } from './sounds.ts'

const SHARED_RECORDINGS = {
  stamp: STAMP_RECORDING,
  bin: BIN_RECORDING,
  noneLeft: NONE_LEFT_RECORDING,
  click: CLICK_RECORDING,
}

describe('cardboard and paper sounds', () => {
  it.each(SOUND_LIST)("has its own %s, not toy box's", (name) => {
    expect(cardboardSounds[name]).toBeDefined()
    expect(cardboardSounds[name]).not.toBe(toyBoxSounds[name])
  })

  it.each(MATCH_SOUNDS)('makes %s in code', (name) => {
    expect(cardboardSounds[name].kind).toBe('made')
  })

  it.each(EDITOR_SOUNDS)(
    'plays the shared %s recording, pitched down and muffled like card',
    (name) => {
      const voice = cardboardSounds[name]
      const shared = SHARED_RECORDINGS[name]
      if (voice.kind !== 'recorded') throw new Error(`${name} is not a recording`)
      expect(voice.file).toBe(shared.file)
      expect(voice.takes).toEqual(shared.takes)
      expect(voice.treatment?.pitch).toBeLessThan(1)
      expect(voice.treatment?.muffleHz).toBeGreaterThan(0)
    },
  )
})
