import { describe, expect, it } from 'vitest'

import { compareRuns, describeDifference, type RunRecord } from './compareRuns.ts'

const run = (overrides: Partial<RunRecord> = {}): RunRecord => ({
  fingerprints: [
    { step: 300, value: 'aaaa0001' },
    { step: 600, value: 'aaaa0002' },
    { step: 900, value: 'aaaa0003' },
  ],
  ranking: [[1], [0]],
  ...overrides,
})

describe('compareRuns', () => {
  it('passes two identical runs', () => {
    expect(compareRuns(run(), run())).toEqual({ same: true })
  })

  it('names the first checkpoint whose fingerprints differ', () => {
    const doctored = run({
      fingerprints: [
        { step: 300, value: 'aaaa0001' },
        { step: 600, value: 'bbbb0002' },
        { step: 900, value: 'bbbb0003' },
      ],
    })

    const result = compareRuns(run(), doctored)

    expect(result).toEqual({
      same: false,
      difference: { kind: 'checkpoint', step: 600, first: 'aaaa0002', second: 'bbbb0002' },
    })
  })

  it('names a checkpoint at a different step as a difference at the earlier step', () => {
    const doctored = run({
      fingerprints: [
        { step: 300, value: 'aaaa0001' },
        { step: 550, value: 'aaaa0002' },
        { step: 900, value: 'aaaa0003' },
      ],
    })

    expect(compareRuns(run(), doctored)).toMatchObject({
      same: false,
      difference: { kind: 'checkpoint', step: 550 },
    })
  })

  it('reports where the shorter run stopped when one run has fewer checkpoints', () => {
    const shorter = run({ fingerprints: run().fingerprints.slice(0, 2) })

    expect(compareRuns(run(), shorter)).toEqual({
      same: false,
      difference: { kind: 'length', firstCount: 3, secondCount: 2, step: 900 },
    })
    expect(compareRuns(shorter, run())).toEqual({
      same: false,
      difference: { kind: 'length', firstCount: 2, secondCount: 3, step: 900 },
    })
  })

  it('reports a ranking difference when every checkpoint agrees', () => {
    const result = compareRuns(run(), run({ ranking: [[0], [1]] }))

    expect(result).toEqual({
      same: false,
      difference: { kind: 'ranking', first: [[1], [0]], second: [[0], [1]] },
    })
  })

  it('reports the checkpoint before the ranking when both differ', () => {
    const doctored = run({
      fingerprints: [{ step: 300, value: 'cccc0001' }, ...run().fingerprints.slice(1)],
      ranking: [[0], [1]],
    })

    expect(compareRuns(run(), doctored)).toMatchObject({
      difference: { kind: 'checkpoint', step: 300 },
    })
  })
})

describe('describeDifference', () => {
  it('says which step the runs parted at, with both fingerprints', () => {
    const text = describeDifference(
      { kind: 'checkpoint', step: 600, first: 'aaaa0002', second: 'bbbb0002' },
      ['chromium', 'webkit'],
    )

    expect(text).toBe('first differing checkpoint: step 600 (chromium aaaa0002, webkit bbbb0002)')
  })

  it('says how the rankings differ', () => {
    const text = describeDifference({ kind: 'ranking', first: [[1], [0]], second: [[0], [1]] }, [
      'chromium',
      'webkit',
    ])

    expect(text).toBe('rankings differ: chromium [[1],[0]], webkit [[0],[1]]')
  })

  it('says where the shorter run stopped', () => {
    const text = describeDifference({ kind: 'length', firstCount: 3, secondCount: 2, step: 900 }, [
      'chromium',
      'webkit',
    ])

    expect(text).toBe('checkpoint counts differ: chromium 3, webkit 2 (first missing at step 900)')
  })
})
