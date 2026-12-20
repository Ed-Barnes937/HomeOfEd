import { describe, expect, it } from 'vitest'

import { createToyMotion, type FrameScheduler } from './motion.ts'
import type { Body } from './physics.ts'

class FakeFrames implements FrameScheduler {
  private readonly waiting = new Map<number, (now: number) => void>()
  private handles = 0
  now = 0
  requested = 0

  request(callback: (now: number) => void): number {
    this.requested++
    this.waiting.set(++this.handles, callback)
    return this.handles
  }

  cancel(handle: number): void {
    this.waiting.delete(handle)
  }

  get pending(): number {
    return this.waiting.size
  }

  run(frameMs = 1000 / 60): void {
    this.now += frameMs
    const due = [...this.waiting.values()]
    this.waiting.clear()
    due.forEach((callback) => callback(this.now))
  }

  runUntilIdle(frameMs = 1000 / 60, limit = 1000): number {
    let frames = 0
    while (this.pending > 0 && frames < limit) {
      this.run(frameMs)
      frames++
    }
    return frames
  }
}

const ROOM = { x: 0, y: 0, width: 2000, height: 2000 }
const atRest = (x: number, y: number): Body => ({ x, y, rotation: 0, vx: 0, vy: 0, spin: 0 })
const FLING = { vx: 1, vy: 0.5, spin: 0.35 }

function motionWith(frames: FakeFrames) {
  return createToyMotion({
    frames,
    roomOf: () => ROOM,
    bodies: new Map([
      ['silt', atRest(500, 500)],
      ['boop', atRest(900, 700)],
    ]),
  })
}

describe('the toy box motion loop', () => {
  it('schedules nothing and is idle while every toy is at rest', () => {
    const frames = new FakeFrames()

    const motion = motionWith(frames)

    expect(motion.idle()).toBe(true)
    expect(frames.requested).toBe(0)
  })

  it('wakes when a toy is let go with a throw, glides it to rest, then sleeps', () => {
    const frames = new FakeFrames()
    const motion = motionWith(frames)
    const seen: number[] = []
    motion.subscribe((bodies) => seen.push(bodies.get('silt')!.x))

    motion.release('silt', FLING)

    expect(motion.idle()).toBe(false)
    expect(frames.pending).toBe(1)
    frames.run()
    expect(motion.get('silt')!.x).toBeGreaterThan(500)

    const ran = frames.runUntilIdle()
    expect(ran).toBeLessThan(200)
    expect(frames.pending).toBe(0)
    expect(motion.idle()).toBe(true)
    expect(motion.get('silt')!.x).toBeGreaterThan(600)
    expect(motion.get('boop')).toEqual(atRest(900, 700))
    expect(seen.length).toBeGreaterThan(ran)
    expect(seen.at(-1)).toBe(motion.get('silt')!.x)
  })

  it('runs every gliding toy on one frame at a time', () => {
    const frames = new FakeFrames()
    const motion = motionWith(frames)

    motion.release('silt', FLING)
    motion.release('boop', { vx: -1, vy: 0, spin: -0.35 })
    expect(frames.pending).toBe(1)

    frames.run()
    expect(frames.pending).toBe(1)
    expect(motion.get('silt')!.x).toBeGreaterThan(500)
    expect(motion.get('boop')!.x).toBeLessThan(900)
  })

  it('stops a gliding toy that is grabbed, and sleeps when nothing else moves', () => {
    const frames = new FakeFrames()
    const motion = motionWith(frames)
    motion.release('silt', FLING)
    frames.run()

    motion.grab('silt')
    const caught = motion.get('silt')!

    expect(caught).toMatchObject({ vx: 0, vy: 0, spin: 0 })
    expect(motion.idle()).toBe(true)
    expect(frames.pending).toBe(0)
  })

  it('moves a held toy straight away as it is dragged, without a frame', () => {
    const frames = new FakeFrames()
    const motion = motionWith(frames)
    const seen: Body[] = []
    motion.subscribe((bodies) => seen.push(bodies.get('silt')!))

    motion.grab('silt')
    motion.drag('silt', { x: 550, y: 480 })

    expect(motion.get('silt')).toMatchObject({ x: 550, y: 480 })
    expect(motion.get('silt')!.rotation).toBeGreaterThan(0)
    expect(seen.at(-1)).toMatchObject({ x: 550, y: 480 })
    expect(frames.requested).toBe(0)
  })

  it('holds a dragged toy at the edge of its room when the pointer goes past it', () => {
    const frames = new FakeFrames()
    const motion = motionWith(frames)

    motion.grab('silt')
    motion.drag('silt', { x: -300, y: 2600 })
    motion.release('silt', { vx: 0, vy: 0, spin: 0 })

    expect(motion.get('silt')).toMatchObject({ x: 0, y: 2000 })
  })

  it('glides a throw to about the same place at 60Hz and 120Hz', () => {
    const landing = (frameMs: number) => {
      const frames = new FakeFrames()
      const motion = motionWith(frames)
      motion.release('silt', FLING)
      frames.runUntilIdle(frameMs)
      return motion.get('silt')!
    }

    const at60 = landing(1000 / 60)
    const at120 = landing(1000 / 120)

    expect(Math.abs(at60.x - at120.x)).toBeLessThan(1)
    expect(Math.abs(at60.y - at120.y)).toBeLessThan(1)
  })

  it('hands out a new snapshot of the toys only when one of them moves', () => {
    const frames = new FakeFrames()
    const motion = motionWith(frames)
    const before = motion.snapshot()

    expect(motion.snapshot()).toBe(before)
    motion.release('silt', FLING)
    frames.run()

    const after = motion.snapshot()
    expect(after).not.toBe(before)
    expect(before.get('silt')).toEqual(atRest(500, 500))
    expect(after.get('silt')!.x).toBeGreaterThan(500)
  })

  it('cancels its frame when put away', () => {
    const frames = new FakeFrames()
    const motion = motionWith(frames)
    motion.release('silt', FLING)

    motion.dispose()

    expect(frames.pending).toBe(0)
  })

  it('stays asleep when a toy is let go without a throw', () => {
    const frames = new FakeFrames()
    const motion = motionWith(frames)

    motion.release('silt', { vx: 0, vy: 0, spin: 0 })

    expect(motion.idle()).toBe(true)
    expect(frames.requested).toBe(0)
  })
})
