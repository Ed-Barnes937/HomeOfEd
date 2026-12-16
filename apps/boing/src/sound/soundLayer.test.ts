import { describe, expect, it } from 'vitest'

import { ARENA, type Moment, type MomentKind, STEPS_PER_SECOND } from '../engine/index.ts'
import { CEILINGS } from './ceilings.ts'
import { FakeSoundOutput, fakeSoundSet } from './fakeSoundOutput.ts'
import { createSoundLayer, MASTER_LEVEL, VARIATION } from './soundLayer.ts'
import { MATCH_SOUNDS, SOUND_LIST, soundOfMoment } from './soundList.ts'
import { type SoundSet } from './voice.ts'

const MIDDLE = ARENA.width / 2
const ALWAYS_PLAY = ['coreCracked', 'coreBroke', 'matchWon'] as const

function moment(kind: MomentKind, side = 0, x = MIDDLE, value = 1): Moment {
  return { step: 0, kind, side, at: { x, y: 10 }, value } as unknown as Moment
}

function setup(options: { random?: () => number } = {}) {
  const output = new FakeSoundOutput()
  const time = { now: 0 }
  const layer = createSoundLayer({
    output,
    sounds: fakeSoundSet(),
    clock: () => time.now,
    random: options.random ?? (() => 0.5),
  })
  layer.startMatch()
  return { output, time, layer }
}

function playOverRealSeconds(
  { layer, time }: ReturnType<typeof setup>,
  kind: MomentKind,
  momentsPerSecond: number,
  seconds: number,
): void {
  const total = momentsPerSecond * seconds
  for (let at = 0; at < total; at += 1) {
    time.now = (at * 1000) / momentsPerSecond
    layer.hear([moment(kind)])
  }
}

const FLOOD_KINDS: readonly MomentKind[] = [
  'marbleCollected',
  'marbleDoubled',
  'cannonFired',
  'shotsMet',
  'blockCracked',
]

function floodTheWholeMix({ layer, time }: ReturnType<typeof setup>): void {
  for (let at = 0; at < 2000; at += 1) {
    time.now = at / 4
    layer.hear([moment(FLOOD_KINDS[at % FLOOD_KINDS.length]!)])
  }
}

function busiestSecond(playedAt: readonly number[]): number {
  return Math.max(
    0,
    ...playedAt.map((from) => playedAt.filter((at) => at >= from && at < from + 1000).length),
  )
}

describe('which sound a moment asks for', () => {
  it.each(MATCH_SOUNDS)('a %s moment plays the %s sound', (sound) => {
    const { layer, output } = setup()
    layer.hear([moment(sound)])
    expect(output.playedNames()).toEqual([sound])
  })

  it.each(['marbleReleased', 'marbleLost', 'marbleFaded'] as const)(
    'a %s moment is silent',
    (kind) => {
      const { layer, output } = setup()
      layer.hear([moment(kind)])
      expect(output.played).toEqual([])
      expect(soundOfMoment(kind)).toBeNull()
    },
  )

  it('is the same sound whatever the value of the marble or shot', () => {
    const heardWith = (value: number) => {
      const { layer, output } = setup()
      layer.hear([moment('marbleCollected', 0, MIDDLE, value)])
      return output.played
    }
    expect(heardWith(64)).toEqual(heardWith(1))
  })

  it('varies pitch and take only by chance, within a small band', () => {
    const { layer, output } = setup({ random: () => 0 })
    layer.hear([moment('cannonFired')])
    expect(output.played[0]!.rate).toBeCloseTo(1 - VARIATION)
    expect(output.played[0]!.chance).toBe(0)
  })

  it('plays everything at about a third of full, or quieter', () => {
    const { layer, output } = setup()
    layer.hear(MATCH_SOUNDS.map((kind) => moment(kind)))
    layer.press('click')
    expect(MASTER_LEVEL).toBeCloseTo(1 / 3)
    for (const { gain } of output.played) expect(gain).toBeLessThanOrEqual(MASTER_LEVEL)
  })
})

