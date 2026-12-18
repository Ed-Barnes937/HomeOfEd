import { type Ranking } from '../engine/index.ts'

export function winnerOf(ranking: Ranking): number | null {
  const [first] = ranking
  return first?.length === 1 ? first[0]! : null
}
