import { useId } from 'react'

import { INK, stroke } from '../ink.ts'
import type { Toy, ToyArtProps } from '../toy.ts'
import styles from './armoury.module.scss'

const FLASK =
  'M56 40 L56 74 Q22 86 22 120 Q22 158 48 166 L96 166 Q118 158 118 120 Q118 86 84 74 L84 40 Z'

function Spark() {
  return (
    <g data-part="spark" className={styles.spark} fill="#f2c230">
      <path d="M128 10 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
      <path d="M84 6 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" />
      <path d="M134 40 l1.4 3.5 3.5 1.4 -3.5 1.4 -1.4 3.5 -1.4 -3.5 -3.5 -1.4 3.5 -1.4z" />
    </g>
  )
}

function Wand({ hot }: { hot: boolean }) {
  return (
    <g data-part="wand" className={hot ? `${styles.wand} ${styles.hot}` : styles.wand}>
      <line
        x1="138"
        y1="172"
        x2="106"
        y2="32"
        stroke={INK}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <line
        x1="138"
        y1="172"
        x2="106"
        y2="32"
        stroke="#8a5530"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M130 140 L141 138 M131 146 L142 144 M132 152 L143 150 M134 158 L144 156"
        stroke="#d9a441"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M105 12 L109 23 L120 24 L111 31 L114 42 L105 35 L96 42 L99 31 L90 24 L101 23 Z"
        fill="#f2c230"
        {...stroke(1.8)}
      />
      {hot && <Spark />}
    </g>
  )
}

function Potion({ hot }: { hot: boolean }) {
  const flask = useId()
  const liquid = useId()
  return (
    <g data-part="potion" className={hot ? `${styles.potion} ${styles.hot}` : styles.potion}>
      <defs>
        <clipPath id={flask}>
          <path d={FLASK} />
        </clipPath>
        <linearGradient id={liquid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c58aea" />
          <stop offset="1" stopColor="#5d2f9e" />
        </linearGradient>
      </defs>
      <path d={FLASK} fill="#e9f1ef" fillOpacity=".7" />
      <g clipPath={`url(#${flask})`}>
        <path d="M0 106 Q22 98 44 106 T88 104 T140 104 V180 H0 Z" fill={`url(#${liquid})`} />
        <circle cx="54" cy="130" r="4" fill="#fff" opacity=".45" />
        <circle cx="66" cy="118" r="2.5" fill="#fff" opacity=".5" />
        <circle cx="82" cy="140" r="3" fill="#fff" opacity=".4" />
      </g>
      <path d={FLASK} fill="none" {...stroke()} />
      <path
        d="M34 112 Q34 96 48 88"
        stroke="#fff"
        strokeOpacity=".8"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="51" y="36" width="38" height="9" rx="3" fill="#e9f1ef" {...stroke()} />
      <path d="M54 14 L86 14 L84 38 L56 38 Z" fill="#c79a62" {...stroke()} />
      <g fill="#8e6638">
        <circle cx="63" cy="22" r="1.3" />
        <circle cx="76" cy="27" r="1.3" />
        <circle cx="68" cy="32" r="1.1" />
      </g>
      <path d="M84 52 Q98 58 96 72" stroke="#c8443a" strokeWidth="1.6" fill="none" />
      <g transform="rotate(14 96 80)">
        <rect x="88" y="72" width="18" height="22" rx="2" fill="#f6efe0" {...stroke(1.4)} />
        <path d="M92 80 H102 M92 85 H100" stroke={INK} strokeWidth="1" opacity=".5" />
      </g>
    </g>
  )
}

function PotionAndWand({ hot = false }: ToyArtProps) {
  return (
    <>
      <Wand hot={hot} />
      <Potion hot={hot} />
    </>
  )
}

export const toy: Toy = { size: { width: 150, height: 178 }, Art: PotionAndWand }
