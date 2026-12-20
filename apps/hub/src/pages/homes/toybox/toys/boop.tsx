import { INK, stroke } from '../ink.ts'
import type { Toy, ToyArtProps } from '../toy.ts'
import styles from './boop.module.scss'

const PADS = [
  { x: 60, y: 28, rx: 19, ry: 6.5, top: '#e0533f', side: '#a83526' },
  { x: 112, y: 28, rx: 19, ry: 6.5, top: '#f2c230', side: '#b78d17' },
  { x: 52, y: 44, rx: 23, ry: 8, top: '#3f7fd6', side: '#28569a' },
  { x: 120, y: 44, rx: 23, ry: 8, top: '#e77fb0', side: '#b0507f' },
] as const

const SPEAKER_HOLES = [0, 1, 2, 3].flatMap((row) =>
  [0, 1, 2, 3, 4].map((column) => ({ cx: 28 + column * 7, cy: 70 + row * 7 })),
)

interface PadProps {
  pad: (typeof PADS)[number]
  beat: number
  hot: boolean
}

function Pad({ pad: { x, y, rx, ry, top, side }, beat, hot }: PadProps) {
  return (
    <g
      data-part="pad"
      className={hot ? `${styles.pad} ${styles.hot}` : styles.pad}
      style={{ animationDelay: `${beat * 0.3}s` }}
    >
      <ellipse cx={x} cy={y + 2.5} rx={rx} ry={ry} fill={side} {...stroke(1.6)} />
      <ellipse cx={x} cy={y} rx={rx - 1} ry={ry - 1} fill={top} {...stroke(1.6)} />
      <ellipse
        cx={x - rx * 0.35}
        cy={y - ry * 0.3}
        rx={rx * 0.28}
        ry={ry * 0.25}
        fill="#fff"
        opacity=".55"
      />
    </g>
  )
}

function DrumMachine({ hot = false }: ToyArtProps) {
  return (
    <>
      <rect x="22" y="104" width="20" height="10" rx="4" fill={INK} />
      <rect x="130" y="104" width="20" height="10" rx="4" fill={INK} />
      <path
        d="M12 56 L160 56 L160 96 Q160 110 146 110 L26 110 Q12 110 12 96 Z"
        fill="#2f7a74"
        {...stroke()}
      />
      <path
        d="M32 16 L140 16 Q150 16 153 24 L160 56 L12 56 L19 24 Q22 16 32 16 Z"
        fill="#53b2a8"
        {...stroke()}
      />
      {PADS.map((pad, beat) => (
        <Pad key={pad.top} pad={pad} beat={beat} hot={hot} />
      ))}
      <g fill={INK} opacity=".55">
        {SPEAKER_HOLES.map(({ cx, cy }) => (
          <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r="1.8" />
        ))}
      </g>
      <circle cx="118" cy="82" r="10" fill="#f3e2bb" {...stroke(1.8)} />
      <path d="M118 82 L118 74" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <circle cx="143" cy="82" r="7.5" fill="#f3e2bb" {...stroke(1.8)} />
      <path d="M143 82 L148 78" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <rect x="72" y="70" width="28" height="12" rx="6" fill="#f2c230" {...stroke(1.4)} />
      <path d="M18 60 H154" stroke="#fff" strokeOpacity=".25" strokeWidth="2" />
    </>
  )
}

export const toy: Toy = { size: { width: 172, height: 120 }, Art: DrumMachine }
