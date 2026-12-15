import { SpeakerIcon } from './icons.tsx'
import styles from './SpeakerButton.module.scss'

interface SpeakerButtonProps {
  readonly muted: boolean
  readonly onToggle: () => void
}

export function SpeakerButton({ muted, onToggle }: SpeakerButtonProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-label="Sound"
      aria-checked={!muted}
      className={styles.button}
      onClick={onToggle}
    >
      <SpeakerIcon muted={muted} className={styles.icon} />
    </button>
  )
}
