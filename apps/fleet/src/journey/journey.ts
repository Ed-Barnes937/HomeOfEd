export type StopState = 'done' | 'next' | 'locked'

export type JourneyStop =
  { kind: 'level'; level: number; state: StopState } | { kind: 'sandbox'; state: 'next' | 'locked' }

export function journeyStops(levelCount: number, finished: ReadonlySet<number>): JourneyStop[] {
  const levels = Array.from({ length: levelCount }, (_, i): JourneyStop => {
    const level = i + 1
    const state = finished.has(level)
      ? 'done'
      : level === 1 || finished.has(level - 1)
        ? 'next'
        : 'locked'
    return { kind: 'level', level, state }
  })
  const sandbox = levelCount > 0 && finished.has(levelCount) ? 'next' : 'locked'
  return [...levels, { kind: 'sandbox', state: sandbox }]
}
