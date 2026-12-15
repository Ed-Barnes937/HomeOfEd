import { type SideColours, type TrayIcons } from '../../themes/index.ts'
import { type Supply } from './build.ts'
import styles from './Tray.module.scss'

export interface TrayPart {
  readonly kind: string
  readonly supply: Supply | null
}

interface TrayProps {
  readonly parts: readonly TrayPart[]
  readonly icons: TrayIcons
  readonly sides: SideColours
  readonly armed: string | null
  readonly refused: string | null
  readonly locked: boolean
  readonly onPick: (kind: string) => void
}

export function Tray({ parts, icons, sides, armed, refused, locked, onPick }: TrayProps) {
  return (
    <div role="group" aria-label="Parts" className={styles.tray}>
      {parts.map(({ kind, supply }) => (
        <button
          key={kind}
          type="button"
          aria-label={nameOf(kind)}
          aria-pressed={armed === kind}
          data-refused={refused === kind || undefined}
          disabled={locked}
          className={styles.part}
          onClick={() => onPick(kind)}
        >
          <img src={iconOf(icons, kind)} alt="" draggable={false} className={styles.icon} />
          {supply && (
            <span className={styles.dots}>
              {supply.left.map((left, side) => (
                <span
                  key={side}
                  data-testid="limit-row"
                  className={styles.row}
                  style={{ color: sides[side] }}
                >
                  {Array.from({ length: supply.limit }, (_, dot) => (
                    <span key={dot} className={dot < left ? styles.dot : styles.usedDot} />
                  ))}
                </span>
              ))}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

function nameOf(kind: string): string {
  return kind.charAt(0).toUpperCase() + kind.slice(1)
}

function iconOf(icons: TrayIcons, kind: string): string {
  const icon = icons.get(kind)
  if (!icon) throw new Error(`the theme has no tray icon for a "${kind}"`)
  return icon
}
