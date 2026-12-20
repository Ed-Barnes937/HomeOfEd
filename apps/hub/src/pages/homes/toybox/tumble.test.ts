import { describe, expect, it } from 'vitest'

import type { RestingPlace, ToyLayout } from './layout.ts'
import { tumbleKeyframes, tumbleOut } from './tumble.ts'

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

  it('starts at the box mouth, small, spun and unseen, and ends at the resting place', () => {
    const [silt] = tumbleOut(LAYOUT, MOUTH)

    const frames = tumbleKeyframes(silt!, { x: 700, y: 300 })

    expect(frames[0]).toMatchObject({
      transform: 'translate(210px, 160px) rotate(-160deg) scale(0.4)',
      opacity: 0,
    })
    expect(frames.at(-1)).toMatchObject({
      transform: 'translate(700px, 300px) rotate(0deg) scale(1)',
      opacity: 1,
    })
  })
})