describe('refusing a theme', () => {
  it('refuses a theme that is missing a sound on the list', () => {
    const sounds = fakeSoundSet() as Partial<ReturnType<typeof fakeSoundSet>>
    delete sounds.bumperBoing
    expect(() =>
      createSoundLayer({
        output: new FakeSoundOutput(),
        sounds: sounds as ReturnType<typeof fakeSoundSet>,
        clock: () => 0,
        random: () => 0,
      }),
    ).toThrow(/bumperBoing/)
  })

  it('refuses a recording with no takes', () => {
    const sounds = { ...fakeSoundSet(), click: { kind: 'recorded', file: 'x.mp3', takes: [] } }
    expect(() =>
      createSoundLayer({
        output: new FakeSoundOutput(),
        sounds: sounds as ReturnType<typeof fakeSoundSet>,
        clock: () => 0,
        random: () => 0,
      }),
    ).toThrow(/click/)
  })

  it('hands the theme voices to the output to get ready', () => {
    const output = new FakeSoundOutput()
    createSoundLayer({ output, sounds: fakeSoundSet(), clock: () => 0, random: () => 0 })
    expect(output.prepared.length).toBe(14)
  })
})

function ownSoundSet(): SoundSet {
  return Object.fromEntries(
    SOUND_LIST.map((name) => [name, { kind: 'made', make: () => {} }]),
  ) as unknown as SoundSet
}

describe('changing theme', () => {
  it('plays the newly chosen theme voices from then on, after getting them ready', () => {
    const { output, layer } = setup()
    const chosen = ownSoundSet()

    layer.useSounds(chosen)
    layer.hear([moment('cannonFired')])
    layer.press('click')

    expect(output.prepared).toEqual(Object.values(chosen))
    expect(output.played.map(({ voice }) => voice)).toEqual([chosen.cannonFired, chosen.click])
  })

  it('refuses a theme missing a sound and keeps the voices it had', () => {
    const { output, layer } = setup()
    const kept = ownSoundSet()
    layer.useSounds(kept)
    const sounds = Object.fromEntries(
      Object.entries(ownSoundSet()).filter(([name]) => name !== 'stamp'),
    )

    expect(() => layer.useSounds(sounds as SoundSet)).toThrow(/stamp/)
    layer.press('click')

    expect(output.played.map(({ voice }) => voice)).toEqual([kept.click])
  })
})

