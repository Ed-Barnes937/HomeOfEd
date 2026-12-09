import { useEffect, useRef, type ReactNode } from 'react'

import { JourneyIcon } from '../board/JourneyIcon.tsx'
import { foeStrengths } from '../game/foePresets.ts'
import type { Cut, ReadoutForm } from '../game/game.ts'
import { mapSizes } from '../game/mapGenerator.ts'
import type { Theme } from '../themes/theme.ts'
import { CHALLENGE_WINS, type Challenge } from './challenge.ts'
import { cuts, readoutForms, type SandboxSettings } from './sandboxSave.ts'
import styles from './SandboxScreen.module.scss'

interface SandboxScreenProps {
  theme: Theme
  settings: SandboxSettings
  challenge: Challenge
  onChoose: (change: Partial<SandboxSettings>) => void
  onPlay: () => void
  onJourney: () => void
}

export function SandboxScreen({
  theme,
  settings,
  challenge,
  onChoose,
  onPlay,
  onJourney,
}: SandboxScreenProps) {
  return (
    <div className={styles.sandbox} data-testid="sandbox-screen">
      <div className={styles.streak}>
        <ShipIcons theme={theme} count={foeStrengths.length} colour={theme.colours.foe} />
        <div className={styles.pips} role="img" aria-label={`streak ${challenge.streak}`}>
          {Array.from({ length: CHALLENGE_WINS }, (_, i) => (
            <span key={i} className={i < challenge.streak ? styles.won : undefined} />
          ))}
        </div>
        <div
          className={challenge.met ? styles.met : styles.mark}
          role="img"
          aria-label={challenge.met ? 'challenge met' : 'challenge'}
        >
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path d="M18 74 L12 30 L34 50 L50 22 L66 50 L88 30 L82 74 Z" />
          </svg>
        </div>
      </div>

      <div className={styles.row}>
        {cuts.map((cut) => (
          <Option
            key={cut}
            label={`cut ${cut}`}
            pressed={settings.cut === cut}
            onClick={() => onChoose({ cut })}
          >
            <PieIcon cut={cut} />
          </Option>
        ))}
      </div>

      <div className={styles.row}>
        {readoutForms.map((readout) => (
          <Option
            key={readout}
            label={`readout ${readout}`}
            pressed={settings.readout === readout}
            onClick={() => onChoose({ readout })}
          >
            <ReadoutSample theme={theme} form={readout} />
          </Option>
        ))}
      </div>

      <div className={styles.row}>
        {foeStrengths.map((foe, i) => (
          <Option
            key={foe}
            label={`foe ${foe}`}
            pressed={settings.foe === foe}
            onClick={() => onChoose({ foe })}
          >
            <ShipIcons theme={theme} count={i + 1} colour={theme.colours.foe} />
          </Option>
        ))}
      </div>

      <div className={styles.row}>
        {mapSizes.map((size, i) => (
          <Option
            key={size}
            label={`map ${size}`}
            pressed={settings.size === size}
            onClick={() => onChoose({ size })}
          >
            <MapIcon planets={4 + 2 * i} />
          </Option>
        ))}
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.journey} aria-label="journey" onClick={onJourney}>
          <JourneyIcon />
        </button>
        <button type="button" className={styles.play} aria-label="play" onClick={onPlay}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="44" />
            <path d="M40 30 L70 50 L40 70 Z" />
          </svg>
        </button>
      </div>
    </div>
  )
}

interface OptionProps {
  label: string
  pressed: boolean
  onClick: () => void
  children: ReactNode
}

function Option({ label, pressed, onClick, children }: OptionProps) {
  return (
    <button
      type="button"
      className={styles.option}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

function PieIcon({ cut }: { cut: Cut }) {
  const spokes = Array.from({ length: cut }, (_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / cut
    return `M50 50 L${50 + 40 * Math.cos(angle)} ${50 + 40 * Math.sin(angle)}`
  })
  return (
    <svg className={styles.pie} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="40" />
      <path d={spokes.join(' ')} />
    </svg>
  )
}

const mapDots = [
  { x: 12, y: 24, home: 'you' },
  { x: 68, y: 16, home: 'foe' },
  { x: 28, y: 8, home: null },
  { x: 52, y: 32, home: null },
  { x: 26, y: 33, home: null },
  { x: 54, y: 7, home: null },
  { x: 40, y: 12, home: null },
  { x: 40, y: 28, home: null },
] as const

function MapIcon({ planets }: { planets: number }) {
  return (
    <svg className={styles.map} viewBox="0 0 80 40" aria-hidden="true">
      {mapDots.slice(0, planets).map(({ x, y, home }) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={5} className={home ? styles[home] : undefined} />
      ))}
    </svg>
  )
}

function ReadoutSample({ theme, form }: { theme: Theme; form: ReadoutForm }) {
  return (
    <span className={styles.readout}>
      {form !== 'ships' && <span>1/2</span>}
      {form === 'percent' && <span>50%</span>}
      <span>6</span>
      <ShipIcons theme={theme} count={1} colour={theme.colours.you} />
    </span>
  )
}

interface ShipIconsProps {
  theme: Theme
  count: number
  colour: string
}

function ShipIcons({ theme, count, colour }: ShipIconsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const ratio = window.devicePixelRatio
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    for (let i = 0; i < count; i++) {
      theme.drawShipIcon(ctx, (width * (i + 0.5)) / count, height / 2, height * 0.32, colour)
    }
  }, [theme, count, colour])

  return (
    <canvas
      ref={canvasRef}
      className={styles.ships}
      style={{ width: `${count * 0.9}em` }}
      aria-hidden="true"
    />
  )
}
