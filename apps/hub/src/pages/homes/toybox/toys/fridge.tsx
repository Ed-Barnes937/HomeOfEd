import { stroke } from '../ink.ts'
import type { Toy, ToyArtProps } from '../toy.ts'
import styles from './fridge.module.scss'

interface MagnetProps {
  letter: string
  x: number
  y: number
  tilt: number
  face: string
  shade: string
  order: number
  hot: boolean
}

function Magnet({ letter, x, y, tilt, face, shade, order, hot }: MagnetProps) {
  return (
    <g
      data-magnet=""
      data-part="magnet"
      className={hot ? `${styles.magnet} ${styles.hot}` : styles.magnet}
      style={{ animationDelay: `${order * 0.1}s` }}
    >
      <g transform={`rotate(${tilt} ${x + 20} ${y})`}>
        <text x={x + 3} y={y + 4} fill={shade} {...stroke()} paintOrder="stroke">
          {letter}
        </text>
        <text x={x} y={y} fill={face} {...stroke()} paintOrder="stroke">
          {letter}
        </text>
        <path
          d={`M${x + 8} ${y - 40} q6 -6 12 -4`}
          stroke="#fff"
          strokeOpacity=".6"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </g>
  )
}

function Magnets({ hot = false }: ToyArtProps) {
  return (
    <g
      fontFamily="'Arial Rounded MT Bold', 'Nunito', 'Space Grotesk', sans-serif"
      fontWeight="800"
      fontSize="74"
    >
      <Magnet
        order={0}
        hot={hot}
        letter="B"
        x={8}
        y={100}
        tilt={-4}
        face="#f2c230"
        shade="#b78d17"
      />
      <Magnet
        order={1}
        hot={hot}
        letter="a"
        x={60}
        y={102}
        tilt={9}
        face="#e0433a"
        shade="#a12b24"
      />
      <Magnet
        order={2}
        hot={hot}
        letter="c"
        x={112}
        y={100}
        tilt={-10}
        face="#3a7bd5"
        shade="#24539a"
      />
    </g>
  )
}

export const toy: Toy = { size: { width: 176, height: 112 }, Art: Magnets }
