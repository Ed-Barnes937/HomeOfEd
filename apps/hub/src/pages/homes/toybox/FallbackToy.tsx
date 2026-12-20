import { INK, stroke } from './ink.ts'
import type { Toy, ToyArtProps } from './toy.ts'

const PAINTS = [
  { front: '#e0955f', top: '#eeb889', side: '#c07a35' },
  { front: '#5fa898', top: '#86c3b5', side: '#2f7266' },
  { front: '#e88a95', top: '#f2adb5', side: '#b85563' },
  { front: '#6f9fd8', top: '#98bce6', side: '#3f6fae' },
  { front: '#f2c230', top: '#f7d872', side: '#b78d17' },
] as const

function paintFor(id: string) {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return PAINTS[hash % PAINTS.length]!
}

function LetterBlock({ app }: ToyArtProps) {
  const paint = paintFor(app.id)
  const letter = app.name.trim().charAt(0).toUpperCase()
  return (
    <g data-fallback-toy="">
      <path d="M14 42 L38 22 L120 22 L96 42 Z" fill={paint.top} {...stroke()} />
      <path d="M96 42 L120 22 L120 104 L96 124 Z" fill={paint.side} {...stroke()} />
      <rect x="14" y="42" width="82" height="82" rx="3" fill={paint.front} {...stroke()} />
      <rect
        x="22"
        y="50"
        width="66"
        height="66"
        rx="2"
        fill="none"
        {...stroke(1.4)}
        opacity=".55"
      />
      <path
        d="M18 46 H92"
        stroke="#fff"
        strokeOpacity=".45"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text
        x="58"
        y="102"
        textAnchor="middle"
        fontFamily="'Space Grotesk', sans-serif"
        fontWeight="700"
        fontSize="50"
        fill="#fbf3e2"
        paintOrder="stroke"
        {...stroke(3)}
      >
        {letter}
      </text>
      <path
        d="M68 25 l2 4.5 5 .6 -3.7 3.4 1 4.9 -4.3 -2.5 -4.3 2.5 1 -4.9 -3.7 -3.4 5 -.6z"
        fill="#f2c230"
        {...stroke(1.3)}
      />
      <circle cx="108" cy="72" r="6" fill={paint.top} stroke={INK} strokeWidth="1.4" />
    </g>
  )
}

export const fallbackToy: Toy = { size: { width: 132, height: 132 }, Art: LetterBlock }
