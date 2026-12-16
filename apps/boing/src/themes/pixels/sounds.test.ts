import { expect, test } from 'vitest'

import {
  BIN_RECORDING,
  CLICK_RECORDING,
  EDITOR_SOUNDS,
  MATCH_SOUNDS,
  NONE_LEFT_RECORDING,
  STAMP_RECORDING,
} from '../../sound/index.ts'
import { toyBox } from '../toyBox/index.ts'
import { pixels } from './index.ts'

const SHARED_RECORDINGS = {
  stamp: STAMP_RECORDING,
  bin: BIN_RECORDING,
  noneLeft: NONE_LEFT_RECORDING,
  click: CLICK_RECORDING,
}

test('pixels makes every match sound in its own code, none of them toy box voices', () => {
  for (const name of MATCH_SOUNDS) {
    expect(pixels.sounds[name].kind, name).toBe('made')
    expect(pixels.sounds[name], name).not.toBe(toyBox.sounds[name])
  }
})

test('pixels plays the same shared recordings and takes as toy box, crushed, muffled and trimmed at their own pitch', () => {
  for (const name of EDITOR_SOUNDS) {
    const voice = pixels.sounds[name]
    if (voice.kind !== 'recorded') throw new Error(`${name} is not a recording`)
    expect(voice.file, name).toBe(SHARED_RECORDINGS[name].file)
    expect(voice.takes, name).toEqual(SHARED_RECORDINGS[name].takes)
    expect(voice.treatment?.pitch, name).toBe(1)
    expect(voice.treatment?.crushLevels, name).toBeGreaterThan(1)
    expect(voice.treatment?.muffleHz, name).toBeGreaterThan(0)
    expect(voice.treatment?.trim, name).toBeLessThan(1)
  }
})
