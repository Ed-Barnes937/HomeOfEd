import { afterEach, describe, expect, it, vi } from 'vitest'

import { createWebAudioDriver } from './webAudioDriver.ts'

const recipe = [{ wave: 'sine', from: 440, to: 220, start: 0, duration: 0.1, gain: 0.2 }] as const

class FakeAudioContext {
  static last: FakeAudioContext
  state: 'suspended' | 'running' = 'suspended'
  currentTime = 0
  destination = {}
  resumes = 0
  oscillators = 0
  constructor() {
    FakeAudioContext.last = this
  }
  resume() {
    this.resumes += 1
    return Promise.resolve()
  }
  createGain() {
    const node = { gain: param(), connect: (next: unknown) => next }
    return node
  }
  createDynamicsCompressor() {
    return { connect: (next: unknown) => next }
  }
  createOscillator() {
    this.oscillators += 1
    return {
      frequency: param(),
      connect: (next: unknown) => next,
      start() {},
      stop() {},
    }
  }
}

function param() {
  return {
    value: 0,
    setValueAtTime() {},
    linearRampToValueAtTime() {},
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
})
