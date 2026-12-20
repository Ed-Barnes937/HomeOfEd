import { useId } from 'react'

import { INK, stroke } from '../ink.ts'
import type { Toy, ToyArtProps } from '../toy.ts'
import styles from './boing.module.scss'

function Barrel({ hot }: { hot: boolean }) {
  return (
    <g data-part="barrel" className={hot ? `${styles.barrel} ${styles.hot}` : styles.barrel}>
      <g transform="rotate(-28 78 90)">
        <rect x="58" y="76" width="96" height="28" rx="12" fill="#45405a" {...stroke()} />
        <rect x="140" y="71" width="18" height="38" rx="6" fill="#5a5474" {...stroke()} />
        <rect x="98" y="76" width="9" height="28" fill="#d9a441" {...stroke(1.6)} />
        <circle cx="58" cy="90" r="10" fill="#5a5474" {...stroke()} />
        <path d="M66 81 H136" stroke="#8d87a8" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </g>
  )
}

function Marble({ hot }: { hot: boolean }) {
  const glass = useId()
  return (
    <g data-part="marble" className={hot ? `${styles.marble} ${styles.hot}` : styles.marble}>
      <defs>
        <radialGradient id={glass} cx=".35" cy=".32" r=".75">
          <stop offset="0" stopColor="#f2fbff" />
          <stop offset=".45" stopColor="#8cc4e6" />
          <stop offset="1" stopColor="#2f5f99" />
        </radialGradient>
      </defs>
      <circle cx="172" cy="113" r="20" fill={`url(#${glass})`} {...stroke()} />
      <path
        d="M158 116 Q166 100 180 108 Q170 112 172 124 Q162 126 158 116Z"
        fill="#e86f3c"
        opacity=".9"
      />
      <path
        d="M176 98 Q186 104 186 116"
        stroke="#f2c230"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="164" cy="103" rx="5" ry="3.4" fill="#fff" transform="rotate(-30 164 103)" />
    </g>
  )
}

function CannonAndMarble({ hot = false }: ToyArtProps) {
  return (
    <>
      <ellipse cx="88" cy="131" rx="58" ry="3" fill={INK} opacity=".12" />
      <path d="M38 124 L58 86 L106 86 L120 124 Z" fill="#b5653b" {...stroke()} />
      <path d="M48 116 L112 116" stroke="#8c4a29" strokeWidth="2" />
      <Barrel hot={hot} />
      <circle cx="80" cy="110" r="22" fill="#d9a441" {...stroke()} />
      <circle cx="80" cy="110" r="15" fill="#b5653b" {...stroke(1.4)} />
      <path
        d="M80 95 V125 M65 110 H95 M69 99 L91 121 M91 99 L69 121"
        stroke="#d9a441"
        strokeWidth="2.4"
      />
      <circle cx="80" cy="110" r="5" fill="#5a5474" {...stroke(1.4)} />
      <circle cx="138" cy="125" r="7" fill="#7fc49a" {...stroke(1.6)} />
      <circle cx="136" cy="122" r="2" fill="#fff" opacity=".8" />
      <Marble hot={hot} />
    </>
  )
}

export const toy: Toy = { size: { width: 200, height: 135 }, Art: CannonAndMarble }
