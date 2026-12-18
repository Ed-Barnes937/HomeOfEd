import {
  canTake,
  COLOUR_NAMES,
  type ColourName,
  type Theme,
  type ThemeChoice,
} from '../themes/index.ts'
import styles from './PaintPanel.module.scss'
import { ThemePicture } from './ThemePicture.tsx'

const SIDE_NAMES = ['Left', 'Right'] as const

interface PaintPanelProps {
  readonly id: string
  readonly themes: readonly Theme[]
  readonly choice: ThemeChoice
  readonly onPress: () => void
  readonly onTheme: (theme: Theme) => void
  readonly onColour: (side: number, colour: ColourName) => void
}

export function PaintPanel({ id, themes, choice, onPress, onTheme, onColour }: PaintPanelProps) {
  return (
    <div id={id} role="dialog" aria-label="Themes and colours" className={styles.panel}>
      <div role="radiogroup" aria-label="Themes" className={styles.themes}>
        {themes.map((theme) => (
          <label key={theme.name} className={styles.theme}>
            <input
              type="radio"
              name="theme"
              aria-label={nameOf(theme.name)}
              checked={theme === choice.theme}
              className={styles.choice}
              onClick={onPress}
              onChange={() => onTheme(theme)}
            />
            <ThemePicture theme={theme} pair={choice.pair} className={styles.picture} />
          </label>
        ))}
      </div>
      {SIDE_NAMES.map((sideName, side) => {
        const other = choice.pair[1 - side]!
        return (
          <div
            key={sideName}
            role="radiogroup"
            aria-label={`${sideName} side colour`}
            className={styles.dots}
          >
            {COLOUR_NAMES.map((colour) => (
              <input
                key={colour}
                type="radio"
                name={`${sideName} side colour`}
                aria-label={nameOf(colour)}
                checked={choice.pair[side] === colour}
                disabled={!canTake(colour, other)}
                className={styles.dot}
                style={{ backgroundColor: choice.theme.colours[colour] }}
                onClick={onPress}
                onChange={() => onColour(side, colour)}
              />
            ))}
          </div>
        )
      })}
    </div>
  )
}

function nameOf(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1)
}
