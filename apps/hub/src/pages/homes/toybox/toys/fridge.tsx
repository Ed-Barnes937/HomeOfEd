import { stroke } from '../ink.ts'
import type { Toy } from '../toy.ts'
import styles from './fridge.module.scss'

interface MagnetProps {
  letter: string
  x: number
  y: number
  tilt: number
  face: string
  shade: string
  className?: string
}

function Magnet({ letter, x, y, tilt, face, shade, className }: MagnetProps) {
  return (
    <g data-magnet="" className={`${styles.magnet} ${className ?? ''}`}>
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

function Magnets() {
  return (
    <g
      fontFamily="'Arial Rounded MT Bold', 'Nunito', 'Space Grotesk', sans-serif"
      fontWeight="800"
      fontSize="74"
    >
      <Magnet letter="B" x={8} y={100} tilt={-4} face="#f2c230" shade="#b78d17" />
      <Magnet
        letter="a"
        x={60}
        y={102}
        tilt={9}
        face="#e0433a"
        shade="#a12b24"
        className={styles.m2}
      />
      <Magnet
        letter="c"
        x={112}
        y={100}
        tilt={-10}
        face="#3a7bd5"
        shade="#24539a"
        className={styles.m3}
      />
    </g>
  )
}

export const toy: Toy = { size: { width: 176, height: 112 }, Art: Magnets }
