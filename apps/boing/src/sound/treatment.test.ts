import { describe, expect, it } from 'vitest'

import { treatmentInto } from './treatment.ts'

class FakeNode {
  readonly gain = { value: 1 }
  readonly frequency = { value: 0 }
  type = ''
  curve: Float32Array | null = null
  oversample = ''
  next: FakeNode | null = null
  constructor(readonly made: string) {}
  connect(next: FakeNode) {
    this.next = next
    return next
  }
}

const context = {
  createGain: () => new FakeNode('gain'),
  createBiquadFilter: () => new FakeNode('filter'),
  createWaveShaper: () => new FakeNode('shaper'),
} as unknown as BaseAudioContext

function chainFrom(node: FakeNode): FakeNode[] {
  const chain = [node]
  while (chain.at(-1)!.next) chain.push(chain.at(-1)!.next!)
  return chain
}

describe("a recording's treatment", () => {
  it('plays straight into the destination when there is no treatment, or only a pitch', () => {
    const destination = new FakeNode('destination') as unknown as AudioNode

    expect(treatmentInto(context, undefined, destination)).toBe(destination)
    expect(treatmentInto(context, { pitch: 0.9 }, destination)).toBe(destination)
  })

  it('crushes to the given levels, then muffles, then trims, on its way to the destination', () => {
    const destination = new FakeNode('destination')

    const first = treatmentInto(
      context,
      { pitch: 1, crushLevels: 32, muffleHz: 2600, trim: 0.9 },
      destination as unknown as AudioNode,
    ) as unknown as FakeNode

    const [crush, muffle, trim, end] = chainFrom(first)
    expect(crush!.made).toBe('shaper')
    expect(crush!.oversample).toBe('none')
    expect(muffle!.made).toBe('filter')
    expect(muffle!.type).toBe('lowpass')
    expect(muffle!.frequency.value).toBe(2600)
    expect(trim!.made).toBe('gain')
    expect(trim!.gain.value).toBe(0.9)
    expect(end).toBe(destination)
  })

  it('crushes by rounding each sample toward silence onto one of the given levels, so it never adds level', () => {
    const destination = new FakeNode('destination') as unknown as AudioNode

    const crush = treatmentInto(
      context,
      { pitch: 1, crushLevels: 4 },
      destination,
    ) as unknown as FakeNode
    const curve = crush.curve!
    const inputs = Array.from(curve, (_, at) => (at / (curve.length - 1)) * 2 - 1)

    const levels = [...new Set(Array.from(curve, (level) => level + 0))].sort((a, b) => a - b)
    expect(levels).toEqual([-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1])
    inputs.forEach((input, at) => expect(Math.abs(curve[at]!)).toBeLessThanOrEqual(Math.abs(input)))
  })
})
