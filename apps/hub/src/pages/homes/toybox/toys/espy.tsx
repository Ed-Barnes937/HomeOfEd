import { useId } from 'react'

import { Eye } from '../Eyes.tsx'
import { INK, stroke } from '../ink.ts'
import type { Toy, ToyArtProps } from '../toy.ts'
import styles from './espy.module.scss'

const BOTTLE =
  'M50 30 L80 30 L80 46 Q108 50 110 70 L110 120 Q110 134 96 134 L34 134 Q20 134 20 120 L20 70 Q22 50 50 46 Z'

function InkBottle({ hot = false }: ToyArtProps) {
  const clip = useId()
  const eye = hot ? `${styles.eye} ${styles.hot}` : styles.eye
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <path d={BOTTLE} />
        </clipPath>
      </defs>
      <g className={styles.blot}>
        <path
          d="M92 134 Q96 122 110 126 Q122 118 130 126 Q138 134 128 138 Q110 142 96 139 Q90 138 92 134Z"
          fill="#20244a"
          {...stroke(1.6)}
        />
        <Eye
          cx={108}
          cy={128}
          r={3.6}
          pupil={1.6}
          rest={{ x: 0.5, y: 0.5 }}
          strokeWidth={1}
          className={eye}
        />
        <Eye
          cx={118}
          cy={127}
          r={3.6}
          pupil={1.6}
          rest={{ x: 0.5, y: 0.5 }}
          strokeWidth={1}
          className={eye}
        />
      </g>
      <g>
        <path d={BOTTLE} fill="#cfd9e6" fillOpacity=".55" />
        <g clipPath={`url(#${clip})`}>
          <path d="M0 62 Q30 56 60 62 T130 60 V140 H0Z" fill="#232850" />
          <path d="M26 70 Q40 66 52 70" stroke="#4a55a0" strokeWidth="2" fill="none" opacity=".7" />
        </g>
        <path d={BOTTLE} fill="none" {...stroke()} />
        <path
          d="M27 72 Q25 96 27 118"
          stroke="#fff"
          strokeOpacity=".5"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="44" y="12" width="42" height="21" rx="4" fill="#2a2a33" {...stroke()} />
        <path
          d="M51 15 V30 M58 15 V30 M65 15 V30 M72 15 V30 M79 15 V30"
          stroke="#4b4b58"
          strokeWidth="1.4"
        />
        <path
          d="M80 36 Q84 44 82 54 Q81 60 84 62"
          stroke="#20244a"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="32" y="104" width="66" height="22" rx="3" fill="#f3ead8" {...stroke(1.6)} />
        <text
          x="65"
          y="120"
          fontFamily="'Instrument Serif', serif"
          fontStyle="italic"
          fontSize="15"
          fill={INK}
          textAnchor="middle"
        >
          ink
        </text>
        <Eye cx={50} cy={82} r={13} pupil={6} rest={{ x: 2, y: 2 }} className={eye} />
        <Eye cx={81} cy={80} r={14} pupil={6.5} rest={{ x: 2, y: 2 }} className={eye} />
      </g>
    </>
  )
}

export const toy: Toy = { size: { width: 140, height: 142 }, Art: InkBottle }
