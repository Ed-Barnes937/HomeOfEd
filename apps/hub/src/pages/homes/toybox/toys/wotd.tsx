import { INK, stroke } from '../ink.ts'
import type { Toy, ToyArtProps } from '../toy.ts'
import styles from './wotd.module.scss'

const WORD = 'susurrus'
const QUESTION = `do you know the meaning of "${WORD}"?`
const SECOND_LINE = QUESTION.indexOf('meaning')

function DeskCalendar({ hot = false }: ToyArtProps) {
  const today = new Date()
  const month = today.toLocaleString('en-GB', { month: 'short' }).toUpperCase()
  return (
    <>
      <path d="M20 34 L100 34 L110 148 L10 148 Z" fill="#cdbd9e" {...stroke()} />
      <rect x="14" y="28" width="92" height="116" rx="4" fill="#efe6d2" {...stroke()} />
      <path d="M17 138 H103 M17 141 H103" stroke={INK} strokeWidth=".8" opacity=".35" />
      <g
        data-calendar-page=""
        data-part="page"
        className={hot ? `${styles.page} ${styles.hot}` : styles.page}
      >
        <rect x="14" y="28" width="92" height="106" rx="4" fill="#fbf7ee" {...stroke()} />
        <path d="M14 32 Q14 28 18 28 H102 Q106 28 106 32 V50 H14Z" fill="#c8443a" {...stroke()} />
        <text
          x="60"
          y="44"
          fill="#fff"
          fontFamily="'Space Grotesk', sans-serif"
          fontWeight="700"
          fontSize="11"
          letterSpacing="2"
          textAnchor="middle"
        >
          {month}
        </text>
        <text
          x="60"
          y="80"
          fill={INK}
          fontFamily="'Instrument Serif', serif"
          fontSize="34"
          textAnchor="middle"
        >
          {today.getDate()}
        </text>
        <text
          y="94"
          fill={INK}
          opacity=".62"
          fontFamily="'Instrument Serif', serif"
          fontStyle="italic"
          fontSize="9.5"
          textAnchor="middle"
        >
          <tspan x="60">{QUESTION.slice(0, SECOND_LINE)}</tspan>
          <tspan x="60" dy="10">
            {QUESTION.slice(SECOND_LINE)}
          </tspan>
        </text>
        <text
          x="60"
          y="122"
          fill="#c07a35"
          fontFamily="'Instrument Serif', serif"
          fontStyle="italic"
          fontSize="15"
          textAnchor="middle"
        >
          {WORD}
        </text>
        <path
          data-part="curl"
          className={hot ? `${styles.curl} ${styles.hot}` : styles.curl}
          d="M106 114 Q96 120 88 134 L102 134 Q106 134 106 130 Z"
          fill="#e6d9be"
          {...stroke(1.4)}
        />
      </g>
      <rect x="33" y="20" width="7" height="15" rx="3.5" fill="#9a958c" {...stroke(1.6)} />
      <rect x="80" y="20" width="7" height="15" rx="3.5" fill="#9a958c" {...stroke(1.6)} />
    </>
  )
}

export const toy: Toy = { size: { width: 120, height: 152 }, Art: DeskCalendar }
