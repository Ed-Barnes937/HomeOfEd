import { useId } from 'react'

import { INK, stroke } from '../ink.ts'
import type { Toy, ToyArtProps } from '../toy.ts'
import styles from './fleet.module.scss'

const HULL = 'M60 8 C84 30 88 80 84 148 L36 148 C32 80 36 30 60 8 Z'

const RIVETS = [
  [44, 46],
  [52, 46],
  [68, 46],
  [76, 46],
  [44, 112],
  [76, 112],
] as const

function Planet() {
  return (
    <g data-part="planet">
      <path
        d="M100 176 Q126 160 152 164"
        stroke="#f2c230"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="126" cy="172" r="16" fill="#e0955f" {...stroke()} />
      <path
        d="M112 166 Q126 162 140 166 M111 176 Q126 172 141 177"
        stroke="#c07a35"
        strokeWidth="2.5"
        fill="none"
      />
      <path
        d="M99 178 Q118 186 153 166"
        stroke="#f2c230"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="120" cy="166" r="3" fill="#fff" opacity=".5" />
    </g>
  )
}

function Ship({ hot }: { hot: boolean }) {
  const hull = useId()
  return (
    <g data-part="ship" className={hot ? `${styles.ship} ${styles.hot}` : styles.ship}>
      <defs>
        <clipPath id={hull}>
          <path d={HULL} />
        </clipPath>
      </defs>
      {hot && (
        <path
          data-part="flame"
          className={styles.flame}
          d="M46 158 Q60 196 74 158 Q60 168 46 158Z"
          fill="#f2a03a"
          {...stroke(1.4)}
        />
      )}
      <path d="M38 108 Q14 128 12 168 L40 152 Z" fill="#d2483d" {...stroke()} />
      <path d="M82 108 Q106 128 108 168 L80 152 Z" fill="#d2483d" {...stroke()} />
      <path d="M43 146 L77 146 L72 160 L48 160 Z" fill="#8d8a86" {...stroke()} />
      <path d={HULL} fill="#efe3cc" />
      <g clipPath={`url(#${hull})`}>
        <rect x="20" y="0" width="80" height="40" fill="#d2483d" />
        <rect x="20" y="118" width="80" height="12" fill="#d2483d" />
        <path
          d="M70 20 Q80 70 76 140"
          stroke="#fff"
          strokeOpacity=".55"
          strokeWidth="5"
          fill="none"
        />
      </g>
      <path d={HULL} fill="none" {...stroke()} />
      <path d="M38 40 H82 M36 118 H84 M36 130 H84" stroke={INK} strokeWidth="1.6" />
      <g fill={INK} opacity=".55">
        {RIVETS.map(([cx, cy]) => (
          <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r="1.3" />
        ))}
      </g>
      <circle cx="60" cy="76" r="16" fill="#c9a35a" {...stroke()} />
      <circle cx="60" cy="76" r="10.5" fill="#5aa0c8" {...stroke(1.6)} />
      <path
        d="M54 72 Q57 68 62 68"
        stroke="#fff"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        opacity=".8"
      />
      <path d="M56 118 L64 118 L64 164 Q60 168 56 164 Z" fill="#b53a31" {...stroke(1.6)} />
    </g>
  )
}

function RocketAndPlanet({ hot = false }: ToyArtProps) {
  return (
    <>
      <Planet />
      <Ship hot={hot} />
    </>
  )
}

export const toy: Toy = { size: { width: 156, height: 196 }, Art: RocketAndPlanet }
