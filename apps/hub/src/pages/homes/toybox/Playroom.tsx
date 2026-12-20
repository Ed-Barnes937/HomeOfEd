import { type CSSProperties, useId } from 'react'

import { BOARD_ENDS } from './floorboards.ts'
import type { Box } from './layout.ts'
import type { Scene } from './scene.ts'
import styles from './Playroom.module.scss'

const INK = '#3a2e27'
const RUG_WORDS = 'a quiet corner, full of little ideas * a quiet corner, full of little ideas *'

function boxAt({ x, y, width, height }: Box): CSSProperties {
  return { left: x, top: y, width, height }
}

function Rug({ scene }: { scene: Scene }) {
  const ring = useId()
  const { x, y, diameter } = scene.rug
  return (
    <div
      className={styles.rug}
      data-scene="rug"
      style={boxAt({ x: x - diameter / 2, y: y - diameter / 2, width: diameter, height: diameter })}
    >
      <svg className={styles.stitch} viewBox="0 0 600 600" data-scene="stitch">
        <defs>
          <path id={ring} d="M300 300 m-262 0 a262 262 0 1 1 524 0 a262 262 0 1 1 -524 0" />
        </defs>
        <circle cx="300" cy="300" r="286" strokeWidth="2.5" strokeDasharray="7 6" opacity=".8" />
        <circle cx="300" cy="300" r="236" strokeWidth="2" strokeDasharray="5 6" opacity=".5" />
        <text dy="9">
          <textPath href={`#${ring}`}>{RUG_WORDS}</textPath>
        </text>
      </svg>
    </div>
  )
}

function BoxBack({ scene }: { scene: Scene }) {
  const inside = useId()
  const lid = useId()
  return (
    <svg
      className={`${styles.box} ${styles.back}`}
      viewBox="0 0 380 300"
      style={{ ...boxAt(scene.boxArt), rotate: `${scene.boxArt.rotation}deg` }}
      data-toy-box="back"
    >
      <defs>
        <linearGradient id={inside} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1d14" />
          <stop offset="1" stopColor="#5a3d27" />
        </linearGradient>
        <linearGradient id={lid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2b585" />
          <stop offset="1" stopColor="#c9925d" />
        </linearGradient>
      </defs>
      <g stroke={INK} strokeLinejoin="round">
        <path d="M40 100 L340 100 L322 12 L58 12 Z" fill="#35675e" strokeWidth="2.5" />
        <path d="M52 94 L328 94 L314 22 L66 22 Z" fill={`url(#${lid})`} strokeWidth="2" />
      </g>
      <path
        d="M86 30 H300 M82 46 H304 M78 62 H310 M74 78 H316"
        stroke="rgba(110,70,35,0.25)"
        strokeWidth="1.5"
      />
      <g strokeWidth="1.5" stroke={INK} strokeLinejoin="round">
        <path
          transform="translate(110 54) rotate(-12)"
          d="M0 -14 L4 -4 L15 -4 L6 3 L9 14 L0 7 L-9 14 L-6 3 L-15 -4 L-4 -4 Z"
          fill="#f2c230"
        />
        <rect
          transform="translate(262 60) rotate(10)"
          x="-26"
          y="-12"
          width="52"
          height="24"
          rx="4"
          fill="#fbf3e2"
        />
        <circle cx="200" cy="40" r="8" fill="#e77fb0" />
        <circle cx="214" cy="48" r="5" fill="#5fa898" />
      </g>
      <rect
        x="28"
        y="98"
        width="324"
        height="84"
        rx="6"
        fill="#4a8478"
        stroke={INK}
        strokeWidth="2.5"
      />
      <rect x="42" y="108" width="296" height="62" rx="3" fill={`url(#${inside})`} />
      <path d="M42 112 H338" stroke="rgba(0,0,0,0.4)" strokeWidth="5" />
      <g fill="#9a958c" stroke={INK} strokeWidth="1.5">
        <rect x="96" y="96" width="14" height="10" rx="2" />
        <rect x="270" y="96" width="14" height="10" rx="2" />
      </g>
    </svg>
  )
}

function BoxFront({ scene }: { scene: Scene }) {
  return (
    <svg
      className={`${styles.box} ${styles.front}`}
      viewBox="0 0 380 300"
      style={{ ...boxAt(scene.boxArt), rotate: `${scene.boxArt.rotation}deg` }}
      data-toy-box="front"
    >
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M28 168 H352 V182 H28 Z" fill="#4a8478" />
        <rect x="28" y="180" width="324" height="104" rx="6" fill="#35675e" />
      </g>
      <path d="M30 214 H350 M30 250 H350" stroke="rgba(0,0,0,0.18)" strokeWidth="2" />
      <path d="M28 186 H352" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
      <path
        d="M28 196 V180 H44 M352 196 V180 H336 M28 268 V284 H44 M352 268 V284 H336"
        fill="none"
        stroke="#c9a35a"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <text className={styles.wordmark} x="190" y="254" textAnchor="middle">
        home <tspan className={styles.of}>of</tspan> ed
      </text>
      <g fill="#f2c27a" opacity=".85">
        <path d="M62 220 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" />
        <path d="M318 240 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4z" />
      </g>
      <path
        d="M110 268 Q190 276 270 268"
        stroke="#f2c27a"
        strokeWidth="2"
        fill="none"
        strokeDasharray="5 5"
        opacity=".6"
      />
    </svg>
  )
}

export function Playroom({ scene }: { scene: Scene }) {
  return (
    <div className={styles.playroom} aria-hidden="true">
      <div className={styles.floor} data-scene="floor">
        <div className={styles.boardEnds} style={{ backgroundImage: BOARD_ENDS }} />
      </div>
      <div className={styles.sun} style={boxAt(scene.sun)} />
      <Rug scene={scene} />
      <BoxBack scene={scene} />
      <BoxFront scene={scene} />
    </div>
  )
}
