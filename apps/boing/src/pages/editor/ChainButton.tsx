import { ChainIcon } from '../icons.tsx'
import styles from './ChainButton.module.scss'

interface ChainButtonProps {
  readonly linked: boolean
  readonly onToggle: () => void
}

export function ChainButton({ linked, onToggle }: ChainButtonProps) {
  return (
    <button
      type="button"
      aria-label="Mirror link"
      aria-pressed={linked}
      className={styles.chain}
      onClick={onToggle}
    >
      <ChainIcon linked={linked} className={styles.icon} />
    </button>
  )
}
