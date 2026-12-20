const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

function ago(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? '' : 's'} ago`
}

/** How long ago, in the coarsest unit that still reads naturally. */
export function timeAgo(then: number, now: number): string {
  const elapsed = now - then
  if (elapsed < MINUTE) return 'just now'
  if (elapsed < HOUR) return ago(Math.floor(elapsed / MINUTE), 'minute')
  if (elapsed < DAY) return ago(Math.floor(elapsed / HOUR), 'hour')
  if (elapsed < 60 * DAY) return ago(Math.floor(elapsed / DAY), 'day')
  if (elapsed < 365 * DAY) return ago(Math.floor(elapsed / (30 * DAY)), 'month')
  return ago(Math.floor(elapsed / (365 * DAY)), 'year')
}
