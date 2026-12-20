import { describe, expect, it } from 'vitest'

import { timeAgo } from './timeAgo.ts'

const NOW = Date.UTC(2026, 11, 20, 12, 0, 0)
const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

describe('timeAgo', () => {
  it('says just now inside the first minute', () => {
    expect(timeAgo(NOW - 59_000, NOW)).toBe('just now')
    expect(timeAgo(NOW + 5_000, NOW)).toBe('just now')
  })

  it('counts whole minutes', () => {
    expect(timeAgo(NOW - MINUTE, NOW)).toBe('1 minute ago')
    expect(timeAgo(NOW - 45 * MINUTE, NOW)).toBe('45 minutes ago')
  })

  it('counts whole hours', () => {
    expect(timeAgo(NOW - HOUR, NOW)).toBe('1 hour ago')
    expect(timeAgo(NOW - 5 * HOUR - 30 * MINUTE, NOW)).toBe('5 hours ago')
  })

  it('counts whole days', () => {
    expect(timeAgo(NOW - DAY, NOW)).toBe('1 day ago')
    expect(timeAgo(NOW - 2 * DAY - 3 * HOUR, NOW)).toBe('2 days ago')
  })

  it('moves on to months and years', () => {
    expect(timeAgo(NOW - 90 * DAY, NOW)).toBe('3 months ago')
    expect(timeAgo(NOW - 400 * DAY, NOW)).toBe('1 year ago')
  })
})
