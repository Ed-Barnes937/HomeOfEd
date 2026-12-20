import {
  type CSSProperties,
  type MouseEvent,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from 'react'

import { appDates } from '../../appDates.ts'
import type { AppEntry } from '../../appRegistry.ts'
import { pillFor } from '../../pillFor.ts'
import { useHomePreferences } from '../../../features/homePreferences/HomePreferencesProvider.tsx'
import { timeAgo } from '../../../features/account/timeAgo.ts'
import { useApps } from '../../useApps.ts'
import type { Theme } from '../../useColourTheme.ts'
import type { HomeProps } from '../homes.ts'
import { MoonIcon, PlayIcon, SleepyFace, SunIcon } from './ConsoleArt.tsx'
import styles from './ConsoleHome.module.scss'
import { fittedNameSize, largestNameSize } from './fitName.ts'
import { type FocusMove, initialFocus, moveFocus } from './focus.ts'
import { blurbInkFor, lookFor } from './looks.ts'
import { useConsolePreviews } from './useConsolePreviews.ts'

const WIDE = '(min-width: 900px)'
const STEERING_MS = 700

const KEY_MOVES: Record<string, FocusMove> = {
  ArrowRight: { type: 'step', by: 1 },
  ArrowDown: { type: 'step', by: 1 },
  ArrowLeft: { type: 'step', by: -1 },
  ArrowUp: { type: 'step', by: -1 },
  Home: { type: 'jump', to: 0 },
  End: { type: 'jump', to: Infinity },
}

const RELAYOUT_MS = 200
const SQUASH_MS = 160
const ARRIVAL_MS = 1400
const PILL_TEXT = { new: 'New', updated: 'Updated' } as const

const isWide = (): boolean => window.matchMedia(WIDE).matches
const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

function wholeInView(tile: HTMLElement, row: HTMLElement | null): boolean {
  if (!row) return false
  const box = row.getBoundingClientRect()
  const { left, right } = tile.getBoundingClientRect()
  return left >= box.left && right <= box.right
}

function screenColours(app: AppEntry, theme: Theme): CSSProperties {
  const look = lookFor(app)
  return { '--c': look.c, '--ink': look.ink, '--blurb': blurbInkFor(app, theme) } as CSSProperties
}

function useArriving(): boolean {
  const [arriving, setArriving] = useState(() => !prefersReducedMotion())
  useEffect(() => {
    if (!arriving) return
    const timer = setTimeout(() => setArriving(false), ARRIVAL_MS)
    return () => clearTimeout(timer)
  }, [arriving])
  return arriving
}

function windowColours(app: AppEntry, theme: Theme): CSSProperties {
  const look = lookFor(app)
  return { '--c': look.c, '--win': theme === 'light' ? look.win : undefined } as CSSProperties
}

function useLayoutKey(): number {
  const [key, setKey] = useState(0)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const onResize = () => {
      clearTimeout(timer)
      timer = setTimeout(() => setKey((k) => k + 1), RELAYOUT_MS)
    }
    let gone = false
    void document.fonts?.ready.then(() => {
      if (!gone) setKey((k) => k + 1)
    })
    window.addEventListener('resize', onResize)
    return () => {
      gone = true
      clearTimeout(timer)
      window.removeEventListener('resize', onResize)
    }
  }, [])
  return key
}

function useFittedName(name: { current: HTMLElement | null }, appId: string, layout: number) {
  useLayoutEffect(() => {
    const el = name.current!
    const largest = largestNameSize({ width: window.innerWidth, height: window.innerHeight })
    const extra = el.querySelector('small') ? 30 : 6
    const size = fittedNameSize(largest, (px) => {
      el.style.fontSize = `${px}px`
      return el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= px * 0.92 * 2 + extra
    })
    el.style.fontSize = `${size}px`
  }, [name, appId, layout])
}

