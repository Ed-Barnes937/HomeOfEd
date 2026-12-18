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
  currentTime = 0
  destination = new FakeNode()
  createGain = () => new FakeNode()
  createStereoPanner = () => new FakeNode()
  createBufferSource = () => new FakeNode()
  resume = () => Promise.resolve()
  decodeAudioData = () => new Promise<object>((done) => (finishDecoding = () => done({})))
}

afterEach(() => {
  vi.unstubAllGlobals()
  FakeAudioContext.sourcesStarted = 0
  finishDecoding = null
})

describe('the web audio output', () => {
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
