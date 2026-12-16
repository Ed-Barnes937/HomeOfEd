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
  type = ''
  frequency = new FakeParam()
  Q = new FakeParam()
  next: FakeNode | null = null
  gain = new FakeParam()
  pan = new FakeParam()
  playbackRate = new FakeParam()
  buffer: unknown = null
  connect(next: FakeNode) {
    this.next = next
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
  currentTime = 0
  destination = new FakeNode()
  createGain = () => new FakeNode()
  createStereoPanner = () => new FakeNode()
  createBufferSource = () => {
    const source = new FakeNode()
    FakeAudioContext.sources.push(source)
    return source
  }
  createBiquadFilter = () => new FakeNode()
  resume = () => Promise.resolve()
  decodeAudioData = () => new Promise<object>((done) => (finishDecoding = () => done({})))
}

afterEach(() => {
  vi.unstubAllGlobals()
  FakeAudioContext.sourcesStarted = 0
  FakeAudioContext.sources = []
  finishDecoding = null
})

async function readyOutput(voice: RecordedVoice) {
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
  finishDecoding!()
  await vi.waitFor(async () => {
    output.play({ sound: 'click', voice, gain: 1, pan: 0, rate: 1, chance: 0 })
    expect(FakeAudioContext.sourcesStarted).toBeGreaterThan(0)
  })
  FakeAudioContext.sources = []
  return output
}

describe('the web audio output', () => {
  it("plays a recording with the theme's treatment: its own speed and its own filter", async () => {
    const treated: RecordedVoice = {
      ...RECORDED,
      treatment: { rate: 1.25, filter: { type: 'highpass', hz: 500, q: 0.7 } },
    }
    const output = await readyOutput(treated)

    output.play({ sound: 'click', voice: treated, gain: 1, pan: 0, rate: 1.04, chance: 0 })

    const source = FakeAudioContext.sources[0]!
    expect(source.playbackRate.value).toBeCloseTo(1.3)
    expect(source.next).toMatchObject({ type: 'highpass' })
    expect(source.next!.frequency.value).toBe(500)
    expect(source.next!.Q.value).toBe(0.7)
  })

  it('plays an untreated recording at the requested speed, straight into its level', async () => {
    const output = await readyOutput(RECORDED)

    output.play({ sound: 'click', voice: RECORDED, gain: 0.5, pan: 0, rate: 1.04, chance: 0 })

    const source = FakeAudioContext.sources[0]!
    expect(source.playbackRate.value).toBeCloseTo(1.04)
    expect(source.next!.gain.value).toBe(0.5)
  })

  it('plays a press made before the recording has finished decoding, once it has', async () => {
    let pointerdown: () => void = () => {}
    vi.stubGlobal('document', {
      addEventListener: (_: string, run: () => void) => (pointerdown = run),
    })
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.stubGlobal('fetch', () =>
      Promise.resolve({ arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }),
    )
    const output = createWebAudioOutput()
    output.prepare([RECORDED])
    pointerdown()
    await vi.waitFor(() => expect(finishDecoding).not.toBeNull())

    output.play({ sound: 'click', voice: RECORDED, gain: 1, pan: 0, rate: 1, chance: 0 })
    expect(FakeAudioContext.sourcesStarted).toBe(0)

    finishDecoding!()
    await vi.waitFor(() => expect(FakeAudioContext.sourcesStarted).toBe(1))
  })
})