describe('ceilings', () => {
  it('drops extras instead of queueing them', () => {
    const run = setup()
    playOverRealSeconds(run, 'marbleCollected', 500, 1)
    const heard = run.output.played.length
    expect(heard).toBeGreaterThan(0)
    expect(heard).toBeLessThanOrEqual(CEILINGS.marbleCollected.perSecond!)
    run.time.now = 5000
    run.layer.hear([])
    expect(run.output.played.length).toBe(heard)
  })

  it('makes a kind quieter as it gets busier', () => {
    const run = setup()
    playOverRealSeconds(run, 'marbleCollected', 500, 1)
    const gains = run.output.played.map(({ gain }) => gain)
    expect(gains.length).toBeGreaterThan(2)
    expect(gains[gains.length - 1]!).toBeLessThan(gains[0]!)
    for (let at = 1; at < gains.length; at += 1) expect(gains[at]!).toBeLessThan(gains[at - 1]!)
  })

  it('lets one kind being busy leave other kinds alone', () => {
    const run = setup()
    playOverRealSeconds(run, 'marbleCollected', 500, 1)
    run.output.played.length = 0
    run.layer.hear([moment('blockBroke')])
    expect(run.output.played[0]!.gain).toBe(MASTER_LEVEL)
  })

  it.each(ALWAYS_PLAY)('always plays %s, at full level, in the middle of a flood', (kind) => {
    const run = setup()
    floodTheWholeMix(run)
    const before = run.output.played.length
    const asked = kind === 'matchWon' ? 1 : 20
    for (let at = 0; at < asked; at += 1) run.layer.hear([moment(kind)])
    const heard = run.output.played.slice(before)
    expect(heard.map(({ sound }) => sound)).toEqual(Array(asked).fill(kind))
    for (const { gain } of heard) expect(gain).toBe(MASTER_LEVEL)
  })

  it('thins out sooner while the runner is straining', () => {
    const heardOver = (strained: boolean) => {
      const run = setup()
      if (strained) run.layer.strain()
      playOverRealSeconds(run, 'marbleCollected', 500, 1)
      return run.output.played.length
    }
    expect(heardOver(true)).toBeLessThan(heardOver(false))
  })

  it('goes back to the full ceilings once the strain has passed', () => {
    const heardAfter = (strained: boolean) => {
      const run = setup()
      if (strained) run.layer.strain()
      run.time.now = 5000
      for (let at = 0; at < 500; at += 1) {
        run.time.now = 5000 + at
        run.layer.hear([moment('marbleCollected')])
      }
      return run.output.played.length
    }
    expect(heardAfter(true)).toBe(heardAfter(false))
  })

  it('thins the whole mix out sooner while straining', () => {
    const heardOver = (strained: boolean) => {
      const run = setup()
      if (strained) run.layer.strain()
      for (let at = 0; at < 1000; at += 1) {
        run.time.now = at
        run.layer.hear([moment(FLOOD_KINDS[at % FLOOD_KINDS.length]!)])
      }
      return run.output.played.length
    }
    expect(heardOver(true)).toBeLessThan(heardOver(false))
  })

  it('still plays the always-play three while straining', () => {
    const run = setup()
    floodTheWholeMix(run)
    run.layer.strain()
    const before = run.output.played.length
    run.layer.hear([moment('coreCracked'), moment('coreBroke')])
    expect(run.output.playedNames().slice(before)).toEqual(['coreCracked', 'coreBroke'])
  })

  it('thins the whole mix out before any one kind could', () => {
    const run = setup()
    const kinds = ['marbleCollected', 'marbleDoubled', 'cannonFired', 'shotsMet', 'blockCracked']
    for (let at = 0; at < 2000; at += 1) {
      run.time.now = at / 2
      run.layer.hear([moment(kinds[at % kinds.length] as MomentKind)])
    }
    const times = run.output.played.length
    const separate = kinds.reduce(
      (sum, kind) => sum + CEILINGS[kind as keyof typeof CEILINGS].perSecond!,
      0,
    )
    expect(times).toBeLessThan(separate)
  })

  it('makes a marble wedged on a bumper, which boings every step, harmless', () => {
    const run = setup()
    const seconds = 10
    playOverRealSeconds(run, 'bumperBoing', STEPS_PER_SECOND, seconds)
    expect(run.output.played.length).toBeGreaterThan(0)
    expect(run.output.played.length).toBeLessThanOrEqual(CEILINGS.bumperBoing.perSecond! * seconds)
  })

  it('keeps every second under the ceiling for a wedged bumper', () => {
    const run = setup()
    const times: number[] = []
    for (let step = 0; step < STEPS_PER_SECOND * 10; step += 1) {
      run.time.now = (step * 1000) / STEPS_PER_SECOND
      const before = run.output.played.length
      run.layer.hear([moment('bumperBoing')])
      if (run.output.played.length > before) times.push(run.time.now)
    }
    expect(busiestSecond(times)).toBeLessThanOrEqual(CEILINGS.bumperBoing.perSecond!)
  })
})

describe('speed', () => {
  it('holds the same ceilings at 1x, 2x and 4x', () => {
    const heard = [1, 2, 4].map((speed) => {
      const run = setup()
      playOverRealSeconds(run, 'marbleCollected', 150 * speed, 3)
      return run.output.played.length
    })
    for (const count of heard) {
      expect(count).toBeLessThanOrEqual(CEILINGS.marbleCollected.perSecond! * 3)
    }
  })

  it('does not change pitch with speed', () => {
    const rates = [1, 2, 4].map((speed) => {
      const run = setup()
      playOverRealSeconds(run, 'cannonFired', 3 * speed, 1)
      return new Set(run.output.played.map(({ rate }) => rate))
    })
    expect(rates).toEqual([new Set([1]), new Set([1]), new Set([1])])
  })
})

describe('a side leans to its own speaker', () => {
  it('pans side 0 left and side 1 right, gently', () => {
    const { layer, output, time } = setup()
    layer.hear([moment('cannonFired', 0)])
    time.now = 500
    layer.hear([moment('cannonFired', 1)])
    const [left, right] = output.played
    expect(left!.pan).toBeLessThan(0)
    expect(right!.pan).toBeGreaterThan(0)
    expect(Math.abs(left!.pan)).toBeLessThan(0.5)
    expect(Math.abs(right!.pan)).toBeLessThan(0.5)
  })

  it('leans further when the moment is nearer its own edge', () => {
    const { layer, output, time } = setup()
    layer.hear([moment('cannonFired', 0, 5)])
    time.now = 500
    layer.hear([moment('cannonFired', 0, ARENA.width - 5)])
    const [near, far] = output.played
    expect(near!.pan).toBeLessThan(far!.pan)
  })

  it('keeps editor sounds in the middle', () => {
    const { layer, output } = setup()
    layer.press('click')
    expect(output.played[0]!.pan).toBe(0)
  })
})

