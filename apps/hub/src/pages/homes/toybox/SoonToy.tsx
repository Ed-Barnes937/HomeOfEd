import { stroke } from './ink.ts'
import styles from './SoonToy.module.scss'
import type { Toy, ToyArtProps } from './toy.ts'

function WrappedParcel({ hot = false }: ToyArtProps) {
  return (
    <g
      data-soon-toy=""
      data-part="parcel"
      className={hot ? `${styles.parcel} ${styles.hot}` : styles.parcel}
    >
      <path d="M22 40 L92 40 L118 24 L48 24 Z" fill="#dcb787" {...stroke()} />
      <rect x="22" y="40" width="70" height="68" fill="#c79e6c" {...stroke()} />
      <path d="M92 40 L118 24 L118 92 L92 108 Z" fill="#a8804f" {...stroke()} />
      <path
        d="M57 40 V108 M22 74 H92 M92 74 L118 58 M57 40 L83 24 M35 32 L105 32"
        stroke="#7d5c32"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
      <rect
        x="66"
        y="50"
        width="18"
        height="14"
        fill="#efe6d2"
        {...stroke(1.2)}
        strokeDasharray="2 1.5"
      />
      <path
        d="M70 31 Q58 14 52 24 Q56 32 70 31 Z M70 31 Q84 12 90 22 Q86 31 70 31 Z"
        fill="#c8443a"
        {...stroke(1.6)}
      />
      <path
        d="M70 31 Q66 40 62 44 M70 31 Q76 40 80 43"
        stroke="#c8443a"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="70" cy="31" r="3.5" fill="#a83526" {...stroke(1.2)} />
      <path d="M22 74 Q14 80 12 86" stroke="#7d5c32" strokeWidth="1.4" fill="none" />
      <g transform="rotate(-14 10 96)">
        <path d="M-4 86 L22 86 L28 95 L22 104 L-4 104 Z" fill="#f6efe0" {...stroke(1.4)} />
        <circle cx="21" cy="95" r="1.8" fill="none" {...stroke(1)} />
        <text
          x="9"
          y="99"
          fontFamily="Caveat, cursive"
          fontWeight="700"
          fontSize="13"
          fill="#c07a35"
          textAnchor="middle"
        >
          soon
        </text>
      </g>
      {hot && (
        <text
          data-part="question"
          className={styles.question}
          x="122"
          y="18"
          fontFamily="Caveat, cursive"
          fontWeight="700"
          fontSize="22"
          fill="#c07a35"
        >
          ?
        </text>
      )}
    </g>
  )
}

export const soonToy: Toy = { size: { width: 150, height: 122 }, Art: WrappedParcel }
