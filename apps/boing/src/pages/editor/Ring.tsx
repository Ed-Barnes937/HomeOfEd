import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { ARENA, type MapPart, type PartKind, type PartSettings } from '../../engine/index.ts'
import { BinIcon, LongerIcon, ShorterIcon, SpinIcon, StopsShotsIcon, TurnIcon } from '../icons.tsx'
import { gapTo, type RingButton } from './build.ts'
import styles from './Ring.module.scss'
import { bubbleSpot, type BubbleSpot, type ScreenBox } from './ringBubble.ts'
import { ringLayout } from './ringLayout.ts'

const SHAKE_MS = 400
const WORD_STAYS_MS = 1000
const BUBBLE_GAP_PX = 6
const DEGREES_PER_SLOT = 60

interface RingProps {
  readonly ref: Ref<HTMLDivElement>
  readonly openedOn: MapPart
  readonly kind: PartKind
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

interface Measured {
  readonly arena: number
  readonly arenaHeight: number
  readonly button: number
}

interface Refusal {
  readonly key: string
  readonly count: number
}

export function Ring({ ref, openedOn, kind, buttons, settings, onPress }: RingProps) {
  const [refusal, setRefusal] = useState<Refusal | null>(null)
  const [measured, setMeasured] = useState<Measured | null>(null)
  const [named, setNamed] = useState<string | null>(null)
  const [bubbleAt, setBubbleAt] = useState<BubbleSpot | null>(null)
  const refusalRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const wordRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const groupRef = useRef<HTMLDivElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => groupRef.current!, [])
  useEffect(
    () => () => {
      clearTimeout(refusalRef.current)
      clearTimeout(wordRef.current)
    },
    [],
  )

  function name(key: string) {
    clearTimeout(wordRef.current)
    setNamed(key)
  }

  function unname(key: string) {
    setNamed((was) => (was === key ? null : was))
  }

  function unnameSoon(key: string) {
    clearTimeout(wordRef.current)
    wordRef.current = setTimeout(() => unname(key), WORD_STAYS_MS)
  }

  useLayoutEffect(() => {
    const group = groupRef.current
    const arena = group?.parentElement
    if (!group || !arena) return
    const measure = () =>
      setMeasured({
        arena: arena.clientWidth,
        arenaHeight: arena.clientHeight,
        button: group.querySelector('button')?.offsetWidth ?? 0,
      })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(arena)
    return () => observer.disconnect()
  }, [])

  function press(button: RingButton, key: string) {
    if (onPress(button)) return
    clearTimeout(refusalRef.current)
    setRefusal((was) => ({ key, count: (was?.count ?? 0) + 1 }))
    refusalRef.current = setTimeout(() => setRefusal(null), SHAKE_MS)
  }

  const at = {
    '--ring-x': `${(openedOn.x / ARENA.width) * 100}%`,
    '--ring-y': `${(openedOn.y / ARENA.height) * 100}%`,
  } as CSSProperties

  const faces = buttons.map((button) => faceOf(button, settings))
  const perUnit = measured ? measured.arena / ARENA.width : 0
  const button = perUnit > 0 ? measured!.button / perUnit : 0
  const slots = faces.map((face) => face.slot).join()
  const spots = useMemo(
    () =>
      button > 0
        ? ringLayout({
            at: openedOn,
            button,
            angles: slots.split(',').map((slot) => Number(slot) * DEGREES_PER_SLOT),
            gapToPart: (spot) => gapTo(kind, openedOn, spot),
          })
        : null,
    [openedOn, kind, button, slots],
  )
  const namedAt = named === null ? -1 : faces.findIndex((face) => face.key === named)

  useLayoutEffect(() => {
    const group = groupRef.current
    const bubble = bubbleRef.current
    const arena = group?.parentElement
    if (!group || !bubble || !arena || !spots || !measured || namedAt < 0) {
      setBubbleAt(null)
      return
    }
    const centre = {
      x: (openedOn.x / ARENA.width) * measured.arena,
      y: (openedOn.y / ARENA.height) * measured.arenaHeight,
    }
    const half = measured.button / 2
    const boxes = spots.map((spot) => {
      const x = centre.x + spot.x * perUnit
      const y = centre.y + spot.y * perUnit
      return { left: x - half, top: y - half, right: x + half, bottom: y + half }
    })
    const at = bubbleSpot({
      arena: { width: measured.arena, height: measured.arenaHeight },
      button: boxes[namedAt]!,
      buttons: boxes,
      avoid: furnitureBoxes(arena, group),
      size: { width: bubble.offsetWidth, height: bubble.offsetHeight },
      gap: BUBBLE_GAP_PX,
    })
    setBubbleAt({ left: at.left - centre.x, top: at.top - centre.y })
  }, [spots, measured, namedAt, perUnit, openedOn])

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label="Ring"
      className={styles.ring}
      style={at}
      data-measured={spots !== null || undefined}
    >
      {buttons.map((button, i) => {
        const face = faces[i]!
        const spot = spots?.[i]
        const refused = refusal?.key === face.key
        return (
          <button
            key={face.key}
            type="button"
            aria-label={face.name}
            aria-pressed={face.pressed}
            data-refused={refused || undefined}
            className={styles.button}
            style={
              spot &&
              ({
                '--dx': `${spot.x * perUnit}px`,
                '--dy': `${spot.y * perUnit}px`,
              } as CSSProperties)
            }
            onClick={() => press(button, face.key)}
            onPointerEnter={(event) => {
              if (!byFinger(event)) name(face.key)
            }}
            onPointerLeave={(event) => {
              if (!byFinger(event)) unname(face.key)
            }}
            onPointerDown={(event) => {
              if (byFinger(event)) name(face.key)
            }}
            onPointerUp={(event) => {
              if (byFinger(event)) unnameSoon(face.key)
            }}
            onPointerCancel={(event) => {
              if (byFinger(event)) unnameSoon(face.key)
            }}
            onFocus={(event) => {
              if (event.currentTarget.matches(':focus-visible')) name(face.key)
            }}
            onBlur={() => unname(face.key)}
          >
            <span key={refused ? refusal.count : 0} className={styles.icon}>
              {face.icon}
            </span>
          </button>
        )
      })}
      {namedAt >= 0 && (
        <div
          key={named}
          ref={bubbleRef}
          data-testid="ring-bubble"
          aria-hidden="true"
          className={styles.bubble}
          data-placed={bubbleAt !== null || undefined}
          style={
            bubbleAt
              ? ({ '--bx': `${bubbleAt.left}px`, '--by': `${bubbleAt.top}px` } as CSSProperties)
              : undefined
          }
        >
          {faces[namedAt]!.name}
        </div>
      )}
    </div>
  )
}

function byFinger(event: PointerEvent): boolean {
  return event.pointerType !== 'mouse'
}

function furnitureBoxes(arena: HTMLElement, ring: HTMLElement): ScreenBox[] {
  const origin = arena.getBoundingClientRect()
  return [...arena.querySelectorAll('button')]
    .filter((other) => !ring.contains(other))
    .map((other) => {
      const { left, top, right, bottom } = other.getBoundingClientRect()
      return {
        left: left - origin.left,
        top: top - origin.top,
        right: right - origin.left,
        bottom: bottom - origin.top,
      }
    })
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
    return {
      key: setting,
      name: 'Stops shots',
      slot: 4,
      pressed: on,
      icon: <StopsShotsIcon on={on} />,
    }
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
