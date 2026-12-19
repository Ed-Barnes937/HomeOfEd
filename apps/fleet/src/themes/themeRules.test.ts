import { describe, expect, it } from 'vitest'

import type { Owner } from '../game/game.ts'
import { recordDrawing, type Paint, type Point } from '../testing/recordingCanvas.ts'
import { builtThemes } from './registry.ts'
import {
  SOUND_GAIN_BUDGET,
  type FullLook,
  type JourneyStopLook,
  type PlanetLook,
  type ReadoutLook,
  type SelectedPlanetLook,
  type ToughStopLook,
} from './theme.ts'

const SOUNDS = ['launch', 'arrival', 'capture'] as const
const CUTS = [2, 3, 4, 8] as const
const UNIT = 1
const PLANET_IDS = Array.from({ length: 16 }, (_, id) => id)

const planet = (cut: SelectedPlanetLook['cut'], pick: number[]): SelectedPlanetLook => ({
  x: 400,
  y: 300,
  radius: 40,
  owner: 'you',
  ships: 24,
  cut,
  pick,
})

const readout = (refusal: ReadoutLook['refusal']): ReadoutLook => ({
  x: 300,
  y: 200,
  side: 'right',
  ships: 12,
  fraction: { numerator: 3, denominator: 8 },
  percent: 38,
  refusal,
})

const keyOf = (paint: Paint) =>
  JSON.stringify([paint.kind, paint.style, paint.points.map(rounded), paint.clip?.map(rounded)])
const rounded = ({ x, y }: Point) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]
const shapes = (paints: Paint[]) =>
  [...new Set(paints.map((paint) => JSON.stringify(paint.points.map(rounded))))].sort()
const within = (points: Point[], centre: Point, reach: number) =>
  points.every((p) => Math.hypot(p.x - centre.x, p.y - centre.y) <= reach + 0.01)

function added(after: Paint[], before: Paint[]) {
  const left = new Map<string, number>()
  for (const paint of before) left.set(keyOf(paint), (left.get(keyOf(paint)) ?? 0) + 1)
  return after.filter((paint) => {
    const count = left.get(keyOf(paint)) ?? 0
    left.set(keyOf(paint), count - 1)
    return count <= 0
  })
}

