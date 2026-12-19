import { describe, expect, it } from 'vitest'

import { createToy, type DrawCall, drawnFrame } from '../../../../testing/fakeToyWorld.ts'
import { toy } from './karesansui.ts'

const SLOT = { x: 1253, y: 626, size: 148 }
const BED_RINGS = 4

describe('karesansui', () => {
  it('under reduced motion the bed comes already raked, with no disc, and a poke rakes a new pattern', () => {
    const bed = createToy(toy, 'karesansui', SLOT, { reducedMotion: true })
    const settled = drawnFrame(bed)
    expect(rakedPoints(settled)).toBeGreaterThan(200)
    expect(disc(settled)).toBeUndefined()
    expect(drawnFrame(bed)).toEqual(settled)

    bed.poke(SLOT.x, SLOT.y)

    const reraked = drawnFrame(bed)
    expect(rakedPoints(reraked)).toBe(rakedPoints(settled))
    expect(path(reraked)).not.toEqual(path(settled))
  })

  it('the disc rolls round the bed drawing the rake behind it, then the pattern fades and starts again', () => {
    const bed = createToy(toy, 'karesansui', SLOT)
    for (let i = 0; i < 40; i++) bed.step(i * 16, 1)
    const early = drawnFrame(bed)
    for (let i = 0; i < 80; i++) bed.step(i * 16, 1)
    const later = drawnFrame(bed)

    expect(rakedPoints(later)).toBeGreaterThan(rakedPoints(early))
    expect(disc(later)).toEqual(path(later).at(-1))

    let faded = false
    let restarted = false
    for (let i = 0; i < 1000 && !restarted; i++) {
      bed.step(i * 16, 1)
      const frame = drawnFrame(bed)
      faded ||= alpha(frame) < 1
      restarted = faded && rakedPoints(frame) < rakedPoints(early)
    }
    expect(restarted).toBe(true)
  })

  it('a poke starts the rake over from the beginning', () => {
    const bed = createToy(toy, 'karesansui', SLOT)
    for (let i = 0; i < 120; i++) bed.step(i * 16, 1)
    const before = rakedPoints(drawnFrame(bed))

    bed.poke(SLOT.x, SLOT.y)
    bed.step(0, 1)

    expect(rakedPoints(drawnFrame(bed))).toBeLessThan(before)
  })

  it('is poked anywhere on the bed but not beyond it, with its label below', () => {
    const bed = createToy(toy, 'karesansui', SLOT, { reducedMotion: true })
    expect(bed.hits(SLOT.x + 70, SLOT.y)).toBe(true)
    expect(bed.hits(SLOT.x + 90, SLOT.y)).toBe(false)

    bed.resize!({ x: 300, y: 200, size: 80 })

    expect(bed.hits(300, 235)).toBe(true)
    expect(bed.hits(SLOT.x, SLOT.y)).toBe(false)
    expect(bed.label()).toEqual({ x: 300, y: 250, side: 'below' })
  })

  it('hands the canvas back as it found it, so toys drawn after it are not restyled', () => {
    const bed = createToy(toy, 'karesansui', SLOT)
    bed.step(0, 1)
    const frame = drawnFrame(bed)

    expect(frame[0]!.name).toBe('save')
    expect(frame.at(-1)!.name).toBe('restore')
  })
})

function path(frame: DrawCall[]): number[][] {
  return frame
    .filter((call) => call.name === 'moveTo' || call.name === 'lineTo')
    .map((call) => call.args as number[])
}

function rakedPoints(frame: DrawCall[]): number {
  return path(frame).length
}

function alpha(frame: DrawCall[]): number {
  return frame.find((call) => call.name === 'set globalAlpha')!.args[0] as number
}

function disc(frame: DrawCall[]): number[] | undefined {
  const arc = frame.filter((call) => call.name === 'arc')[BED_RINGS]
  return arc && (arc.args.slice(0, 2) as number[])
}
