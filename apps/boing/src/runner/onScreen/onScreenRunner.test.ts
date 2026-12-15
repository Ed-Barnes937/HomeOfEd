import { describe, expect, it } from 'vitest'

import { type Moment, type Snapshot } from '../../engine/index.ts'
import { createOnScreenRunner, listening, type Speed } from './onScreenRunner.ts'

class FakeClock {
  now = 0
  read = () => this.now
}

class FakeEngine {
  steps = 0

  constructor(
    private readonly clock: FakeClock,
    private readonly stepCostMs: number,
    private readonly marblesFrom = 0,
  ) {}

  step(): readonly Moment[] {
    this.clock.now += this.stepCostMs
    this.steps++
    return []
  }

  snapshot(): Snapshot {
    const marble = { id: 1, value: 1, side: 0, dropper: 1, x: this.steps, y: 2 * this.steps }
    return {
      step: this.steps,
      pools: [],
      queued: [],
      parts: [],
      marbles: this.steps >= this.marblesFrom ? [marble] : [],
      cannons: [],
      shots: [],
    }
  }
}

function playFrames(fps: number, seconds: number, stepCostMs = 0, speed: Speed = 1) {
  const clock = new FakeClock()
  const engine = new FakeEngine(clock, stepCostMs)
  const runner = createOnScreenRunner(engine, clock.read)
  runner.setSpeed(speed)
  const busyPerFrame: number[] = []
  for (let frame = 0; frame <= fps * seconds; frame++) {
    clock.now = (frame * 1000) / fps
    runner.frame(clock.now)
    busyPerFrame.push(clock.now - (frame * 1000) / fps)
  }
  return { engine, busyPerFrame }
}

