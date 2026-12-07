import styles from './ResultScreen.module.scss'

interface ResultScreenProps {
  outcome: 'won' | 'lost'
  hasNext: boolean
  onNext: () => void
  onRetry: () => void
  onJourney: () => void
}

export function ResultScreen({ outcome, hasNext, onNext, onRetry, onJourney }: ResultScreenProps) {
  return (
    <div className={styles.result} data-testid="result-screen">
      {outcome === 'won' && (
        <div className={styles.badge} role="img" aria-label="won">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="44" />
            <path d="M28 52 L44 67 L73 35" />
          </svg>
        </div>
      )}
      <div className={styles.actions}>
        <button type="button" className={styles.journey} aria-label="journey" onClick={onJourney}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path d="M22 66 Q36 34 50 50 T78 34" />
            <circle cx="22" cy="66" r="9" />
            <circle cx="50" cy="50" r="9" />
            <circle cx="78" cy="34" r="9" />
          </svg>
        </button>
        {outcome === 'won' && hasNext && (
          <button type="button" className={styles.next} aria-label="next level" onClick={onNext}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="44" />
              <path d="M30 50 L70 50 M54 32 L72 50 L54 68" />
            </svg>
          </button>
        )}
        {outcome === 'lost' && (
          <button type="button" className={styles.retry} aria-label="retry" onClick={onRetry}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="44" />
              <path d="M72 38 A26 26 0 1 0 76 56" />
              <path d="M74 20 L74 40 L54 40" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
