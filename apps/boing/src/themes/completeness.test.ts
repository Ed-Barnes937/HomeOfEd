import { describe, expect, test } from 'vitest'

import { type MomentKind, type PartView, type Snapshot } from '../engine/index.ts'
import { coreDestruction } from '../modes/index.ts'
import { partKindsFor } from '../parts/index.ts'
import { THEMES } from './choice.ts'
import { missingDrawings, missingEntries, type PictureOf } from './completeness.ts'
import { type Ghost, type Theme } from './theme.ts'
import { toyBox } from './toyBox/index.ts'

function without<Entry>(entries: Readonly<Record<string, Entry>>, name: string) {
  return Object.fromEntries(Object.entries(entries).filter(([key]) => key !== name))
}

describe('the theme entries', () => {
  test.each(THEMES.map((theme) => [theme.name, theme] as const))(
    '%s has an effect entry and a sound for every moment, and a layer for every mode',
    (_name, theme) => {
      expect(missingEntries(theme)).toEqual([])
    },
  )

  test('a theme missing an effect entry, a sound or a mode layer is reported', () => {
    const gappy = {
      ...toyBox,
      name: 'gappy',
      effects: without(toyBox.effects, 'marbleLost') as Record<MomentKind, 'nothing'>,
      sounds: without(toyBox.sounds, 'click') as Theme['sounds'],
      modeLayers: {} as Theme['modeLayers'],
    } satisfies Theme

    expect(missingEntries(gappy)).toEqual([
      'gappy has no effect entry for marbleLost',
      'gappy has no sound for click',
      'gappy has no mode layer for coreDestruction',
    ])
  })

  test('an effect entry that says nothing is not missing', () => {
    const quiet = {
      ...toyBox,
      effects: Object.fromEntries(
        Object.keys(toyBox.effects).map((kind) => [kind, 'nothing']),
      ) as Record<MomentKind, 'nothing'>,
    }

    expect(missingEntries(quiet)).toEqual([])
  })

  test('a sound left blank is missing', () => {
    const blank = { ...toyBox, sounds: { ...toyBox.sounds, stamp: undefined } }

    expect(missingEntries(blank as unknown as Theme)).toEqual(['toy box has no sound for stamp'])
  })
})

const KINDS = partKindsFor(coreDestruction())
const SIDES = ['#f28c28', '#1fa99c']

const iconsFor = (names: readonly string[]) => () => new Map(names.map((name) => [name, 'icon']))
const drawing = {
  ...toyBox,
  name: 'drawing',
  trayIcons: iconsFor(KINDS.map((kind) => kind.name)),
  pictures: () => (snapshot: Snapshot) => JSON.stringify(snapshot.parts),
}

function drawsEverything(snapshot: Snapshot, ghost: Ghost | null): string {
  return JSON.stringify({ snapshot, ghost })
}

function drawsParts(change: (part: PartView) => PartView): PictureOf {
  return (snapshot, ghost) =>
    drawsEverything({ ...snapshot, parts: snapshot.parts.map(change) }, ghost)
}

describe('the theme drawings', () => {
  test('a theme that draws every state of every thing differently misses nothing', () => {
    expect(missingDrawings(drawing, SIDES, KINDS, drawsEverything)).toEqual([])
  })

  test('a theme that draws every damage stage alike is missing the later stages', () => {
    const undamaged = drawsParts((part) => ({ ...part, damage: 0 }))

    const missing = missingDrawings(drawing, SIDES, KINDS, undamaged)

    expect(missing).toEqual([
      'drawing draws block cracked the same as block placed',
      'drawing draws block nearlyGone the same as block placed',
      'drawing draws core cracked the same as core placed',
      'drawing draws core nearlyGone the same as core placed',
    ])
  })

  test('a theme that hides a setting that changes behaviour is missing it', () => {
    const settingBlind = drawsParts((part) => ({ ...part, setting: {} }))

    const missing = missingDrawings(drawing, SIDES, KINDS, settingBlind)

    expect(missing).toEqual([
      'drawing draws peg stopsShots true the same as peg placed',
      'drawing draws wall stopsShots false the same as wall placed',
      'drawing draws spinner direction -1 the same as spinner placed',
      'drawing draws bumper stopsShots true the same as bumper placed',
      'drawing draws cannon stopsShots true the same as cannon placed',
    ])
  })

  test('a theme that cannot draw a part kind, or draws its shots as nothing, is missing them', () => {
    const noCoresNoShots: PictureOf = (snapshot, ghost) => {
      const kinds = [...snapshot.parts, ...(ghost ? [ghost.part] : [])].map((part) => part.kind)
      if (kinds.includes('core')) throw new Error('no core here')
      return drawsEverything({ ...snapshot, shots: [] }, ghost)
    }

    const missing = missingDrawings(drawing, SIDES, KINDS, noCoresNoShots)

    expect(missing).toContain('drawing cannot draw core placed: no core here')
    expect(missing).toContain('drawing cannot draw core ghost: no core here')
    expect(missing).toContain('drawing draws shot 1 as nothing')
    expect(missing).toContain('drawing draws shot 8 as nothing')
  })

  test('a theme whose shelf pictures are blank, or leave out a part kind, is missing them', () => {
    const blank = { ...drawing, pictures: () => () => '' }
    const coreless = {
      ...drawing,
      pictures: () => (snapshot: Snapshot) =>
        JSON.stringify(snapshot.parts.filter((part) => part.kind !== 'core')),
    }

    expect(missingDrawings(blank, SIDES, KINDS, drawsEverything)).toContain(
      'drawing has a blank shelf picture',
    )
    expect(missingDrawings(coreless, SIDES, KINDS, drawsEverything)).toEqual([
      'drawing leaves core out of its shelf picture',
    ])
  })

  test('a theme with no tray icon for a part kind is missing it', () => {
    const iconless = { ...drawing, trayIcons: iconsFor(['peg', 'wall']) }

    expect(missingDrawings(iconless, SIDES, KINDS, drawsEverything)).toContain(
      'drawing has no tray icon for core',
    )
  })
})
