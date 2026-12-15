import { type SideColours } from '../themes/index.ts'
import { CrownIcon } from './icons.tsx'
import styles from './MatchResult.module.scss'

const SIDE_NAMES = ['Left', 'Right']

interface MatchResultProps {
  readonly winner: number | null
  readonly sides: SideColours
}

export function MatchResult({ winner, sides }: MatchResultProps) {
  const won = winner !== null
  return (
    <div
      data-testid="match-result"
      role="img"
      aria-label={won ? `${SIDE_NAMES[winner]} side wins` : 'A tie'}
      className={won ? styles.result : `${styles.result} ${styles.tie}`}
      style={won ? { color: sides[winner] } : undefined}
    >
      <CrownIcon data-testid="result-mark" className={styles.mark} />
    </div>
  )
}
