import type { HomeEntry } from '../pages/homes/homes.ts'

function standIn(id: string, label: string, tint: string): HomeEntry {
  function StandInHome() {
    return <main data-home={id}>{label}</main>
  }
  function StandInThumbnail() {
    return (
      <svg viewBox="0 0 120 80" width="100%" height="100%" aria-hidden="true">
        <rect width="120" height="80" fill={tint} />
      </svg>
    )
  }
  return {
    id,
    label,
    load: () => Promise.resolve({ default: StandInHome }),
    thumbnail: StandInThumbnail,
  }
}

export const FAKE_HOMES: readonly HomeEntry[] = [
  standIn('test-toybox', 'Toy box', '#c07a35'),
  standIn('test-console', 'Console', '#4f7d6f'),
]
