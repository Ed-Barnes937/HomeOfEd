import styles from './MuteButton.module.scss'

interface MuteButtonProps {
  muted: boolean
  onToggle: () => void
}

export function MuteButton({ muted, onToggle }: MuteButtonProps) {
  return (
    <button
      type="button"
      className={styles.mute}
      aria-label="mute"
      aria-pressed={muted}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path className={styles.speaker} d="M4 9 H8 L13 5 V19 L8 15 H4 Z" />
        {muted ? (
          <path className={styles.cross} d="M16 9 L22 15 M22 9 L16 15" />
        ) : (
          <path className={styles.waves} d="M16 9 Q19 12 16 15 M18.5 6.5 Q24 12 18.5 17.5" />
        )}
      </svg>
    </button>
  )
}
