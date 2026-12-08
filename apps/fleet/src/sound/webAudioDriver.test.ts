import { afterEach, describe, expect, it, vi } from 'vitest'

import { createWebAudioDriver } from './webAudioDriver.ts'

const recipe = [{ wave: 'sine', from: 440, to: 220, start: 0, duration: 0.1, gain: 0.2 }] as const

interface FakeNode {
  readonly outputs: FakeNode[]
  connect(next: FakeNode): FakeNode
}

function node<T extends object>(parts: T): T & FakeNode {
  const outputs: FakeNode[] = []
  return {
    ...parts,
    outputs,
    connect(next: FakeNode) {
      outputs.push(next)
      return next
    },
  }
}

function routeFrom(start: FakeNode): FakeNode[] {
  const route = [start]
  for (let at = start; at.outputs.length > 0; at = at.outputs[0]!) route.push(at.outputs[0]!)
  return route
}

class FakeAudioContext {
  static last: FakeAudioContext
  state: 'suspended' | 'running' = 'suspended'
  currentTime = 0
  destination = node({})
  resumes = 0
  oscillators = 0
  readonly sources: (FakeNode & {
    buffer: { length: number; data: Float32Array } | null
    started: number[]
  })[] = []
  readonly gains: (FakeNode & { gain: ReturnType<typeof param> })[] = []
  readonly filters: { type: string; sweep: [string, number, number][] }[] = []
  constructor() {
    FakeAudioContext.last = this
  }
  resume() {
    this.resumes += 1
    return Promise.resolve()
  }
  createGain() {
    const gain = node({ gain: param() })
    this.gains.push(gain)
    return gain
  }
  createDynamicsCompressor() {
    return node({})
  }
  get sampleRate() {
    return 8000
  }
  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length)
    return { length, data, getChannelData: () => data }
  }
  createBufferSource() {
    const source = node({
      buffer: null as { length: number; data: Float32Array } | null,
      started: [] as number[],
      start(at: number) {
        source.started.push(at)
      },
      stop() {},
    })
    this.sources.push(source)
    return source
  }
  createBiquadFilter() {
    const sweep: [string, number, number][] = []
    const filter = node({
      type: 'lowpass',
      Q: param(),
      frequency: {
        value: 0,
        setValueAtTime: (v: number, t: number) => sweep.push(['set', v, t]),
        linearRampToValueAtTime: (v: number, t: number) => sweep.push(['linear', v, t]),
        exponentialRampToValueAtTime: (v: number, t: number) => sweep.push(['ramp', v, t]),
      },
    })
    this.filters.push({
      get type() {
        return filter.type
      },
      sweep,
    })
    return filter
  }
  createOscillator() {
    this.oscillators += 1
    return node({
      frequency: param(),
      start() {},
      stop() {},
    })
  }
}

function param() {
  const peaks: number[] = []
  return {
    value: 0,
    peaks,
    setValueAtTime() {},
    linearRampToValueAtTime(v: number) {
      peaks.push(v)
    },
    exponentialRampToValueAtTime() {},
  }
}

describe('web audio driver', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('retries resume on each unlock and each play while the context stays suspended', () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    const driver = createWebAudioDriver()
    driver.unlock()
    const context = FakeAudioContext.last
    expect(context.resumes).toBe(1)

    driver.unlock()
    expect(context.resumes).toBe(2)
    driver.play('launch', recipe)
    expect(context.resumes).toBe(3)

    context.state = 'running'
    driver.play('launch', recipe)
    driver.unlock()
    expect(context.resumes).toBe(3)
    expect(context.oscillators).toBe(2)
  })

  it('plays a noise tone as hiss through a band that sweeps from its first to its last pitch', () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    const driver = createWebAudioDriver()
    driver.unlock()
    const context = FakeAudioContext.last
    context.state = 'running'

    const scratch = [
      { wave: 'noise', from: 2000, to: 3500, start: 0.05, duration: 0.1, gain: 0.2 },
    ] as const
    driver.play('launch', scratch)

    expect(context.oscillators).toBe(0)
    expect(context.sources).toHaveLength(1)
    const hiss = context.sources[0]!.buffer!.data
    expect(new Set(hiss).size).toBeGreaterThan(hiss.length / 2)
    expect(context.sources[0]!.started).toEqual([0.05])
    expect(context.filters).toHaveLength(1)
    const [band] = context.filters
    expect(band!.type).toBe('bandpass')
    expect(band!.sweep[0]).toEqual(['set', 2000, 0.05])
    const [kind, to, at] = band!.sweep[1]!
    expect([kind, to]).toEqual(['ramp', 3500])
    expect(at).toBeCloseTo(0.15)

    const route = routeFrom(context.sources[0]!)
    const envelope = context.gains.find((gain) => gain === route[2])
    expect(envelope?.gain.peaks).toEqual([0.2])
    expect(route.at(-1)).toBe(context.destination)

    driver.play('launch', scratch)
    expect(context.sources[1]!.buffer).toBe(context.sources[0]!.buffer)
  })
})
