import { describe, expect, it } from 'vitest'

import { ENGINE_CAPS, type Moment } from '../engine/index.ts'
import { coreDestructionMapContext, CURRENT_FORMAT, loadMap } from '../maps/index.ts'
import { runHeadless } from '../runner/headless/index.ts'
import stressMapFile from './stressMap.json'
import { STRESS_CAPS_HELD_FROM_STEP, STRESS_STEPS, stressMatch } from './stressMatch.ts'

const SAMPLE_EVERY = 50
const HELD_AT_LEAST = 0.9
const ALL_TEN_KINDS = [
  'block',
  'bumper',
  'cannon',
  'collector',
  'core',
  'doubler',
  'dropper',
  'peg',
  'spinner',
  'wall',
]

function mostMarblesAtOnce(moments: readonly Moment[]): number {
  let live = 0
  let most = 0
  for (const moment of moments) {
    if (!moment.kind.startsWith('marble')) continue
    live += moment.kind === 'marbleReleased' ? 1 : -1
    most = Math.max(most, live)
  }
  return most
}

describe('the stress map', () => {
  it('is a plain file of whole-number parts that fills the part cap with every kind', () => {
    const { parts } = stressMatch.map

    expect(parts).toHaveLength(ENGINE_CAPS.parts)
    expect(new Set(parts.map((part) => part.id)).size).toBe(ENGINE_CAPS.parts)
    expect([...new Set(parts.map((part) => part.kind))].sort()).toEqual([...ALL_TEN_KINDS].sort())
    for (const part of parts) {
      expect([part.id, part.x, part.y, part.turn, part.size].every(Number.isInteger)).toBe(true)
    }
  })

  it('is in the saved format and loads through the same checks as any map, unchanged', () => {
    const result = loadMap(stressMapFile, coreDestructionMapContext)

    expect(result).toEqual({ ok: true, upgraded: false, map: stressMapFile })
    expect(stressMapFile.format).toBe(CURRENT_FORMAT)
  })

  it('reaches the marble, shot and part caps and holds them', async () => {
    const held: { shots: number; marbles: number }[] = []

    const { moments, over } = await runHeadless({
      ...stressMatch,
      afterStep: (step, look) => {
        if (step < STRESS_CAPS_HELD_FROM_STEP || step % SAMPLE_EVERY !== 0) return
        const { shots, marbles } = look()
        held.push({ shots: shots.length, marbles: marbles.length })
      },
    })

    expect(over).toBe(false)
    expect(held).toHaveLength((STRESS_STEPS - STRESS_CAPS_HELD_FROM_STEP) / SAMPLE_EVERY + 1)
    expect(mostMarblesAtOnce(moments)).toBe(ENGINE_CAPS.marbles)
    const shotCounts = held.map((sample) => sample.shots)
    const marbleCounts = held.map((sample) => sample.marbles)
    expect(Math.max(...shotCounts)).toBe(ENGINE_CAPS.shots)
    expect(Math.min(...shotCounts)).toBeGreaterThanOrEqual(ENGINE_CAPS.shots * HELD_AT_LEAST)
    expect(Math.min(...marbleCounts)).toBeGreaterThanOrEqual(ENGINE_CAPS.marbles * HELD_AT_LEAST)
  }, 120_000)
})
