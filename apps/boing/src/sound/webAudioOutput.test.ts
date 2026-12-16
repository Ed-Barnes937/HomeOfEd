import { afterEach, describe, expect, it, vi } from 'vitest'

import { type RecordedVoice, type VoiceTools } from './voice.ts'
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
  connectedTo: FakeNode | null = null
  connect(next: FakeNode) {
    this.connectedTo = next
    return next
  }
  disconnect() {}
  start() {
    FakeAudioContext.sourcesStarted += 1
    FakeAudioContext.started.push(this)
  }
}

let finishDecoding: (() => void) | null = null

class FakeAudioContext {
  static sourcesStarted = 0
  static started: FakeNode[] = []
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
  FakeAudioContext.started = []
  finishDecoding = null
})

function openedOutput(voice: RecordedVoice) {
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
  return output
}

describe('the web audio output', () => {
  it("plays a treated recording through the theme's treatment on its way to the speakers", async () => {
    const treatment = new FakeNode()
    const treatedWith: VoiceTools[] = []
    const treated: RecordedVoice = {
      ...RECORDED,
      treat: (tools) => {
        treatedWith.push(tools)
        return treatment as unknown as AudioNode
      },
    }
    const output = openedOutput(treated)
    await vi.waitFor(() => expect(finishDecoding).not.toBeNull())
    output.play({ sound: 'click', voice: treated, gain: 0.5, pan: 0, rate: 1.02, chance: 0 })
    finishDecoding!()
    await vi.waitFor(() => expect(FakeAudioContext.started).toHaveLength(1))

    const [source] = FakeAudioContext.started
    expect(source!.connectedTo).toBe(treatment)
    expect(treatedWith).toHaveLength(1)
    expect(treatedWith[0]!.rate).toBe(1.02)
    const level = treatedWith[0]!.destination as unknown as FakeNode
    expect(level.gain.value).toBe(0.5)
    expect(level.connectedTo?.connectedTo).toBeInstanceOf(FakeNode)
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