describe.each(builtThemes)('$id keeps the theme rules', ({ theme }) => {
  it('declares you outlined solid, the foe dashed and neutrals not at all', () => {
    expect(theme.outlines).toEqual({ you: 'solid', foe: 'dashed', neutral: 'none' })
  })

  it('draws you outlined solid, the foe dashed and neutrals not at all, on every planet look', () => {
    const ownerColours = Object.values(theme.colours)
    const fillOf = (paint: Paint) => paint.style.split('fillStyle=')[1]?.split(';')[0] ?? ''
    const ownerFill = (paint: Paint) =>
      paint.kind === 'fill' && ownerColours.some((colour) => fillOf(paint).startsWith(colour))
    const outsideDisc = (owner: Owner) =>
      PLANET_IDS.flatMap((id) => {
        const p = { id, x: 400, y: 300, radius: 40, owner, ships: 12 }
        return recordDrawing((ctx) => theme.drawPlanet(ctx, p, UNIT)).filter(
          (paint) => !within(paint.points, p, p.radius),
        )
      })
    const outside = (owner: Owner) => {
      const paints = outsideDisc(owner)
      expect(paints.filter(ownerFill)).toEqual([])
      return paints.filter((paint) => paint.kind === 'stroke')
    }
    const dashOf = (paint: Paint) => paint.style.split('dash=')[1]

    const you = outside('you')
    expect(you.length).toBeGreaterThan(0)
    for (const paint of you) expect(dashOf(paint)).toBe('')

    const foe = outside('foe')
    expect(foe.length).toBeGreaterThan(0)
    for (const paint of foe) expect(dashOf(paint)).not.toBe('')

    expect(outside('neutral')).toEqual([])
  })

  it('draws the same lines on every frame, so nothing re-scribbles or flickers', () => {
    const frame = (ctx: CanvasRenderingContext2D) => {
      theme.drawBackground(ctx, 800, 600)
      for (const owner of ['you', 'foe', 'neutral'] as const)
        theme.drawPlanet(ctx, { x: 200, y: 150, radius: 30, owner, ships: 9 }, UNIT)
      theme.drawSelectedPlanet(ctx, planet(8, [0, 3]), UNIT)
      theme.drawFleet(ctx, { x: 120, y: 90, heading: 0.4, owner: 'foe', ships: 5 }, UNIT)
      theme.drawReadout(ctx, readout(null), UNIT)
      theme.drawShipIcon(ctx, 50, 60, 10, theme.colours.you)
      theme.drawJourney(ctx, [
        {
          x: 100,
          y: 100,
          radius: 17,
          state: 'done',
          sandbox: false,
          tough: { x: 100, y: 64, radius: 9, state: 'open' },
        },
        { x: 200, y: 140, radius: 17, state: 'next', sandbox: false },
        { x: 300, y: 100, radius: 17, state: 'locked', sandbox: false },
        { x: 400, y: 140, radius: 17, state: 'locked', sandbox: true },
      ])
    }
    expect(recordDrawing(frame)).toEqual(recordDrawing(frame))
  })

  it('keeps a fleet the same shape as it flies, rather than re-drawing it each step', () => {
    const fleetAt = (x: number, y: number) =>
      recordDrawing((ctx) =>
        theme.drawFleet(ctx, { x, y, heading: 0.4, owner: 'you', ships: 5 }, UNIT),
      ).map((paint) => paint.points.map((p) => rounded({ x: p.x - x, y: p.y - y })))
    expect(fleetAt(140, 92)).toEqual(fleetAt(100, 100))
  })

  it('gives you, the foe and the neutrals three different colours', () => {
    expect(new Set(Object.values(theme.colours)).size).toBe(3)
  })

  it('brings a launch, an arrival and a capture sound, each short and gentle', () => {
    for (const name of SOUNDS) {
      const tones = theme.sounds[name]
      expect(tones.length).toBeGreaterThan(0)
      expect(tones.reduce((sum, tone) => sum + tone.gain, 0)).toBeLessThanOrEqual(SOUND_GAIN_BUDGET)
      for (const tone of tones) expect(tone.start + tone.duration).toBeLessThanOrEqual(0.6)
    }
  })

  it('draws a ship icon of the size asked for, where it is asked for', () => {
    const at = { x: 50, y: 60 }
    const paints = recordDrawing((ctx) => theme.drawShipIcon(ctx, at.x, at.y, 10, '#ffffff'))
    expect(paints.length).toBeGreaterThan(0)
    for (const paint of paints) expect(within(paint.points, at, 15)).toBe(true)
  })

  it('draws the readout ship icon in your colour, as the sandbox sample does', () => {
    const paints = recordDrawing((ctx) => theme.drawReadout(ctx, readout(null), UNIT))
    expect(paints.some((paint) => paint.style.includes(`fillStyle=${theme.colours.you};`))).toBe(
      true,
    )
  })

  it.each(CUTS)('fills picks in place, inside the planet, with a cut of %i', (cut) => {
    const p = planet(cut, [])
    const all = Array.from({ length: cut }, (_, i) => i)
    const none = recordDrawing((ctx) => theme.drawSelectedPlanet(ctx, p, UNIT))
    const picked = recordDrawing((ctx) => theme.drawSelectedPlanet(ctx, { ...p, pick: all }, UNIT))
    const picks = added(picked, none)
    expect(picks.length).toBeGreaterThan(0)
    for (const paint of picks) {
      const clip = paint.clip
      const inside = within(paint.points, p, p.radius) || (!!clip && within(clip, p, p.radius))
      expect(inside).toBe(true)
    }
  })

  it('shakes a refused readout, and with reduced motion holds it still and changes colour', () => {
    const draw = (refusal: ReadoutLook['refusal']) =>
      recordDrawing((ctx) => theme.drawReadout(ctx, readout(refusal), UNIT))
    const atRest = draw(null)
    const moments = [0.1, 0.35, 0.6]
    const still = moments.map((progress) => draw({ progress, reducedMotion: true }))
    const shaking = moments.map((progress) => draw({ progress, reducedMotion: false }))

    for (const frame of still) expect(shapes(frame)).toEqual(shapes(atRest))
    expect(added(still[0]!, atRest).length).toBeGreaterThan(0)
    expect(
      shaking.some((frame) => !shapes(frame).every((shape) => shapes(atRest).includes(shape))),
    ).toBe(true)
  })

  it('marks a full planet of yours on top of its usual look, pulsing in motion and steady with reduced motion', () => {
    const look: PlanetLook = { id: 3, x: 400, y: 300, radius: 40, owner: 'you', ships: 60 }
    const draw = (full?: FullLook) =>
      recordDrawing((ctx) => theme.drawPlanet(ctx, full ? { ...look, full } : look, UNIT))
    const notFull = draw()
    const pulses = [0, 0.5, 1]
    const moving = pulses.map((pulse) => draw({ pulse, reducedMotion: false }))
    const still = pulses.map((pulse) => draw({ pulse, reducedMotion: true }))

    for (const frame of [...moving, ...still]) {
      expect(added(notFull, frame)).toEqual([])
      const mark = added(frame, notFull)
      expect(mark.length).toBeGreaterThan(0)
      for (const paint of mark) expect(paint.style.split('dash=')[1]).toBe('')
    }
    expect(new Set(moving.map((frame) => JSON.stringify(frame))).size).toBe(pulses.length)
    for (const frame of still) expect(frame).toEqual(still[0])
  })

  it.each(CUTS)('marks a full selected planet outside its slices, with a cut of %i', (cut) => {
    const p = planet(cut, [1])
    const plain = recordDrawing((ctx) => theme.drawSelectedPlanet(ctx, p, UNIT))
    for (const full of [
      { pulse: 0.5, reducedMotion: false },
      { pulse: 0.5, reducedMotion: true },
    ]) {
      const marked = recordDrawing((ctx) => theme.drawSelectedPlanet(ctx, { ...p, full }, UNIT))
      expect(added(plain, marked)).toEqual([])
      const mark = added(marked, plain)
      expect(mark.length).toBeGreaterThan(0)
      for (const paint of mark)
        for (const point of paint.points)
          expect(Math.hypot(point.x - p.x, point.y - p.y)).toBeGreaterThan(p.radius)
    }
  })

  it('draws a tough stop beside a finished level, small, wordless, unlike a level stop, and lit once won', () => {
    const level: JourneyStopLook = { x: 300, y: 200, radius: 17, state: 'done', sandbox: false }
    const at = { x: 300, y: 236, radius: 9 }
    const journey = (stops: JourneyStopLook[]) =>
      recordDrawing((ctx) => theme.drawJourney(ctx, stops))
    const plain = journey([level])
    const tough = (state: ToughStopLook['state']) => {
      const drawn = journey([{ ...level, tough: { ...at, state } }])
      expect(added(plain, drawn)).toEqual([])
      return added(drawn, plain)
    }
    const levelStopThere = (state: JourneyStopLook['state']) =>
      journey([{ ...at, state, sandbox: false }])
    const open = tough('open')
    const done = tough('done')

    for (const paints of [open, done]) {
      expect(paints.length).toBeGreaterThan(0)
      for (const paint of paints) {
        expect(paint.kind).not.toBe('text')
        expect(within(paint.points, at, at.radius * 2)).toBe(true)
      }
    }
    expect(done.map(keyOf)).not.toEqual(open.map(keyOf))
    expect(open.map(keyOf)).not.toEqual(levelStopThere('next').map(keyOf))
    expect(done.map(keyOf)).not.toEqual(levelStopThere('done').map(keyOf))
  })
})
