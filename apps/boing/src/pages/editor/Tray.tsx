import { type ReactNode } from 'react'

import { type SideColours, type TrayIcons } from '../../themes/index.ts'
import { type Supply } from './build.ts'
import styles from './Tray.module.scss'

export interface TrayPart {
  readonly kind: string
  readonly supply: Supply | null
  readonly usedUp: boolean
}

export interface Refusal {
  readonly kind: string
  readonly count: number
}

interface TrayProps {
  readonly parts: readonly TrayPart[]
  readonly icons: TrayIcons
  readonly sides: SideColours
  readonly armed: string | null
  readonly refusal: Refusal | null
  readonly hinted: ReadonlySet<string>
  readonly locked: boolean
  readonly onPick: (kind: string) => void
  readonly tools?: ReactNode
}

export function Tray({
  parts,
  icons,
  sides,
  armed,
  refusal,
  hinted,
  locked,
  onPick,
  tools,
}: TrayProps) {
  return (
    <div className={styles.column}>
      <div className={styles.tools}>{tools}</div>
      <div role="group" aria-label="Parts" className={styles.tray}>
        {parts.map(({ kind, supply, usedUp }) => (
          <button
            key={kind}
            type="button"
            aria-label={nameOf(kind)}
            aria-pressed={armed === kind}
            data-refused={refusal?.kind === kind || undefined}
            data-hinted={(!locked && !usedUp && hinted.has(kind)) || undefined}
            data-used-up={usedUp || undefined}
            aria-description={usedUp ? 'None left' : undefined}
            disabled={locked}
            className={styles.part}
            onClick={() => onPick(kind)}
          >
            <span className={styles.plate}>
              <img
                key={refusal?.kind === kind ? refusal.count : 0}
                src={iconOf(icons, kind)}
                alt=""
                draggable={false}
                className={styles.icon}
              />
            </span>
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
    </div>
  )
}

interface TrayToolProps {
  readonly label: string
  readonly expanded?: boolean
  readonly controls?: string
  readonly switchedOn?: boolean
  readonly disabled: boolean
  readonly onPress: () => void
  readonly children: ReactNode
}

export function TrayTool({
  label,
  expanded,
  controls,
  switchedOn,
  disabled,
  onPress,
  children,
}: TrayToolProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={controls}
      role={switchedOn === undefined ? undefined : 'switch'}
      aria-checked={switchedOn}
      disabled={disabled}
      className={`${styles.part} ${styles.tool}`}
      onClick={onPress}
    >
      {children}
    </button>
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
