import styles from './JourneyIcon.module.scss'

export function JourneyIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M22 66 Q36 34 50 50 T78 34" />
      <circle cx="22" cy="66" r="9" />
      <circle cx="50" cy="50" r="9" />
      <circle cx="78" cy="34" r="9" />
    </svg>
  )
}
