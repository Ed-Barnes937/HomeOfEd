import styles from './SandboxThumbnail.module.scss'

export function SandboxThumbnail() {
  return (
    <svg className={styles.thumbnail} viewBox="0 0 120 80" aria-hidden="true">
      <path className={styles.ink} d="M54 10h12l-4 5v3h-4v-3z" />
      <path className={styles.sand} d="M60 20v12M48 40l12-8 12 8z" />
      <text className={styles.ink} x="60" y="50" textAnchor="middle">
        home
        <tspan className={styles.serif}> of </tspan>
        ed
      </text>
      <circle className={styles.planet} cx="18" cy="20" r="6" />
      <circle className={styles.moon} cx="30" cy="14" r="3.5" />
      <g className={styles.ink}>
        <path d="M86 16l6 2-6 2 1.5-2z" />
        <path d="M94 22l6 2-6 2 1.5-2z" />
        <path d="M84 26l6 2-6 2 1.5-2z" />
      </g>
      <circle className={styles.soon} cx="104" cy="56" r="7" />
      <rect className={styles.magnet} x="16" y="56" width="10" height="10" rx="2" />
      <rect className={styles.magnetAlt} x="28" y="54" width="10" height="10" rx="2" />
      <path className={styles.floor} d="M0 70h120" />
    </svg>
  )
}
