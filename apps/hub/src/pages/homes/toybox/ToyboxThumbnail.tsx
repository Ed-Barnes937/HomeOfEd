import styles from './ToyboxThumbnail.module.scss'

export function ToyboxThumbnail() {
  return (
    <svg className={styles.thumbnail} viewBox="0 0 120 80" aria-hidden="true">
      <path className={styles.floor} d="M0 70h120" />
      <ellipse className={styles.rug} cx="76" cy="60" rx="38" ry="9" />
      <ellipse className={styles.stitch} cx="76" cy="60" rx="32" ry="6.5" />
      <g transform="rotate(-5 30 50)">
        <path className={styles.lid} d="M12 36 L48 36 L44 26 L16 26 Z" />
        <rect className={styles.box} x="12" y="38" width="36" height="26" rx="2" />
        <rect className={styles.tag} x="23" y="46" width="14" height="8" rx="1.5" />
      </g>
      <path className={styles.arc} d="M44 30 Q58 10 72 40" />
      <g className={styles.toy}>
        <rect
          className={styles.block}
          x="64"
          y="46"
          width="13"
          height="13"
          rx="2"
          transform="rotate(-8 70 52)"
        />
        <circle className={styles.ball} cx="90" cy="54" r="6.5" />
        <path
          className={styles.star}
          d="M100 34l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z"
        />
        <rect
          className={styles.parcel}
          x="76"
          y="28"
          width="11"
          height="9"
          rx="1.5"
          transform="rotate(14 81 32)"
        />
      </g>
    </svg>
  )
}
