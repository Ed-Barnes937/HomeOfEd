import { type TrayIcons } from '../../themes/index.ts'
import styles from './Tray.module.scss'

interface TrayProps {
  readonly parts: readonly string[]
  readonly icons: TrayIcons
  readonly armed: string | null
  readonly onPick: (kind: string) => void
}

export function Tray({ parts, icons, armed, onPick }: TrayProps) {
  return (
    <div role="group" aria-label="Parts" className={styles.tray}>
      {parts.map((kind) => (
        <button
          key={kind}
          type="button"
          aria-label={nameOf(kind)}
          aria-pressed={armed === kind}
          className={styles.part}
          onClick={() => onPick(kind)}
        >
          <img src={iconOf(icons, kind)} alt="" draggable={false} className={styles.icon} />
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
