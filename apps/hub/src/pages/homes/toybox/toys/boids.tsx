import { INK, stroke } from '../ink.ts'
import type { Toy, ToyArtProps } from '../toy.ts'
import styles from './boids.module.scss'

interface BirdProps {
  x: number
  y: number
  top: number
  body: string
  shade: string
  className: string | undefined
  hot: boolean
}

function Bird({ x, y, top, body, shade, className, hot }: BirdProps) {
  return (
    <g
      data-bird=""
      data-part="bird"
      className={[styles.bird, className, hot && styles.hot].filter(Boolean).join(' ')}
      style={{ transformOrigin: `${x}px ${top}px` }}
    >
      <line x1={x} y1={top} x2={x} y2={y - 6} stroke={INK} strokeWidth="1" opacity=".7" />
      <g transform={`translate(${x} ${y})`}>
        <path d="M-6 -2 L7 -22 L8 -1 Z" fill={shade} {...stroke(1.4)} />
        <path d="M-22 2 L-4 -4 L14 -2 L23 -11 L20 3 L3 7 Z" fill={body} {...stroke(1.6)} />
        <path d="M-4 -4 L3 7" stroke={INK} strokeWidth=".8" opacity=".5" />
        <path
          data-part="wing"
          className={hot ? `${styles.wing} ${styles.hot}` : styles.wing}
          d="M-2 -1 L-12 -19 L7 -2 Z"
          fill={body}
          {...stroke(1.4)}
        />
        <circle cx="16" cy="-4" r="1" fill={INK} />
      </g>
    </g>
  )
}

function Mobile({ hot = false }: ToyArtProps) {
  return (
    <svg viewBox="0 0 175 192" width="161" height="177" overflow="visible">
      <path d="M8 186 Q8 176 18 176 L40 176 Q50 176 50 186 Z" fill="#b5803f" {...stroke()} />
      <rect x="25" y="26" width="8" height="152" rx="2" fill="#c8945a" {...stroke()} />
      <path
        d="M29 26 Q94 8 166 24"
        stroke={INK}
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M29 26 Q94 8 166 24"
        stroke="#c8945a"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="29" cy="22" r="6" fill="#d9a441" {...stroke()} />
      <Bird x={72} y={72} top={17} body="#e0955f" shade="#c07a35" className={styles.b1} hot={hot} />
      <Bird
        x={114}
        y={118}
        top={16}
        body="#5fa898"
        shade="#2f7266"
        className={styles.b2}
        hot={hot}
      />
      <Bird
        x={154}
        y={64}
        top={22}
        body="#e88a95"
        shade="#b85563"
        className={styles.b3}
        hot={hot}
      />
      <Bird
        x={94}
        y={150}
        top={16}
        body="#f3e2bb"
        shade="#d6bd85"
        className={styles.b4}
        hot={hot}
      />
    </svg>
  )
}

export const toy: Toy = { size: { width: 161, height: 177 }, Art: Mobile }
