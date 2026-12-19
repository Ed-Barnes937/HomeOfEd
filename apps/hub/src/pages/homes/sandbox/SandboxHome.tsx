import { useEffect, useMemo, useReducer, useRef, useState } from 'react'

import { useHomePreferences } from '../../../features/homePreferences/HomePreferencesProvider.tsx'
import type { AppEntry } from '../../appRegistry.ts'
import { useApps } from '../../useApps.ts'
import type { HomeProps } from '../homes.ts'
import { AllToys } from './AllToys.tsx'
import styles from './SandboxHome.module.scss'
import { SandboxStage } from './stage.ts'
import { useExtraToys } from './SandboxToysProvider.ts'
import { BESPOKE_TOYS, toyFor } from './toyFor.ts'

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
      reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
      isDark: () => themeRef.current === 'dark',
      keepClear: [keepClearRef.current!, document.querySelector('[data-shell-corner]')],
    })
    stageRef.current = stage
    return () => {
      stage.destroy()
      stageRef.current = null
    }
  }, [toys])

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
      <canvas ref={canvasRef} className={styles.stage} aria-hidden="true" />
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
          return app.href ? (
            <a
              key={app.id}
              ref={labelRef(app.id)}
              className={styles.label}
              href={app.href}
              data-toy={kind}
            >
              {app.name}
            </a>
          ) : (
            <span
              key={app.id}
              ref={labelRef(app.id)}
              className={`${styles.label} ${styles.soon}`}
              data-toy={kind}
            >
              {app.name} - soon
            </span>
          )
        })}
      </nav>
    </main>
  )
}
