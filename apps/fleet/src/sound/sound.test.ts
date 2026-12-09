import { describe, expect, it } from 'vitest'

import type { GameEvent } from '../game/game.ts'
import { deepSpace } from '../themes/deepSpace.ts'
import { createSound, soundFor } from './sound.ts'
import { FakeSoundDriver } from './fakeSoundDriver.ts'

function setup(muted = false) {
  const driver = new FakeSoundDriver()
  return { driver, sound: createSound(driver, deepSpace, muted) }
}

describe('the sound layer', () => {
  it('plays nothing before the first tap', () => {
    const { driver, sound } = setup()
    sound.play('launch')
    expect(driver.played).toEqual([])
    expect(driver.unlocks).toBe(0)
  })

  it('unlocks the driver on the first tap, then plays the theme sound asked for', () => {
    const { driver, sound } = setup()
    sound.unlock()
    sound.unlock()
    sound.play('capture')
    expect(driver.unlocks).toBe(1)
    expect(driver.played).toEqual([{ name: 'capture', recipe: deepSpace.sounds.capture }])
  })

  it('stays silent while muted and speaks again when unmuted', () => {
    const { driver, sound } = setup(true)
    sound.unlock()
    sound.play('launch')
    sound.setMuted(false)
    sound.play('arrival')
    expect(driver.played.map((p) => p.name)).toEqual(['arrival'])
  })
})

describe('switching theme', () => {
  const other = { ...deepSpace, sounds: { ...deepSpace.sounds, launch: deepSpace.sounds.capture } }

  it('plays the new theme sounds from then on, without asking for another tap', () => {
    const { driver, sound } = setup()
    sound.unlock()
    sound.setTheme(other)
    sound.play('launch')
    expect(driver.played).toEqual([{ name: 'launch', recipe: other.sounds.launch }])
    expect(driver.unlocks).toBe(1)
  })
})

describe('which game event makes which sound', () => {
  const event = (kind: GameEvent['kind'], owner: GameEvent['owner']): GameEvent => ({ kind, owner })

  it('sounds launch and arrival only for your own fleets', () => {
    expect(soundFor(event('launch', 'you'))).toBe('launch')
    expect(soundFor(event('arrival', 'you'))).toBe('arrival')
    expect(soundFor(event('launch', 'foe'))).toBeNull()
    expect(soundFor(event('arrival', 'foe'))).toBeNull()
  })

  it('sounds a capture whoever makes it', () => {
    expect(soundFor(event('capture', 'you'))).toBe('capture')
    expect(soundFor(event('capture', 'foe'))).toBe('capture')
  })
})
