import { useEffect, useReducer, useRef, type MouseEvent } from 'react'

import { useApps } from '../../useApps.ts'
import type { HomeProps } from '../homes.ts'
import styles from './ConsoleHome.module.scss'
import { type FocusMove, initialFocus, moveFocus } from './focus.ts'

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

const isWide = (): boolean => window.matchMedia(WIDE).matches
const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function ConsoleHome({ theme }: HomeProps) {
  const apps = useApps()
  const [focus, dispatch] = useReducer(moveFocus, apps.length, initialFocus)
  const focused = apps[focus.index]!

  const homeRef = useRef<HTMLElement>(null)
  const rowRef = useRef<HTMLElement>(null)
  const playRef = useRef<HTMLAnchorElement>(null)
  const tileRefs = useRef<(HTMLElement | null)[]>([])
  const shownIndex = useRef(focus.index)
  const followingRow = useRef(false)
  const steeringUntil = useRef(0)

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
        playRef.current?.click()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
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
    <main ref={homeRef} className={styles.console} data-theme={theme} data-home="console">
      <section className={styles.hero} data-hero="">
        <h1 className={styles.name}>{focused.name}</h1>
        {focused.href ? (
          <>
            <a
              ref={playRef}
              className={styles.play}
              href={focused.href}
              aria-label={`Play ${focused.name}`}
            >
              Play
            </a>
            <a
              className={styles.window}
              href={focused.href}
              tabIndex={-1}
              aria-hidden="true"
              data-hero-window=""
            />
          </>
        ) : (
          <>
            <span className={styles.play}>Soon</span>
            <div className={styles.window} data-hero-window="" />
          </>
        )}
      </section>

      <nav ref={rowRef} className={styles.row} aria-label="apps">
        {apps.map((app, i) => {
          const shared = {
            className: styles.tile,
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
              <span className={styles.square} aria-hidden="true" />
              <span className={styles.label}>{app.name}</span>
            </>
          )
          return app.href ? (
            <a key={app.id} href={app.href} {...shared}>
              {face}
            </a>
          ) : (
            <div key={app.id} tabIndex={-1} {...shared}>
              {face}
            </div>
          )
        })}
      </nav>
    </main>
  )
}
