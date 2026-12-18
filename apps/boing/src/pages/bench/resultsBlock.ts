import { type Speed } from '../../runner/onScreen/index.ts'
import { type RunStats } from './measure.ts'

export type Power = 'Low Power' | 'plugged in'

export interface CompletedRun {
  readonly power: Power
  readonly speed: Speed
  readonly seconds: number
  readonly visibleThroughout: boolean
  readonly stats: RunStats
}

export interface BenchEnvironment {
  readonly commit: string
  readonly userAgent: string
}

function percent(share: number): string {
  return `${(share * 100).toFixed(1)}%`
}

function formatRun({ power, speed, seconds, visibleThroughout, stats }: CompletedRun): string {
  const { frames } = stats
  const firstMoving =
    stats.playToFirstMovingFrameMs === null
      ? 'none'
      : String(Math.round(stats.playToFirstMovingFrameMs))
  return [
    `run: ${power}, ${speed}x, ${seconds} s`,
    `page visible throughout: ${visibleThroughout ? 'yes' : 'no'}`,
    `frame time ms: p50 ${frames.p50.toFixed(1)}, p90 ${frames.p90.toFixed(1)}, p95 ${frames.p95.toFixed(1)}, p99 ${frames.p99.toFixed(1)}, max ${frames.max.toFixed(1)} (${frames.count} frames)`,
    `frames within 40 ms: ${percent(frames.shareWithin40)}`,
    `frames within 20 ms: ${percent(frames.shareWithin20)}`,
    `mean step ms: ${stats.meanStepMs.toFixed(3)}`,
    `longest step ms: ${stats.longestStepMs.toFixed(1)}`,
    `steps run: ${stats.steps}`,
    `sim time lost s: ${stats.simSecondsLost.toFixed(2)}`,
    `play to first moving frame ms: ${firstMoving}`,
  ].join('\n')
}

export function formatResultsBlock(
  environment: BenchEnvironment,
  runs: readonly CompletedRun[],
): string {
  const header = [
    'boing bench',
    `commit: ${environment.commit}`,
    `browser: ${environment.userAgent}`,
  ]
  return [header.join('\n'), ...runs.map(formatRun)].join('\n\n')
}
