import { useId } from 'react'

import { INK, stroke } from '../ink.ts'
import type { Toy, ToyArtProps } from '../toy.ts'
import styles from './karesansui.module.scss'

const FURROWS =
  'M10 34 Q88 26 170 34 M10 41 Q88 33 170 41 M10 48 Q88 40 170 48 M10 55 Q88 47 170 55 M10 62 Q88 54 170 62 M10 69 Q88 61 170 69 M10 76 Q88 68 170 76'

function Rake({ hot }: { hot: boolean }) {
  return (
    <g data-part="rake" className={hot ? `${styles.rake} ${styles.hot}` : styles.rake}>
      <line x1="124" y1="98" x2="186" y2="64" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <line
        x1="124"
        y1="98"
        x2="186"
        y2="64"
        stroke="#c8945a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M114 88 L132 108" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M114 88 L132 108" stroke="#c8945a" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M114 88 l-5 3 M118 93 l-5 3 M122 97 l-5 3 M126 102 l-5 3 M130 106 l-5 3"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  )
}

function SandTray({ hot = false }: ToyArtProps) {
  const sand = useId()
  const furrows = useId()
  return (
    <>
      <defs>
        <clipPath id={sand}>
          <ellipse cx="88" cy="56" rx="70" ry="27" />
        </clipPath>
        <mask id={furrows}>
          <rect width="200" height="120" fill="#fff" />
          <ellipse cx="114" cy="52" rx="42" ry="17" fill="#000" />
          <ellipse cx="54" cy="62" rx="18" ry="8" fill="#000" />
        </mask>
      </defs>
      <ellipse cx="88" cy="66" rx="80" ry="34" fill="#7d5433" {...stroke()} />
      <ellipse cx="88" cy="56" rx="80" ry="34" fill="#a8774a" {...stroke()} />
      <ellipse cx="88" cy="56" rx="70" ry="27" fill="#ece0c4" {...stroke(1.4)} />
      <g clipPath={`url(#${sand})`} fill="none" stroke="#c9b48b" strokeWidth="1.5">
        <g mask={`url(#${furrows})`}>
          <path d={FURROWS} />
        </g>
        <g data-part="ring" className={hot ? `${styles.ring} ${styles.hot}` : styles.ring}>
          <ellipse cx="114" cy="52" rx="18" ry="7.5" />
          <ellipse cx="114" cy="52" rx="27" ry="11" />
          <ellipse cx="114" cy="52" rx="36" ry="14.5" />
        </g>
        <ellipse cx="54" cy="62" rx="9" ry="4" />
        <ellipse cx="54" cy="62" rx="15" ry="6.5" />
      </g>
      <g data-stone="">
        <path
          d="M104 50 Q107 40 116 42 Q126 45 123 54 Q115 60 107 57 Q101 55 104 50Z"
          fill="#6f6a63"
          {...stroke(1.6)}
        />
        <path
          d="M108 45 Q114 42 119 45"
          stroke="#9a948b"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M110 44 Q113 40 117 42 Q114 45 110 44Z" fill="#7fa55e" />
      </g>
      <path
        data-stone=""
        d="M49 61 Q51 56 56 57 Q60 59 58 63 Q53 65 49 61Z"
        fill="#8a847b"
        {...stroke(1.3)}
      />
      <Rake hot={hot} />
    </>
  )
}

export const toy: Toy = { size: { width: 192, height: 112 }, Art: SandTray }
