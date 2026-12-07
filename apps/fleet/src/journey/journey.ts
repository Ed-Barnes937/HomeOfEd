export type StopState = 'done' | 'next' | 'locked'

export type JourneyStop =
  { kind: 'level'; level: number; state: StopState } | { kind: 'sandbox'; state: 'locked' }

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
  return [...levels, { kind: 'sandbox', state: 'locked' }]
}
