import { type CSSProperties, type ReactNode, type Ref, useEffect, useRef, useState } from 'react'

import { ARENA, type MapPart, type PartSettings } from '../../engine/index.ts'
import { BinIcon, LongerIcon, ShieldIcon, ShorterIcon, SpinIcon, TurnIcon } from '../icons.tsx'
import { type RingButton } from './build.ts'
import styles from './Ring.module.scss'

const SHAKE_MS = 400

interface RingProps {
  readonly ref: Ref<HTMLDivElement>
  readonly part: MapPart
  readonly buttons: readonly RingButton[]
  readonly settings: PartSettings
  readonly onPress: (button: RingButton) => boolean
}

interface Face {
  readonly key: string
  readonly name: string
  readonly slot: number
  readonly icon: ReactNode
  readonly pressed?: boolean
}

interface Refusal {
  readonly key: string
  readonly count: number
}

export function Ring({ ref, part, buttons, settings, onPress }: RingProps) {
  const [refusal, setRefusal] = useState<Refusal | null>(null)
  const refusalRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(refusalRef.current), [])

  function press(button: RingButton, key: string) {
    if (onPress(button)) return
    clearTimeout(refusalRef.current)
    setRefusal((was) => ({ key, count: (was?.count ?? 0) + 1 }))
    refusalRef.current = setTimeout(() => setRefusal(null), SHAKE_MS)
  }

  const at = {
    '--ring-x': `${(part.x / ARENA.width) * 100}%`,
    '--ring-y': `${(part.y / ARENA.height) * 100}%`,
  } as CSSProperties

  return (
    <div ref={ref} role="group" aria-label="Ring" className={styles.ring} style={at}>
      {buttons.map((button) => {
        const face = faceOf(button, settings)
        const refused = refusal?.key === face.key
        return (
          <button
            key={face.key}
            type="button"
            aria-label={face.name}
            aria-pressed={face.pressed}
            data-refused={refused || undefined}
            className={styles.button}
            style={{ '--slot': face.slot } as CSSProperties}
            onClick={() => press(button, face.key)}
          >
            <span key={refused ? refusal.count : 0} className={styles.icon}>
              {face.icon}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function faceOf(button: RingButton, settings: PartSettings): Face {
  switch (button.type) {
    case 'turn':
      return button.by < 0
        ? { key: 'turnLeft', name: 'Turn left', slot: 3, icon: <TurnIcon way="left" /> }
        : { key: 'turnRight', name: 'Turn right', slot: 0, icon: <TurnIcon way="right" /> }
    case 'resize':
      return button.by > 0
        ? { key: 'longer', name: 'Longer', slot: 5, icon: <LongerIcon /> }
        : { key: 'shorter', name: 'Shorter', slot: 1, icon: <ShorterIcon /> }
    case 'bin':
      return { key: 'bin', name: 'Bin', slot: 2, icon: <BinIcon /> }
    case 'flip':
      return settingFaceOf(button.setting, settings[button.setting])
  }
}

function settingFaceOf(setting: string, value: PartSettings[string] | undefined): Face {
  if (setting === 'stopsShots') {
    const on = value === true
    return { key: setting, name: 'Stops shots', slot: 4, pressed: on, icon: <ShieldIcon on={on} /> }
  }
  if (setting === 'direction') {
    const clockwise = value !== -1
    return {
      key: setting,
      name: 'Spins clockwise',
      slot: 4,
      pressed: clockwise,
      icon: <SpinIcon clockwise={clockwise} />,
    }
  }
  throw new Error(`the ring has no button for a "${setting}" setting`)
}
