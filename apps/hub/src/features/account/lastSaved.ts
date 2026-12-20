import type { SaveSummaryOutput } from '@hoe/accounts'

import { timeAgo } from './timeAgo.ts'

/** How long ago, in the coarsest unit that still reads naturally. */
export function savedAgo(updatedAt: number, now: number): string {
  return `saved ${timeAgo(updatedAt, now)}`
}

/** One line per app this account has saved in, such as "boop: saved 2 days ago". */
export function lastSavedLines(
  summary: SaveSummaryOutput,
  accountId: string,
  now: number,
): { appId: string; text: string }[] {
  return summary
    .filter((entry) => entry.accountId === accountId)
    .map((entry) => ({
      appId: entry.appId,
      text: `${entry.appId}: ${savedAgo(entry.updatedAt, now)}`,
    }))
}
