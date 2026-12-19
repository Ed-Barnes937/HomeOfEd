import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react'

import { useHomePreferences } from '../../../features/homePreferences/HomePreferencesProvider.tsx'
import type { AppEntry } from '../../appRegistry.ts'
import { useApps } from '../../useApps.ts'
import type { HomeProps } from '../homes.ts'
import { AllToys } from './AllToys.tsx'
import { hintText } from './hint.ts'
import styles from './SandboxHome.module.scss'
import { SandboxStage } from './stage.ts'
import { useExtraToys } from './SandboxToysProvider.ts'
import { BESPOKE_TOYS, toyFor } from './toyFor.ts'
import { isPhoneStage } from './wordmark.ts'

const HINT_LINGERS_MS = 9000
const TAPPED_BLURB_MS = 3500

const isPhoneWindow = (): boolean => isPhoneStage(window.innerWidth, window.innerHeight)

function useIsPhone(): boolean {
  const [phone, setPhone] = useState(isPhoneWindow)
  useEffect(() => {
    const measure = () => setPhone(isPhoneWindow())
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  return phone
}

function useFleeting(ms: number): [string | undefined, (value: string) => void] {
  const [value, setValue] = useState<string>()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const show = useCallback(
    (next: string) => {
      clearTimeout(timer.current)
      setValue(next)
      timer.current = setTimeout(() => setValue(undefined), ms)
    },
    [ms],
  )
  return [value, show]
}

export default function SandboxHome({ theme, setTheme }: HomeProps) {
  const preferences = useHomePreferences()
  const registry = useApps()
  const extraToys = useExtraToys()
  const [toys] = useState(() => new Map([...BESPOKE_TOYS, ...extraToys]))
  const [switches, switched] = useReducer((count: number) => count + 1, 0)
  const apps = useMemo(
    () => registry.filter((app) => app.href === null || preferences.isOn(app.id)),
    [registry, preferences, switches],
  )
  const rootRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const labelRefs = useRef(new Map<string, HTMLElement>())
  const stageRef = useRef<SandboxStage | null>(null)
  const themeRef = useRef(theme)
  const keepClearRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLParagraphElement>(null)
  const blurbRef = useRef<HTMLParagraphElement>(null)
  const [reducedMotion] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  )
  const phone = useIsPhone()
  const [hintGone, setHintGone] = useState(false)
  const [hoveredToy, setHoveredToy] = useState<string>()
  const [hoveredLabel, setHoveredLabel] = useState<string>()
  const [focusedLabel, setFocusedLabel] = useState<string>()
  const [tappedToy, showTappedToy] = useFleeting(TAPPED_BLURB_MS)
  const blurbFor = hoveredLabel ?? hoveredToy ?? tappedToy ?? focusedLabel
  const blurb = apps.find((app) => app.id === blurbFor)?.blurb ?? ''
  const describedBy = useId()
  const shown = new Set(apps.map((app) => app.id))
  const hint = hintText({
    phone,
    marbles: shown.has('boing'),
    sand: shown.has('silt') && !reducedMotion,
  })

  const appsRef = useRef(apps)
  appsRef.current = apps
  const entriesFor = (shown: readonly AppEntry[]) =>
    shown.map((app) => ({ app, label: labelRefs.current.get(app.id)! }))

  useEffect(() => {
    const stage = new SandboxStage({
      root: rootRef.current!,
      canvas: canvasRef.current!,
      entries: entriesFor(appsRef.current),
      toys,
      reducedMotion,
      isDark: () => themeRef.current === 'dark',
      keepClear: [keepClearRef.current!, document.querySelector('[data-shell-corner]')],
      hint: hintRef.current!,
      blurb: blurbRef.current!,
      onHover: setHoveredToy,
      onTap: showTappedToy,
    })
    stageRef.current = stage
    return () => {
      stage.destroy()
      stageRef.current = null
    }
  }, [toys, reducedMotion, showTappedToy])

  useEffect(() => {
    const timer = setTimeout(() => setHintGone(true), HINT_LINGERS_MS)
    return () => clearTimeout(timer)
  }, [])

  useLayoutEffect(() => {
    stageRef.current?.showBlurb(blurb ? blurbFor! : null)
  }, [blurbFor, blurb])

  useEffect(() => {
    stageRef.current?.setEntries(entriesFor(apps))
  }, [apps])

  useEffect(() => {
    themeRef.current = theme
    stageRef.current?.repaint()
  }, [theme])

  const labelRef = (id: string) => (element: HTMLElement | null) => {
    if (element) labelRefs.current.set(id, element)
    else labelRefs.current.delete(id)
  }

  return (
    <main ref={rootRef} className={styles.sandbox} data-theme={theme} data-home="sandbox">
      <h1 className={styles.visuallyHidden}>home of ed</h1>
      <canvas
        ref={canvasRef}
        className={styles.stage}
        aria-hidden="true"
        onPointerDown={() => setHintGone(true)}
      />
      <p
        ref={hintRef}
        className={`${styles.hint} ${hintGone ? styles.hintGone : ''}`}
        aria-hidden="true"
        data-hint
      >
        {hint}
      </p>
      <div ref={keepClearRef} className={styles.chrome}>
        <button
          type="button"
          className={styles.toggle}
          aria-label="Toggle light/dark theme"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        >
          <span className={theme === 'dark' ? styles.sun : styles.moon} aria-hidden="true" />
        </button>
        <AllToys
          apps={registry}
          isOn={(id) => preferences.isOn(id)}
          onSwitch={(id, on) => {
            if (preferences.setOn(id, on)) switched()
          }}
        />
      </div>
      <nav className={styles.labels} aria-label="apps">
        {apps.map((app) => {
          const { kind } = toyFor(app, toys)
          const shared = {
            ref: labelRef(app.id),
            'data-toy': kind,
            'aria-describedby': app.blurb ? `${describedBy}-${app.id}` : undefined,
            onPointerEnter: () => setHoveredLabel(app.id),
            onPointerLeave: () => setHoveredLabel(undefined),
          }
          return app.href ? (
            <a
              key={app.id}
              {...shared}
              className={styles.label}
              href={app.href}
              onFocus={() => setFocusedLabel(app.id)}
              onBlur={() => setFocusedLabel(undefined)}
            >
              {app.name}
            </a>
          ) : (
            <span key={app.id} {...shared} className={`${styles.label} ${styles.soon}`}>
              {app.name} - soon
            </span>
          )
        })}
      </nav>
      <div hidden>
        {apps.map((app) => (
          <span key={app.id} id={`${describedBy}-${app.id}`}>
            {app.blurb}
          </span>
        ))}
      </div>
      <p ref={blurbRef} className={styles.blurb} aria-hidden="true" data-blurb>
        {blurb}
      </p>
    </main>
  )
}
