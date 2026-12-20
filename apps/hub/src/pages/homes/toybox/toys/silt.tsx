import { useId } from 'react'

import { INK, stroke } from '../ink.ts'
import type { Toy, ToyArtProps } from '../toy.ts'
import styles from './silt.module.scss'

const JAR =
  'M26 34 Q14 40 14 60 L14 148 Q14 162 30 162 L90 162 Q106 162 106 148 L106 60 Q106 40 94 34 Z'
const INSIDE =
  'M28 38 Q17 44 17 62 L17 147 Q17 159 31 159 L89 159 Q103 159 103 147 L103 62 Q103 44 92 38 Z'

const LAYERS = [
  { d: 'M0 94 Q20 88 46 93 T96 92 T130 94 V170 H0Z', fill: '#e3b04f' },
  { d: 'M0 108 Q24 103 48 109 T98 106 T130 108 V170 H0Z', fill: '#8fa77a' },
  { d: 'M0 120 Q34 126 62 118 T124 121 V170 H0Z', fill: '#efdcae' },
  { d: 'M0 133 Q26 128 56 134 T124 130 V170 H0Z', fill: '#c8693f' },
  { d: 'M0 147 Q30 143 62 148 T124 145 V170 H0Z', fill: '#7a5a3a' },
] as const

const GRAINS = [
  [30, 100],
  [74, 99],
  [52, 126],
  [85, 139],
  [38, 152],
  [66, 113],
] as const

function SandJar({ hot }: ToyArtProps) {
  const inside = useId()
  return (
    <g data-part="jar" className={hot ? `${styles.jar} ${styles.hot}` : styles.jar}>
      <defs>
        <clipPath id={inside}>
          <path d={INSIDE} />
        </clipPath>
      </defs>
      <path d={JAR} fill="#e6f0ee" fillOpacity=".55" />
      <g clipPath={`url(#${inside})`}>
        {LAYERS.map(({ d, fill }) => (
          <path key={fill} d={d} fill={fill} />
        ))}
        <g fill={INK} opacity=".25">
          {GRAINS.map(([cx, cy]) => (
            <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r=".9" />
          ))}
        </g>
        <path d="M60 92 Q58 82 61 72" stroke="#4f7d6f" strokeWidth="2" fill="none" />
        <path d="M61 78 Q70 70 75 74 Q69 82 61 78Z" fill="#6fae7f" {...stroke(1.2)} />
        <path d="M60 84 Q51 78 47 82 Q53 89 60 84Z" fill="#6fae7f" {...stroke(1.2)} />
        <circle cx="40" cy="72" r="2.2" fill="#9cc3d6" />
        <circle cx="82" cy="64" r="1.6" fill="#9cc3d6" />
      </g>
      <path d={JAR} fill="none" {...stroke()} />
      <path
        d="M23 64 Q21 100 23 142"
        stroke="#fff"
        strokeOpacity=".75"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M95 70 Q97 90 96 104"
        stroke="#fff"
        strokeOpacity=".4"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="26" y="26" width="68" height="12" rx="3" fill="#dbe7e4" {...stroke()} />
      <rect x="20" y="8" width="80" height="20" rx="5" fill="#c9a35a" {...stroke()} />
      <path
        d="M30 11 V25 M38 11 V25 M46 11 V25 M54 11 V25 M62 11 V25 M70 11 V25 M78 11 V25 M86 11 V25 M94 11 V25"
        stroke="#9c7a38"
        strokeWidth="1.4"
      />
      <path d="M24 12 H96" stroke="#f1d79a" strokeWidth="2" strokeLinecap="round" />
    </g>
  )
}

export const toy: Toy = { size: { width: 120, height: 170 }, Art: SandJar }
