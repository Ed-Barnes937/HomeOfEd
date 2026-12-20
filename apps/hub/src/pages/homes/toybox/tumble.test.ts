import { describe, expect, it } from 'vitest'

import type { RestingPlace, ToyLayout } from './layout.ts'
import { TUMBLE_EASING, tumbleKeyframes, tumbleOut, tumbleTiming } from './tumble.ts'

function restingAt(id: string, x: number, y: number, nested = false): RestingPlace {
  const box = { x, y, width: 10, height: 10 }
  return { id, x, y, rotation: 0, nested, toy: box, label: box, tilt: 0 }
}

const LAYOUT: ToyLayout = {
  scale: 1,
  places: [
    restingAt('heig', 200, 120, true),
    restingAt('silt', 700, 300),
    restingAt('boop', 900, 500),
  ],
}
const MOUTH = { x: 210, y: 160 }

describe('the tumble out of the box', () => {
  it('tips every toy but the one nested in the box out of the mouth, one after another', () => {
    const steps = tumbleOut(LAYOUT, MOUTH)

    expect(steps.map((step) => step.id)).toEqual(['silt', 'boop'])
    expect(steps.map((step) => step.delay)).toEqual([325, 400])
    for (const step of steps) expect(step.duration).toBe(950)
  })

  it('lets the first toy go at 325ms wherever the nested toy sits in the layout', () => {
    const nestedLast: ToyLayout = {
      scale: 1,
      places: [
        restingAt('silt', 300, 200),
        restingAt('boop', 400, 300),
        restingAt('heig', 200, 120, true),
      ],
    }

    expect(tumbleOut(nestedLast, MOUTH).map((step) => step.delay)).toEqual([325, 400])
  })

  it('spills the toys nearest the mouth first, so they spread out from the box', () => {
    const farFirst: ToyLayout = {
      scale: 1,
      places: [
        restingAt('boing', 1300, 600),
        restingAt('silt', 260, 200),
        restingAt('boop', 700, 300),
      ],
    }

    const steps = tumbleOut(farFirst, MOUTH)

    expect(steps.map((step) => step.id)).toEqual(['silt', 'boop', 'boing'])
    expect(steps.map((step) => step.delay)).toEqual([325, 400, 475])
  })

  it('starts at the box mouth, small, spun and unseen, and ends at the resting place', () => {
    const [silt] = tumbleOut(LAYOUT, MOUTH)

    const frames = tumbleKeyframes(silt!, { x: 700, y: 300 })

    expect(frames[0]).toMatchObject({
      offset: 0,
      transform: 'translate(210px, 160px) rotate(-160deg) scale(0.4)',
    })
    expect(frames.find((frame) => 'opacity' in frame)).toMatchObject({ offset: 0, opacity: 0 })
    expect(frames.at(-1)).toMatchObject({
      transform: 'translate(700px, 300px) rotate(0deg) scale(1)',
      opacity: 1,
    })
  })

  it('fades in over its first 200ms with ease while the flight keeps the springy easing', () => {
    const [silt] = tumbleOut(LAYOUT, MOUTH)

    const frames = tumbleKeyframes(silt!, { x: 700, y: 300 })

    const flight = frames.filter((frame) => 'transform' in frame)
    const fade = frames.filter((frame) => 'opacity' in frame)
    expect(flight.map((frame) => [frame.offset, frame.easing ?? 'linear'])).toEqual([
      [0, TUMBLE_EASING],
      [1, 'linear'],
    ])
    expect(fade.map((frame) => [frame.offset, frame.opacity, frame.easing ?? 'linear'])).toEqual([
      [0, 0, 'ease'],
      [200 / 950, 1, 'linear'],
      [1, 1, 'linear'],
    ])
    expect(tumbleTiming(silt!)).toEqual({ delay: 325, duration: 950, fill: 'backwards' })
  })
})
