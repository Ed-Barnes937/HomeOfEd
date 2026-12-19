export type StopState = 'done' | 'next' | 'locked'

export type ToughState = 'locked' | 'open' | 'done'

export type JourneyStop =
  | { kind: 'level'; level: number; state: StopState; tough?: ToughState }
  | { kind: 'sandbox'; state: 'next' | 'locked' }

export interface ToughProgress {
  readonly levels: ReadonlySet<number>
  readonly finished: ReadonlySet<number>
}

const NO_TOUGH: ToughProgress = { levels: new Set(), finished: new Set() }

export function journeyStops(
  levelCount: number,
  finished: ReadonlySet<number>,
  tough: ToughProgress = NO_TOUGH,
): JourneyStop[] {
  const levels = Array.from({ length: levelCount }, (_, i): JourneyStop => {
    const level = i + 1
    const state = finished.has(level)
      ? 'done'
      : level === 1 || finished.has(level - 1)
        ? 'next'
        : 'locked'
    if (!tough.levels.has(level)) return { kind: 'level', level, state }
    const toughState = tough.finished.has(level) ? 'done' : state === 'done' ? 'open' : 'locked'
    return { kind: 'level', level, state, tough: toughState }
  })
  const sandbox = levelCount > 0 && finished.has(levelCount) ? 'next' : 'locked'
  return [...levels, { kind: 'sandbox', state: sandbox }]
}
