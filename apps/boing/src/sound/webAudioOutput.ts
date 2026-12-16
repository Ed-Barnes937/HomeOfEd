import { type SoundOutput, type SoundRequest } from './output.ts'
import { type RecordedVoice, type Voice } from './voice.ts'

export function createWebAudioOutput(): SoundOutput {
  const fetched = new Map<string, Promise<ArrayBuffer | null>>()
  const decoded = new Map<string, AudioBuffer>()
  const decoding = new Map<string, Promise<void>>()
  let context: AudioContext | null = null
  let bus: GainNode | null = null

  function open(): AudioContext {
    if (context) return context
    const opened = new AudioContext()
    context = opened
    bus = opened.createGain()
    bus.connect(opened.destination)
    for (const [file, bytes] of fetched) decoding.set(file, decode(opened, file, bytes))
    return opened
  }

  async function decode(opened: AudioContext, file: string, bytes: Promise<ArrayBuffer | null>) {
    const data = await bytes
    if (!data || decoded.has(file)) return
    try {
      decoded.set(file, await opened.decodeAudioData(data.slice(0)))
    } catch {
      return
    }
  }

  function playRecording(voice: RecordedVoice, request: SoundRequest, opened: AudioContext) {
    const buffer = decoded.get(voice.file)
    if (!buffer) {
      void decoding.get(voice.file)?.then(() => {
        if (decoded.has(voice.file)) playRecording(voice, request, opened)
      })
      return
    }
    if (!bus) return
    const take = voice.takes[Math.floor(request.chance * voice.takes.length)]!
    const source = opened.createBufferSource()
    source.buffer = buffer
    source.playbackRate.value = request.rate * (voice.treatment?.pitch ?? 1)
    const level = opened.createGain()
    level.gain.value = request.gain
    const panner = opened.createStereoPanner()
    panner.pan.value = request.pan
    level.connect(panner).connect(bus)
    const muffleHz = voice.treatment?.muffleHz
    if (muffleHz === undefined) {
      source.connect(level)
    } else {
      const muffle = opened.createBiquadFilter()
      muffle.type = 'lowpass'
      muffle.frequency.value = muffleHz
      source.connect(muffle).connect(level)
    }
    source.start(0, take.start, take.duration)
  }

  return {
    prepare(voices: readonly Voice[]) {
      for (const voice of voices) {
        if (voice.kind !== 'recorded' || fetched.has(voice.file)) continue
        fetched.set(
          voice.file,
          fetch(voice.file)
            .then((response) => response.arrayBuffer())
            .catch(() => null),
        )
      }
      document.addEventListener('pointerdown', () => void open().resume(), { once: true })
    },
    play(request) {
      const opened = open()
      void opened.resume()
      if (!bus) return
      const { voice } = request
      if (voice.kind === 'recorded') {
        playRecording(voice, request, opened)
        return
      }
      const level = opened.createGain()
      level.gain.value = request.gain
      const panner = opened.createStereoPanner()
      panner.pan.value = request.pan
      level.connect(panner).connect(bus)
      voice.make({
        context: opened,
        destination: level,
        at: opened.currentTime,
        rate: request.rate,
      })
    },
    silence() {
      if (!context || !bus) return
      bus.disconnect()
      bus = context.createGain()
      bus.connect(context.destination)
    },
  }
}