export default function ConsoleHome({ theme, setTheme }: HomeProps) {
  const preferences = useHomePreferences()
  const registry = useApps()
  const [apps] = useState(() => preferences.orderByLastOpened(registry))
  const [focus, dispatch] = useReducer(moveFocus, apps.length, initialFocus)
  const focused = apps[focus.index]!
  const released = focused.href !== null
  const now = new Date()
  const lastOpened = preferences.lastOpened(focused.id)

  const homeRef = useRef<HTMLElement>(null)
  const rowRef = useRef<HTMLElement>(null)
  const playRef = useRef<HTMLAnchorElement>(null)
  const tileRefs = useRef<(HTMLElement | null)[]>([])
  const nameRef = useRef<HTMLHeadingElement>(null)
  const heroCanvasRef = useRef<HTMLCanvasElement>(null)
  const shownIndex = useRef(focus.index)
  const followingRow = useRef(false)
  const steeringUntil = useRef(0)
  const squashTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [squashed, setSquashed] = useState(false)
  const [sleepyPokes, setSleepyPokes] = useState(0)
  const arriving = useArriving()

  const layout = useLayoutKey()
  useFittedName(nameRef, focused.id, layout)
  useConsolePreviews(
    { row: rowRef, hero: heroCanvasRef },
    { focusIndex: focus.index, focusId: focused.id, theme, layout },
  )

  const steer = (move: FocusMove) => {
    followingRow.current = false
    dispatch(move)
  }

  useEffect(() => {
    if (shownIndex.current === focus.index) return
    shownIndex.current = focus.index
    const tile = tileRefs.current[focus.index]
    if (!tile || followingRow.current) return
    steeringUntil.current = performance.now() + STEERING_MS
    if (!isWide() || !wholeInView(tile, rowRef.current))
      tile.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        inline: isWide() ? 'nearest' : 'center',
        block: 'nearest',
      })
    if (rowRef.current?.contains(document.activeElement)) tile.focus({ preventScroll: true })
  }, [focus.index])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      const target = event.target as Element
      if (target !== document.body && !homeRef.current?.contains(target)) return
      const move = KEY_MOVES[event.key]
      if (move) {
        event.preventDefault()
        followingRow.current = false
        dispatch(move)
        return
      }
      if ((event.key === 'Enter' || event.key === ' ') && !target.closest('a[href], button')) {
        event.preventDefault()
        launch()
      }
    }
    const launch = () => {
      const play = playRef.current
      if (!play) {
        setSleepyPokes((pokes) => pokes + 1)
        return
      }
      if (prefersReducedMotion()) {
        play.click()
        return
      }
      setSquashed(true)
      clearTimeout(squashTimer.current)
      squashTimer.current = setTimeout(() => {
        setSquashed(false)
        play.click()
      }, SQUASH_MS)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(squashTimer.current)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    const row = rowRef.current!
    const onWheel = (event: WheelEvent) => {
      if (!isWide()) return
      event.preventDefault()
      followingRow.current = false
      dispatch({ type: 'wheel', dx: event.deltaX, dy: event.deltaY, at: event.timeStamp })
    }
    const onScroll = () => {
      if (isWide() || performance.now() < steeringUntil.current) return
      const box = row.getBoundingClientRect()
      const middle = box.left + box.width / 2
      let nearest = 0
      let nearestDistance = Infinity
      tileRefs.current.forEach((tile, i) => {
        if (!tile) return
        const tileBox = tile.getBoundingClientRect()
        const distance = Math.abs(tileBox.left + tileBox.width / 2 - middle)
        if (distance < nearestDistance) {
          nearest = i
          nearestDistance = distance
        }
      })
      followingRow.current = true
      dispatch({ type: 'jump', to: nearest })
    }
    row.addEventListener('wheel', onWheel, { passive: false })
    row.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      row.removeEventListener('wheel', onWheel)
      row.removeEventListener('scroll', onScroll)
    }
  }, [])

  const tapTile = (index: number, released: boolean) => (event: MouseEvent) => {
    if (index === focus.index && released) return
    event.preventDefault()
    steer({ type: 'jump', to: index })
  }

  const followKeyboardFocus = (index: number) => (event: { currentTarget: Element }) => {
    if (event.currentTarget.matches(':focus-visible')) steer({ type: 'jump', to: index })
  }

  return (
    <main
      ref={homeRef}
      className={styles.console}
      data-theme={theme}
      data-home="console"
      data-skin={focused.id}
      data-arriving={arriving ? '' : undefined}
      style={screenColours(focused, theme)}
    >
      <div className={styles.backdrops} aria-hidden="true">
        {apps.map((app, i) => (
          <span
            key={app.id}
            className={styles.backdrop}
            data-skin={app.id}
            data-on={i === focus.index ? '' : undefined}
            style={{ '--c': lookFor(app).c } as CSSProperties}
          />
        ))}
      </div>
      <div className={styles.grain} aria-hidden="true" />
      <header className={styles.bar}>
        <span className={styles.mark} aria-label="home of ed">
          home <i>of</i> ed
        </span>
        <button
          type="button"
          className={styles.toggle}
          aria-label="Toggle light/dark theme"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>

      <section
        className={styles.hero}
        data-hero=""
        data-soon={released ? undefined : ''}
        data-carry-on={lastOpened === undefined ? undefined : ''}
      >
        <div className={styles.text}>
          {!released && <p className={styles.chip}>Shh... it&apos;s asleep</p>}
          <h1 key={focused.id} ref={nameRef} className={styles.name}>
            {focused.name}
            {!released && <small aria-hidden="true">coming soon</small>}
          </h1>
          <p className={styles.blurb}>{focused.blurb}</p>
          {lastOpened !== undefined && (
            <p className={styles.carryOn}>Carry on, {timeAgo(lastOpened, now.getTime())}</p>
          )}
          {focused.href ? (
            <a
              ref={playRef}
              className={styles.play}
              href={focused.href}
              aria-label={`Play ${focused.name}`}
              data-down={squashed ? '' : undefined}
            >
              <span key={focused.id} className={styles.ring} aria-hidden="true" />
              <PlayIcon />
              Play
            </a>
          ) : (
            <span className={styles.play}>
              <MoonIcon />
              Soon
            </span>
          )}
        </div>
        {focused.href ? (
          <a
            className={styles.window}
            style={windowColours(focused, theme)}
            href={focused.href}
            tabIndex={-1}
            aria-hidden="true"
            data-hero-window=""
          >
            <canvas key={focused.id} ref={heroCanvasRef} data-kind={focused.kind} />
          </a>
        ) : (
          <div className={styles.window} data-hero-window="">
            <span
              key={sleepyPokes}
              className={styles.snooze}
              data-poked={sleepyPokes > 0 ? '' : undefined}
            >
              <SleepyFace snoring />
            </span>
          </div>
        )}
      </section>

      <section className={styles.shelf}>
        <nav ref={rowRef} className={styles.row} aria-label="apps">
          {apps.map((app, i) => {
            const pill = pillFor(appDates(app.pkg), now)
            const shared = {
              className: styles.tile,
              style: { ...windowColours(app, theme), '--i': i } as CSSProperties,
              'data-app': app.id,
              'aria-current': i === focus.index ? ('true' as const) : undefined,
              ref: (el: HTMLElement | null) => {
                tileRefs.current[i] = el
              },
              onClick: tapTile(i, app.href !== null),
              onFocus: followKeyboardFocus(i),
            }
            const face = (
              <>
                <span className={styles.square} aria-hidden="true">
                  {pill && <span className={styles.pill}>{PILL_TEXT[pill]}</span>}
                  <span className={styles.screen}>
                    {app.href ? (
                      <canvas data-kind={app.kind} />
                    ) : (
                      <span className={styles.snooze}>
                        <SleepyFace snoring={false} />
                      </span>
                    )}
                  </span>
                </span>
                <span className={styles.label}>{app.name}</span>
              </>
            )
            return app.href ? (
              <a key={app.id} href={app.href} aria-label={app.name} {...shared}>
                {face}
              </a>
            ) : (
              <div key={app.id} tabIndex={-1} {...shared}>
                {face}
              </div>
            )
          })}
        </nav>
      </section>
    </main>
  )
}
