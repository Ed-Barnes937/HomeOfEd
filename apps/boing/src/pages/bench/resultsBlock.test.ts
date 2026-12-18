import { describe, expect, it } from 'vitest'

import { type CompletedRun, formatResultsBlock } from './resultsBlock.ts'

const run: CompletedRun = {
  power: 'Low Power',
  speed: 2,
  seconds: 60,
  visibleThroughout: true,
  stats: {
    frames: {
      count: 1800,
      p50: 16.7,
      p90: 17.1,
      p95: 20.4,
      p99: 33.4,
      max: 51.2,
      shareWithin40: 0.995,
      shareWithin20: 0.93,
    },
    steps: 7200,
    meanStepMs: 3.456,
    longestStepMs: 12.5,
    simSecondsLost: 1.25,
    playToFirstMovingFrameMs: 412.3,
  },
}

describe('the results block', () => {
  it('names the commit, the browser and every figure of each run', () => {
    const block = formatResultsBlock({ commit: 'abc1234', userAgent: 'TestBrowser/1.0' }, [run])

    expect(block).toBe(
      [
        'boing bench',
        'commit: abc1234',
        'browser: TestBrowser/1.0',
        '',
        'run: Low Power, 2x, 60 s',
        'page visible throughout: yes',
        'frame time ms: p50 16.7, p90 17.1, p95 20.4, p99 33.4, max 51.2 (1800 frames)',
        'frames within 40 ms: 99.5%',
        'frames within 20 ms: 93.0%',
        'mean step ms: 3.456',
        'longest step ms: 12.5',
        'steps run: 7200',
        'sim time lost s: 1.25',
        'play to first moving frame ms: 412',
      ].join('\n'),
    )
  })

  it('gathers several runs under one header and says when the page was hidden', () => {
    const hidden = { ...run, power: 'plugged in', speed: 1, visibleThroughout: false } as const
    const block = formatResultsBlock({ commit: 'abc1234', userAgent: 'UA' }, [run, hidden])

    expect(block.match(/^boing bench$/gm)).toHaveLength(1)
    expect(block).toContain('run: plugged in, 1x, 60 s\npage visible throughout: no')
  })

  it('says none when the match never showed a moving frame', () => {
    const block = formatResultsBlock({ commit: 'c', userAgent: 'UA' }, [
      { ...run, stats: { ...run.stats, playToFirstMovingFrameMs: null } },
    ])

    expect(block).toContain('play to first moving frame ms: none')
  })
})