describe('the on-screen runner', () => {
  it.each([30, 45, 60, 120])('steps 60 times a second at %i frames a second', (fps) => {
    const { engine } = playFrames(fps, 2)

    expect(engine.steps).toBe(120)
  })

  it('catches up within its budget: at 30 frames a second with 6 ms steps it keeps full speed', () => {
    const { engine, busyPerFrame } = playFrames(30, 1, 6)

    expect(engine.steps).toBe(60)
    expect(Math.max(...busyPerFrame)).toBe(12)
  })

  it('gives way on sim speed, not frames: at 30 frames a second with 15 ms steps it takes one step a frame', () => {
    const { engine, busyPerFrame } = playFrames(30, 1, 15)

    expect(engine.steps).toBe(30)
    expect(Math.max(...busyPerFrame)).toBeLessThanOrEqual(20)
  })

  it('spends no more than 20 ms stepping in a frame, however slow the frame was', () => {
    const clock = new FakeClock()
    const engine = new FakeEngine(clock, 4)
    const runner = createOnScreenRunner(engine, clock.read)

    runner.frame(0)
    clock.now = 100
    runner.frame(100)

    expect(engine.steps).toBe(5)
    expect(clock.now - 100).toBe(20)
  })

  it('does not race to catch up after a long gap, such as a hidden tab', () => {
    const clock = new FakeClock()
    const engine = new FakeEngine(clock, 0)
    const runner = createOnScreenRunner(engine, clock.read)

    runner.frame(0)
    clock.now = 5000
    runner.frame(5000)

    expect(engine.steps).toBeLessThanOrEqual(6)
  })

  it('draws the first frame before any step', () => {
    const clock = new FakeClock()
    const engine = new FakeEngine(clock, 0)
    const runner = createOnScreenRunner(engine, clock.read)

    expect(runner.frame(0).step).toBe(0)
    expect(engine.steps).toBe(0)
  })

  it('draws a marble between its last two steps by how far the frame is into the next step', () => {
    const clock = new FakeClock()
    const engine = new FakeEngine(clock, 0)
    const runner = createOnScreenRunner(engine, clock.read)

    runner.frame(0)
    const halfway = runner.frame(25)
    const onAStep = runner.frame(50)

    expect(halfway.marbles[0]).toMatchObject({ x: 0.5, y: 1 })
    expect(onAStep.marbles[0]).toMatchObject({ x: 2, y: 4 })
  })

  it('draws a marble that has just appeared where it is', () => {
    const clock = new FakeClock()
    const engine = new FakeEngine(clock, 0, 1)
    const runner = createOnScreenRunner(engine, clock.read)

    runner.frame(0)
    const drawn = runner.frame(25)

    expect(drawn.marbles[0]).toMatchObject({ x: 1, y: 2 })
  })

  it.each([
    [2, 240],
    [4, 480],
  ] as const)('steps %ix as fast at %i steps in two seconds', (speed, steps) => {
    const { engine } = playFrames(60, 2, 0, speed)

    expect(engine.steps).toBe(steps)
  })

  it('at 4x the step budget still protects frames: 3 ms steps at 60 frames a second', () => {
    const { engine, busyPerFrame } = playFrames(60, 1, 3, 4)

    expect(Math.max(...busyPerFrame)).toBeLessThanOrEqual(10)
    expect(engine.steps).toBe(180)
  })

  it('at 4x it does not race to catch up after a long gap', () => {
    const clock = new FakeClock()
    const engine = new FakeEngine(clock, 0)
    const runner = createOnScreenRunner(engine, clock.read)
    runner.setSpeed(4)

    runner.frame(0)
    clock.now = 5000
    runner.frame(5000)

    expect(engine.steps).toBeLessThanOrEqual(24)
  })

  it('holds the match while paused and carries on without catching up the paused time', () => {
    const clock = new FakeClock()
    const engine = new FakeEngine(clock, 0)
    const runner = createOnScreenRunner(engine, clock.read)

    runner.frame(0)
    const before = runner.frame(50)
    runner.pause()
    const held = runner.frame(75)
    runner.frame(1000)
    runner.frame(2000)
    expect(engine.steps).toBe(3)
    expect(held.marbles).toEqual(before.marbles)

    runner.resume()
    runner.frame(2050)
    expect(engine.steps).toBe(6)
  })

  it('stops stepping once the match is over', () => {
    const clock = new FakeClock()
    const engine = new FakeEngine(clock, 0)
    const runner = createOnScreenRunner(engine, clock.read, () => engine.steps >= 4)

    runner.frame(0)
    runner.frame(50)
    runner.frame(100)
    runner.frame(150)

    expect(engine.steps).toBe(4)
    expect(runner.snapshot().step).toBe(4)
    expect(runner.frame(200).marbles).toEqual(runner.snapshot().marbles)
  })

  it('owes no steps for the time it spends over', () => {
    const clock = new FakeClock()
    const engine = new FakeEngine(clock, 0)
    let over = true
    const runner = createOnScreenRunner(engine, clock.read, () => over)

    for (let at = 0; at <= 1000; at += 50) runner.frame(at)
    over = false
    runner.frame(1050)

    expect(engine.steps).toBe(3)
  })

  it('reports the latest stepped snapshot, not the drawn picture', () => {
    const clock = new FakeClock()
    const engine = new FakeEngine(clock, 0)
    const runner = createOnScreenRunner(engine, clock.read)

    runner.frame(0)
    runner.frame(25)

    expect(runner.snapshot()).toMatchObject({ step: 1, marbles: [{ x: 1, y: 2 }] })
  })
})

describe('reporting strain', () => {
  function frames(stepCostMs: number, onStrain: () => void) {
    const clock = new FakeClock()
    const runner = createOnScreenRunner(
      new FakeEngine(clock, stepCostMs),
      clock.read,
      () => false,
      onStrain,
    )
    runner.frame(0)
    clock.now = 100
    runner.frame(100)
  }

  it('reports it when the step budget is hit with steps still owed', () => {
    let strains = 0
    frames(4, () => strains++)
    expect(strains).toBe(1)
  })

  it('stays quiet when the steps fit the budget', () => {
    let strains = 0
    frames(0, () => strains++)
    expect(strains).toBe(0)
  })
})

describe('listening to a match', () => {
  it("hands every step's moments to the listener and changes nothing else", () => {
    const clock = new FakeClock()
    const engine = new FakeEngine(clock, 0)
    const boing = { step: 3, kind: 'bumperBoing' } as unknown as Moment
    const stepsWith = (moments: readonly Moment[]) => ({
      step: () => moments,
      snapshot: () => engine.snapshot(),
    })
    const heard: (readonly Moment[])[] = []

    const heardEngine = listening(stepsWith([boing]), (moments) => heard.push(moments))

    expect(heardEngine.step()).toEqual([boing])
    expect(heard).toEqual([[boing]])
    expect(heardEngine.snapshot()).toEqual(engine.snapshot())
  })
})
