import { afterEach, describe, expect, it, vi } from 'vitest'

import { type RecordedVoice } from './voice.ts'
import { createWebAudioOutput } from './webAudioOutput.ts'

const RECORDED: RecordedVoice = {
  kind: 'recorded',
  file: '/sound/click.mp3',
  takes: [{ start: 0, duration: 0.1 }],
}

class FakeParam {
  value = 0
}

class FakeNode {
  gain = new FakeParam()
  pan = new FakeParam()
  playbackRate = new FakeParam()
  frequency = new FakeParam()
  type = ''
  buffer: unknown = null
  connect(next: FakeNode) {
    return next
  }
  disconnect() {}
  start() {
    FakeAudioContext.sourcesStarted += 1
  }
}

let finishDecoding: (() => void) | null = null

class FakeAudioContext {
  static sourcesStarted = 0
  static sources: FakeNode[] = []
  static filters: FakeNode[] = []
  currentTime = 0
  destination = new FakeNode()
  createGain = () => new FakeNode()
  createStereoPanner = () => new FakeNode()
  createBiquadFilter = () => {
    const filter = new FakeNode()
    FakeAudioContext.filters.push(filter)
    return filter
  }
  createBufferSource = () => {
    const source = new FakeNode()
    FakeAudioContext.sources.push(source)
    return source
  }
  resume = () => Promise.resolve()
  decodeAudioData = () => new Promise<object>((done) => (finishDecoding = () => done({})))
}

afterEach(() => {
  vi.unstubAllGlobals()
  FakeAudioContext.sourcesStarted = 0
  FakeAudioContext.sources = []
  FakeAudioContext.filters = []
  finishDecoding = null
})

async function preparedOutput(voice: RecordedVoice) {
  let pointerdown: () => void = () => {}
  vi.stubGlobal('document', {
    addEventListener: (_: string, run: () => void) => (pointerdown = run),
  })
  vi.stubGlobal('AudioContext', FakeAudioContext)
  vi.stubGlobal('fetch', () =>
    Promise.resolve({ arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }),
  )
  const output = createWebAudioOutput()
  output.prepare([voice])
  pointerdown()
  await vi.waitFor(() => expect(finishDecoding).not.toBeNull())
  return output
}

describe('the web audio output', () => {
  it('plays a press made before the recording has finished decoding, once it has', async () => {
    const output = await preparedOutput(RECORDED)

    output.play({ sound: 'click', voice: RECORDED, gain: 1, pan: 0, rate: 1, chance: 0 })
    expect(FakeAudioContext.sourcesStarted).toBe(0)

    finishDecoding!()
    await vi.waitFor(() => expect(FakeAudioContext.sourcesStarted).toBe(1))
  })

  it('plays a recording as it is when the theme gives it no treatment', async () => {
    const output = await preparedOutput(RECORDED)
    finishDecoding!()

    output.play({ sound: 'click', voice: RECORDED, gain: 1, pan: 0, rate: 1.04, chance: 0 })
    await vi.waitFor(() => expect(FakeAudioContext.sourcesStarted).toBe(1))

    expect(FakeAudioContext.sources[0]!.playbackRate.value).toBeCloseTo(1.04)
    expect(FakeAudioContext.filters).toEqual([])
  })

  it("plays a treated recording at the theme's pitch, muffled at the theme's cutoff", async () => {
    const treated: RecordedVoice = { ...RECORDED, treatment: { pitch: 0.8, muffleHz: 1800 } }
    const output = await preparedOutput(treated)
    finishDecoding!()

    output.play({ sound: 'click', voice: treated, gain: 1, pan: 0, rate: 1.04, chance: 0 })
    await vi.waitFor(() => expect(FakeAudioContext.sourcesStarted).toBe(1))

    expect(FakeAudioContext.sources[0]!.playbackRate.value).toBeCloseTo(0.832)
    expect(FakeAudioContext.filters).toHaveLength(1)
    expect(FakeAudioContext.filters[0]!.type).toBe('lowpass')
    expect(FakeAudioContext.filters[0]!.frequency.value).toBe(1800)
  })
})