describe('mute, pause and a hidden tab', () => {
  it('is silent while muted and plays again when unmuted', () => {
    const { layer, output } = setup()
    layer.setMuted(true)
    layer.hear([moment('cannonFired')])
    layer.press('click')
    expect(output.played).toEqual([])
    layer.setMuted(false)
    layer.press('click')
    expect(output.playedNames()).toEqual(['click'])
  })

  it('cuts off what is sounding when it is muted', () => {
    const { layer, output } = setup()
    layer.setMuted(true)
    expect(output.silences).toBe(1)
  })

  it('pause silences everything at once, and resume lets sound back', () => {
    const { layer, output } = setup()
    layer.pause()
    expect(output.silences).toBe(1)
    layer.hear([moment('cannonFired')])
    expect(output.played).toEqual([])
    layer.resume()
    layer.hear([moment('cannonFired')])
    expect(output.playedNames()).toEqual(['cannonFired'])
  })

  it('lets a press through while paused', () => {
    const { layer, output } = setup()
    layer.pause()
    layer.press('click')
    expect(output.playedNames()).toEqual(['click'])
  })

  it('starts a new match unpaused', () => {
    const { layer, output } = setup()
    layer.pause()
    layer.startMatch()
    layer.hear([moment('cannonFired')])
    expect(output.playedNames()).toEqual(['cannonFired'])
  })

  it('is silent while the tab is hidden', () => {
    const { layer, output } = setup()
    layer.setHidden(true)
    expect(output.silences).toBe(1)
    layer.hear([moment('cannonFired')])
    layer.press('click')
    expect(output.played).toEqual([])
    layer.setHidden(false)
    layer.press('click')
    expect(output.playedNames()).toEqual(['click'])
  })

  it('stays muted through a pause and resume', () => {
    const { layer, output } = setup()
    layer.setMuted(true)
    layer.pause()
    layer.resume()
    layer.press('click')
    expect(output.played).toEqual([])
  })
})

describe('the end of a match', () => {
  it('plays the win and then no more match sounds', () => {
    const { layer, output } = setup()
    layer.hear([moment('coreBroke'), moment('matchWon'), moment('cannonFired')])
    layer.hear([moment('marbleCollected')])
    expect(output.playedNames()).toEqual(['coreBroke', 'matchWon'])
  })

  it('still lets the editor sounds through after the win', () => {
    const { layer, output } = setup()
    layer.hear([moment('matchWon')])
    layer.press('click')
    expect(output.playedNames()).toEqual(['matchWon', 'click'])
  })

  it('hears a new match from the start', () => {
    const { layer, output } = setup()
    layer.hear([moment('matchWon')])
    layer.startMatch()
    layer.hear([moment('cannonFired')])
    expect(output.playedNames()).toEqual(['matchWon', 'cannonFired'])
  })

  it('silences the tails when a match is ended early', () => {
    const { layer, output } = setup()
    layer.endMatch()
    expect(output.silences).toBe(1)
    layer.hear([moment('cannonFired')])
    expect(output.played).toEqual([])
  })
})

describe('editor sounds', () => {
  it.each(['stamp', 'bin', 'noneLeft', 'click'] as const)('press(%s) plays %s', (name) => {
    const { layer, output } = setup()
    layer.press(name)
    expect(output.playedNames()).toEqual([name])
  })

  it('makes one sound for a twinned stamp', () => {
    const { layer, output } = setup()
    layer.press('stamp')
    layer.press('stamp')
    expect(output.playedNames()).toEqual(['stamp'])
  })

  it('makes a sound for each of two stamps a moment apart', () => {
    const { layer, output, time } = setup()
    layer.press('stamp')
    time.now = 600
    layer.press('stamp')
    expect(output.playedNames()).toEqual(['stamp', 'stamp'])
  })
})
