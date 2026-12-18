import { profileInitial, readFamilySession } from '@hoe/accounts'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { appDates } from './appDates.ts'
import styles from './HomePage.module.scss'
import { pillFor } from './pillFor.ts'
import { useColourTheme } from './useColourTheme'

type PreviewKind =
  | 'boids'
  | 'magnets'
  | 'word'
  | 'ink'
  | 'garden'
  | 'boop'
  | 'silt'
  | 'armoury'
  | 'fleet'
  | 'boing'
  | 'idle'
type AppLink = {
  name: string
  status: 'LIVE' | 'SOON'
  kind: PreviewKind
  href?: string
  // Workspace package name — the key CI records deploys against, which is what
  // drives both pills (see appDates.ts). A card without one shows no pill.
  pkg?: string
  // Overrides the default "SOON" text for a not-yet-live card.
  soonLabel?: string
}

const APPS: AppLink[] = [
  {
    name: 'Boids',
    status: 'LIVE',
    kind: 'boids',
    href: 'https://boids.homeofed.com',
    pkg: 'boids',
  },
  {
    name: 'fridge magnets',
    status: 'LIVE',
    kind: 'magnets',
    href: 'https://fridge.homeofed.com',
    pkg: 'fridge',
  },
  { name: 'WOTD', status: 'LIVE', kind: 'word', href: 'https://wotd.homeofed.com', pkg: 'wotd' },
  { name: 'espy', status: 'LIVE', kind: 'ink', href: 'https://espy.homeofed.com', pkg: 'espy' },
  {
    name: 'karesansui',
    status: 'LIVE',
    kind: 'garden',
    href: 'https://karesansui.homeofed.com',
    pkg: 'karesansui',
  },
  { name: 'boop', status: 'LIVE', kind: 'boop', href: 'https://boop.homeofed.com', pkg: 'boop' },
  { name: 'Silt', status: 'LIVE', kind: 'silt', href: 'https://silt.homeofed.com', pkg: 'silt' },
  {
    name: 'Armoury',
    status: 'LIVE',
    kind: 'armoury',
    href: 'https://armoury.homeofed.com',
    pkg: 'armoury',
  },
  {
    name: 'Fleet',
    status: 'LIVE',
    kind: 'fleet',
    href: 'https://fleet.homeofed.com',
    pkg: 'fleet',
  },
  {
    name: 'boing',
    status: 'LIVE',
    kind: 'boing',
    href: 'https://boing.homeofed.com',
    pkg: 'boing',
  },
  { name: 'HEIG', status: 'SOON', kind: 'idle' },
]

export function HomePage() {
  const [theme, setTheme] = useColourTheme()
  const wordmarkRef = useRef<HTMLHeadingElement>(null)
  const galleryRef = useRef<HTMLDivElement>(null)
  const playing = useWhoIsPlaying()

  useHopAnimation(wordmarkRef)
  usePreviews(galleryRef, theme)

  const now = new Date()

  return (
    <main className={styles.home} data-theme={theme} data-home>
      <button
        type="button"
        className={styles.toggle}
        aria-label="Toggle light/dark theme"
        onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      >
        <span className={theme === 'dark' ? styles.sun : styles.moon} aria-hidden="true" />
      </button>

      {playing ? (
        <Link
          to="/account"
          className={styles.playerCircle}
          aria-label={`Playing as ${playing}. Switch player`}
          title={playing}
        >
          {profileInitial(playing)}
        </Link>
      ) : (
        <Link to="/account" className={styles.whosPlaying}>
          <span className={styles.chipLabel}>Sign in</span>
        </Link>
      )}

      <section className={styles.intro}>
        <h1 className={styles.wordmark} ref={wordmarkRef} aria-label="home of ed">
          <span className={styles.letter} data-letter="h" aria-hidden="true">
            h
          </span>
          <span className={styles.letter} data-letter="o" aria-hidden="true">
            o
          </span>
          <span className={styles.letter} data-letter="m" aria-hidden="true">
            m
          </span>
          <span className={styles.letter} data-letter="e" aria-hidden="true">
            e
          </span>
          <span className={styles.gap} data-gap aria-hidden="true" />
          <span aria-hidden="true">ed</span>
          <span className={styles.of} data-of aria-hidden="true">
            of
          </span>
        </h1>
        <p className={styles.lede}>A quiet corner, full of little ideas</p>
      </section>

      <footer className={styles.status}>Made with {`<3`}</footer>

      <nav className={styles.apps} aria-label="apps">
        <div className={styles.gallery} ref={galleryRef}>
          {APPS.map((app) => {
            const pill = pillFor(appDates(app.pkg), now)
            const inner = (
              <>
                {pill === 'new' && <span className={styles.newPill}>New</span>}
                {pill === 'updated' && <span className={styles.updatedPill}>Updated</span>}
                <canvas className={styles.preview} data-kind={app.kind} aria-hidden="true" />
                <div className={styles.cardFoot}>
                  <span className={styles.name}>{app.name}</span>
                  {app.status === 'LIVE' ? (
                    <span className={styles.live}>
                      <span className={styles.dot} aria-hidden="true" />
                      LIVE
                    </span>
                  ) : (
                    <span className={styles.soonLabel}>{app.soonLabel ?? 'SOON'}</span>
                  )}
                </div>
              </>
            )
            return app.href ? (
              <a key={app.name} className={styles.card} href={app.href}>
                {inner}
              </a>
            ) : (
              <span key={app.name} className={`${styles.card} ${styles.soon}`}>
                {inner}
              </span>
            )
          })}
        </div>
      </nav>
    </main>
  )
}

/**
 * The name of whoever is playing on this device, or null. Decode-only, for
 * display: never an authorisation decision. Re-read when back restores the page
 * from the back-forward cache, since the player may have changed meanwhile.
 */
function useWhoIsPlaying(): string | null {
  const [name, setName] = useState(readPlayerName)
  useEffect(() => {
    const reread = () => setName(readPlayerName())
    window.addEventListener('pageshow', reread)
    return () => window.removeEventListener('pageshow', reread)
  }, [])
  return name
}

function readPlayerName(): string | null {
  const name = readFamilySession()?.name.trim() ?? ''
  return name.replace(/[\s\p{Cf}]/gu, '') === '' ? null : name
}

/**
 * The "of" hops across the tops of h-o-m-e, then parks in the gap so the
 * wordmark reads "home of ed". Keyframes are generated at runtime by measuring
 * each letter's centre, so the arc stays correct at any font size. Ported from
 * the 2b design reference (reference/hub-homepage/2b-reference.html); querying
 * by data-* attributes keeps it decoupled from hashed CSS-module class names.
 */
function useHopAnimation(ref: React.RefObject<HTMLHeadingElement | null>): void {
  useEffect(() => {
    const title = ref.current
    if (!title) return

    type Key = 'h' | 'o' | 'm' | 'e' | 'gap'
    const KEYS: Key[] = ['h', 'o', 'm', 'e', 'gap']
    const LETTERS = ['h', 'o', 'm', 'e'] as const

    const CONFIG = {
      duration: '4.2s',
      easing: 'cubic-bezier(.45,.05,.4,1)',
      ofScale: 0.5,
      landY: -0.4,
      squashY: -0.4,
      squashScale: [0.54, 0.44] as [number, number],
      apexY: -0.92,
      enterY: -1.15,
      restY: 0,
      restSquashScale: [0.56, 0.42] as [number, number],
      land: { h: 6, o: 18, m: 30, e: 42, gap: 56 } as Record<Key, number>,
      squashOffset: 3,
      apexOffset: -6,
      restSquashAt: 59,
      restEndAt: 63,
      enterVisibleAt: 3,
      dipDepth: 0.05,
      dipScale: [1.02, 0.93] as [number, number],
      dipSpan: 9,
      dipPeakOffset: 4,
    }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const styleTag = document.createElement('style')
    document.head.appendChild(styleTag)
    // Skip redundant rebuilds (the fonts.ready + setTimeout fallback both fire,
    // and same-size resizes). Rebuilding re-toggles data-measuring, which
    // restarts the hop — so only rebuild when the geometry actually changes.
    let lastSig = ''

    const fmt = (n: number): string => `${Number(n.toFixed(4))}em`
    const scale = (s: number | [number, number]): string =>
      Array.isArray(s) ? `scale(${s[0]},${s[1]})` : `scale(${s})`
    const tf = (xe: number, ye: number, s: number | [number, number]): string =>
      `translate(${fmt(xe)}, ${fmt(ye)}) ${scale(s)}`

    function build(): void {
      const config = CONFIG
      const ofEl = title!.querySelector<HTMLElement>('[data-of]')
      if (!ofEl) return
      const fontSize = parseFloat(getComputedStyle(title!).fontSize)
      // Cheap geometry signature, read without disturbing the animation.
      const signature = `${Math.round(title!.getBoundingClientRect().width)}/${fontSize}`
      if (signature === lastSig) return
      lastSig = signature
      title!.setAttribute('data-measuring', '')
      const titleRect = title!.getBoundingClientRect()
      const centre = (el: Element): number => {
        const rect = el.getBoundingClientRect()
        return (rect.left + rect.width / 2 - titleRect.left) / fontSize
      }
      const query = (selector: string): Element => title!.querySelector(selector)!
      const halfOfWidth = ofEl.getBoundingClientRect().width / 2 / fontSize
      const centres: Record<Key, number> = {
        h: centre(query('[data-letter="h"]')),
        o: centre(query('[data-letter="o"]')),
        m: centre(query('[data-letter="m"]')),
        e: centre(query('[data-letter="e"]')),
        gap: centre(query('[data-gap]')),
      }
      title!.removeAttribute('data-measuring')
      // Left offset that centres the "of" over each landing point.
      const offsets = {} as Record<Key, number>
      for (const key of KEYS) offsets[key] = centres[key] - halfOfWidth

      if (reduce) {
        styleTag.textContent = `[data-of]{opacity:1;transform:${tf(offsets.gap, config.restY, config.ofScale)}}`
        return
      }

      const landAt = config.land
      const frames: [number, string][] = []
      frames.push([0, `opacity:0; transform:${tf(offsets.h, config.enterY, config.ofScale)}`])
      frames.push([
        config.enterVisibleAt,
        `opacity:1; transform:${tf(offsets.h, config.enterY + 0.2, config.ofScale)}`,
      ])
      KEYS.forEach((key, index) => {
        const landPct = landAt[key]
        const landY = key === 'gap' ? config.restY : config.landY
        const squashY = key === 'gap' ? config.restY : config.squashY
        const squashScale = key === 'gap' ? config.restSquashScale : config.squashScale
        if (index > 0) {
          const prev = KEYS[index - 1]!
          frames.push([
            landPct + config.apexOffset,
            `transform:${tf((offsets[prev] + offsets[key]) / 2, config.apexY, config.ofScale)}`,
          ])
        }
        frames.push([landPct, `transform:${tf(offsets[key], landY, config.ofScale)}`])
        frames.push([
          key === 'gap' ? config.restSquashAt : landPct + config.squashOffset,
          `transform:${tf(offsets[key], squashY, squashScale)}`,
        ])
      })
      frames.push([config.restEndAt, `transform:${tf(offsets.gap, config.restY, config.ofScale)}`])
      frames.push([100, `opacity:1; transform:${tf(offsets.gap, config.restY, config.ofScale)}`])
      frames.sort((a, b) => a[0] - b[0])

      const hop = `@keyframes hop{\n${frames.map((frame) => `  ${frame[0]}%{${frame[1]}}`).join('\n')}\n}`
      const dips = LETTERS.map((key) => {
        const landPct = landAt[key]
        const start = landPct
        const end = landPct + config.dipSpan
        const peak = landPct + config.dipPeakOffset
        return `@keyframes dip${key}{\n  0%,${start}%,${end}%,100%{transform:none}\n  ${peak}%{transform:translateY(${fmt(config.dipDepth)}) ${scale(config.dipScale)}}\n}`
      }).join('\n')
      const wiring =
        '[data-measuring] [data-letter],[data-measuring] [data-of]{animation:none!important;transform:none!important}\n' +
        `[data-of]{animation:hop ${config.duration} ${config.easing} 1 both}\n` +
        LETTERS.map(
          (key) =>
            `[data-letter="${key}"]{animation:dip${key} ${config.duration} ease-in-out 1 both}`,
        ).join('\n')
      styleTag.textContent = [hop, dips, wiring].join('\n\n')
    }

    if (document.fonts) void document.fonts.ready.then(build)
    else build()
    const initial = setTimeout(build, 350)

    let timeoutFunc: ReturnType<typeof setTimeout>
    const onResize = (): void => {
      clearTimeout(timeoutFunc)
      timeoutFunc = setTimeout(build, 200)
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      clearTimeout(initial)
      clearTimeout(timeoutFunc)
      styleTag.remove()
    }
  }, [ref])
}

/**
 * Each app card carries a small live <canvas> preview of what the app does.
 * The drawers are ported from the homepage-v2 design reference
 * (reference/home-page-v2/home-of-ed.html). They read the current theme through
 * a ref every frame, so a theme toggle recolours the loops without restarting
 * them; the loops themselves start once on mount and stop on unmount.
 *
 * Under `prefers-reduced-motion: reduce` a preview draws one representative
 * frame and never schedules a frame after it - same shape as the boids app
 * (apps/boids/src/features/sim/useSimulationLoop.ts). The preference is read
 * once here, at the dispatch, and handed to every drawer as its `drive`.
 */
type DarkRef = { current: boolean }

/** 'motion' runs the rAF loop; 'still' draws one frame and stops there. */
type Drive = 'motion' | 'still'

/**
 * A running preview: stopped on unmount, repainted when something outside the
 * frame clock changes (the theme, the webfont arriving). A still `redraw` is
 * the drawer's own frame, so it costs one frame of the drawer's state - the
 * price of not splitting all eight drawers into update/paint halves.
 */
type Preview = { stop: () => void; redraw: () => void }

function usePreviews(ref: React.RefObject<HTMLDivElement | null>, theme: string): void {
  const darkRef = useRef(theme === 'dark')
  const previewsRef = useRef<Preview[]>([])
  useEffect(() => {
    darkRef.current = theme === 'dark'
    // Under 'motion' the loop picks the new colour up on its next frame, so
    // this is a no-op; a 'still' preview would otherwise keep the old theme's
    // colours forever.
    for (const preview of previewsRef.current) preview.redraw()
  }, [theme])

  useEffect(() => {
    const root = ref.current
    if (!root) return
    const canvases = Array.from(root.querySelectorAll<HTMLCanvasElement>('canvas[data-kind]'))
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const drive: Drive = reduce ? 'still' : 'motion'
    const previews = previewsRef.current
    // Delay so each canvas has its laid-out CSS size before we scale for DPR.
    const start = setTimeout(() => {
      for (const cv of canvases) {
        const kind = cv.dataset.kind
        if (kind === 'boids') previews.push(drawBoids(cv, darkRef, drive))
        else if (kind === 'magnets') previews.push(drawMagnets(cv, drive))
        else if (kind === 'word') previews.push(drawWord(cv, darkRef, drive))
        else if (kind === 'ink') previews.push(drawInk(cv, darkRef, drive))
        else if (kind === 'garden') previews.push(drawGarden(cv, darkRef, drive))
        else if (kind === 'boop') previews.push(drawBoop(cv, darkRef, drive))
        else if (kind === 'silt') previews.push(drawSilt(cv, darkRef, drive))
        else if (kind === 'armoury') previews.push(drawArmoury(cv, darkRef, drive))
        else if (kind === 'fleet') previews.push(drawFleet(cv, darkRef, drive))
        else if (kind === 'boing') previews.push(drawBoing(cv, darkRef, drive))
        else previews.push(drawIdle(cv, darkRef, drive))
      }
    }, 90)

    // Three cards paint text in Space Grotesk, which arrives over the network.
    // A motion loop picks the real face up on its next frame; a still card
    // painted once would keep the fallback face for good, so repaint when the
    // font lands. (Same reason the reduce branch of the boids sim keeps a
    // redraw hook for its ResizeObserver.)
    let gone = false
    if (document.fonts) {
      void document.fonts.ready.then(() => {
        if (gone) return
        for (const preview of previews) preview.redraw()
      })
    }

    return () => {
      gone = true
      clearTimeout(start)
      for (const preview of previews) preview.stop()
      previews.length = 0
    }
  }, [ref])
}

/**
 * Drives one preview's frame function. Under 'still' the frame runs `settle`
 * times and nothing is ever scheduled: several drawers start from an empty
 * canvas (the silt grid, the karesansui bed), so a few frames of their own
 * logic is what turns the first frame into a representative one that still
 * advertises the app.
 */
function drivePreview(frame: () => void, drive: Drive, settle = 1): Preview {
  if (drive === 'still') {
    for (let i = 0; i < settle; i++) frame()
    return { stop: () => {}, redraw: frame }
  }
  let raf = 0
  const loop = (): void => {
    frame()
    raf = requestAnimationFrame(loop)
  }
  loop()
  return { stop: () => cancelAnimationFrame(raf), redraw: () => {} }
}

type Ctx = { ctx: CanvasRenderingContext2D; w: number; h: number }

function cvctx(cv: HTMLCanvasElement): Ctx {
  const w = cv.clientWidth
  const h = cv.clientHeight
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  cv.width = w * dpr
  cv.height = h * dpr
  const ctx = cv.getContext('2d')!
  ctx.scale(dpr, dpr)
  return { ctx, w, h }
}

const ACCENT = { light: '#c07a35', dark: '#e0955f' }

function drawBoids(cv: HTMLCanvasElement, darkRef: DarkRef, drive: Drive): Preview {
  const { ctx, w, h } = cvctx(cv)
  const N = 11
  const B = Array.from({ length: N }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 1.2,
    vy: (Math.random() - 0.5) * 1.2,
  }))
  const step = (): void => {
    ctx.clearRect(0, 0, w, h)
    const col = darkRef.current ? ACCENT.dark : ACCENT.light
    for (let i = 0; i < N; i++) {
      const b = B[i]!
      let cx = 0
      let cy = 0
      let ax = 0
      let ay = 0
      let n = 0
      for (let j = 0; j < N; j++) {
        if (i === j) continue
        const o = B[j]!
        const dx = o.x - b.x
        const dy = o.y - b.y
        const d = Math.hypot(dx, dy)
        if (d < 46) {
          cx += o.x
          cy += o.y
          ax += o.vx
          ay += o.vy
          n++
          if (d < 16 && d > 0) {
            b.vx -= (dx / d) * 0.06
            b.vy -= (dy / d) * 0.06
          }
        }
      }
      if (n > 0) {
        b.vx += (ax / n - b.vx) * 0.04 + (cx / n - b.x) * 0.001
        b.vy += (ay / n - b.vy) * 0.04 + (cy / n - b.y) * 0.001
      }
      b.vx += (Math.random() - 0.5) * 0.04
      b.vy += (Math.random() - 0.5) * 0.04
      const sp = Math.hypot(b.vx, b.vy)
      if (sp > 1.5) {
        b.vx = (b.vx / sp) * 1.5
        b.vy = (b.vy / sp) * 1.5
      }
      b.x += b.vx
      b.y += b.vy
      if (b.x < 0) b.x = w
      if (b.x > w) b.x = 0
      if (b.y < 0) b.y = h
      if (b.y > h) b.y = 0
      const ang = Math.atan2(b.vy, b.vx)
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(ang)
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.moveTo(5, 0)
      ctx.lineTo(-3, 2.4)
      ctx.lineTo(-3, -2.4)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  }
  // One frame already scatters the whole flock across the card.
  return drivePreview(step, drive)
}

function drawMagnets(cv: HTMLCanvasElement, drive: Drive): Preview {
  const { ctx, w, h } = cvctx(cv)
  const cols = ['#d98a5b', '#7fa99b', '#c96a58', '#8b93b0']
  const chars = ['w', 'o', 'r', 'd']
  const n = 4
  const gap = w / (n + 1)
  const tiles = Array.from({ length: n }, (_, i) => ({
    x: gap * (i + 1),
    y: h / 2,
    ph: i * 1.3,
    ch: chars[i]!,
    col: cols[i]!,
  }))
  let t = 0
  const step = (): void => {
    ctx.clearRect(0, 0, w, h)
    t += 0.03
    for (const s of tiles) {
      const y = s.y + Math.sin(t + s.ph) * 5
      const rot = Math.sin(t * 0.8 + s.ph) * 0.13
      ctx.save()
      ctx.translate(s.x, y)
      ctx.rotate(rot)
      ctx.fillStyle = s.col
      ctx.beginPath()
      ctx.roundRect(-12, -12, 24, 24, 4)
      ctx.fill()
      ctx.fillStyle = '#2c322e'
      ctx.font = "700 14px 'Space Grotesk',sans-serif"
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(s.ch, 0, 1)
      ctx.restore()
    }
  }
  // The four lettered tiles are all there on the first frame.
  return drivePreview(step, drive)
}

function drawWord(cv: HTMLCanvasElement, darkRef: DarkRef, drive: Drive): Preview {
  const { ctx, w, h } = cvctx(cv)
  const words = ['petrichor', 'gossamer', 'susurrus', 'limerence']
  let wi = 0
  let ci = 0
  let phase: 'type' | 'hold' | 'erase' = 'type'
  let hold = 0
  // The typewriter runs on its own clock, not the frame clock.
  const tick = (): void => {
    if (phase === 'type') {
      ci++
      if (ci >= words[wi]!.length) {
        phase = 'hold'
        hold = 0
      }
    } else if (phase === 'hold') {
      hold++
      if (hold > 9) phase = 'erase'
    } else {
      ci--
      if (ci <= 0) {
        phase = 'type'
        wi = (wi + 1) % words.length
      }
    }
  }
  let iv: ReturnType<typeof setInterval> | undefined
  if (drive === 'motion') {
    iv = setInterval(tick, 120)
  } else {
    // A blank line advertises nothing, so type the first word out in full
    // before the one frame the still card gets.
    for (let i = 0; i < words[wi]!.length; i++) tick()
  }
  const loop = (): void => {
    const dark = darkRef.current
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = dark ? 'rgba(236,229,218,0.5)' : '#a6a69b'
    ctx.font = "600 8px 'Space Grotesk',sans-serif"
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('W O R D · O F · T H E · D A Y', w / 2, h / 2 - 18)
    const cur = Math.floor(Date.now() / 450) % 2 ? '_' : ' '
    ctx.fillStyle = dark ? '#ece5da' : '#2c322e'
    ctx.font = "700 17px 'Space Grotesk',sans-serif"
    ctx.fillText(words[wi]!.slice(0, ci) + cur, w / 2, h / 2 + 4)
  }
  const preview = drivePreview(loop, drive)
  return {
    redraw: preview.redraw,
    stop: () => {
      if (iv !== undefined) clearInterval(iv)
      preview.stop()
    },
  }
}

// espy: an ink blot that breathes gently, with a couple of stray splats and a
// pair of eyes — the app in miniature. Ink + eye colours track the hub theme so
// the blot reads on the card in both light and dark.
function drawInk(cv: HTMLCanvasElement, darkRef: DarkRef, drive: Drive): Preview {
  const { ctx, w, h } = cvctx(cv)
  const cx = w / 2
  const cy = h / 2 + 2
  const N = 16
  const R = 25
  const blob = Array.from({ length: N }, (_, i) => ({
    a: (i / N) * Math.PI * 2,
    r: R * (0.82 + Math.random() * 0.34),
  }))
  const splats = Array.from({ length: 3 }, () => ({
    dx: (Math.random() - 0.5) * 78,
    dy: (Math.random() - 0.5) * 46,
    r: 1.5 + Math.random() * 3,
  }))
  let t = 0
  const step = (): void => {
    const dark = darkRef.current
    const ink = dark ? '#ece5da' : '#2c322e'
    const sclera = dark ? '#2b2d27' : '#f3ede2'
    ctx.clearRect(0, 0, w, h)
    t += 0.02
    const breathe = 1 + Math.sin(t) * 0.03
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(breathe, breathe)
    ctx.fillStyle = ink
    ctx.beginPath()
    blob.forEach((p, i) => {
      const x = Math.cos(p.a) * p.r
      const y = Math.sin(p.a) * p.r
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.closePath()
    ctx.fill()
    for (const s of splats) {
      ctx.beginPath()
      ctx.arc(s.dx, s.dy, s.r, 0, 6.28)
      ctx.fill()
    }
    const eye = (ex: number): void => {
      ctx.fillStyle = sclera
      ctx.beginPath()
      ctx.arc(ex, -6, 5, 0, 6.28)
      ctx.fill()
      ctx.fillStyle = ink
      ctx.beginPath()
      ctx.arc(ex + 1, -5, 2, 0, 6.28)
      ctx.fill()
    }
    eye(-8)
    eye(9)
    ctx.restore()
  }
  // The blot, its splats and the eyes are all on the first frame.
  return drivePreview(step, drive)
}

// karesansui: a single marble grooves a gold rosette into a round sand bed, holds,
// then fades away (the clearing rake) and redraws — the "many pens, one garden"
// app in miniature. Groove colour tracks the hub theme.
function drawGarden(cv: HTMLCanvasElement, darkRef: DarkRef, drive: Drive): Preview {
  const { ctx, w, h } = cvctx(cv)
  const cx = w / 2
  const cy = h / 2
  const bedR = Math.min(w, h) * 0.4
  const carrierR = bedR * 0.5
  const penR = bedR * 0.33
  const FREQ = 5 // integer ⇒ the rosette closes in one carrier turn
  const STEPS = 240
  const point = (t: number): [number, number] => [
    cx + carrierR * Math.cos(t) + penR * Math.cos(FREQ * t),
    cy + carrierR * Math.sin(t) - penR * Math.sin(FREQ * t),
  ]
  let prog = 0
  let phase: 'draw' | 'hold' | 'fade' = 'draw'
  let hold = 0
  let alpha = 1
  const step = (): void => {
    const dark = darkRef.current
    const groove = dark ? ACCENT.dark : ACCENT.light
    const rim = dark ? 'rgba(236,229,218,0.14)' : 'rgba(44,50,46,0.12)'
    ctx.clearRect(0, 0, w, h)
    // The sand bed.
    ctx.strokeStyle = rim
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(cx, cy, bedR, 0, 6.28)
    ctx.stroke()
    // The groove traced so far.
    const upto = Math.floor(STEPS * prog)
    ctx.globalAlpha = alpha
    ctx.strokeStyle = groove
    ctx.lineWidth = 1.6
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.beginPath()
    for (let i = 0; i <= upto; i++) {
      const [x, y] = point((i / STEPS) * Math.PI * 2)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    // The marble at the tip while it's still carving.
    if (phase === 'draw' && upto > 0) {
      const [mx, my] = point((upto / STEPS) * Math.PI * 2)
      ctx.globalAlpha = 1
      ctx.fillStyle = '#f0c85a'
      ctx.beginPath()
      ctx.arc(mx, my, 2.6, 0, 6.28)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    if (phase === 'draw') {
      prog += 0.015
      if (prog >= 1) {
        prog = 1
        phase = 'hold'
        hold = 0
      }
    } else if (phase === 'hold') {
      hold++
      if (hold > 50) phase = 'fade'
    } else {
      alpha -= 0.02
      if (alpha <= 0) {
        alpha = 1
        prog = 0
        phase = 'draw'
      }
    }
  }
  // The first frame is a bare sand bed; 55 carve the rosette most of the way
  // round, marble still at the tip, which is the picture worth stopping on.
  return drivePreview(step, drive, 55)
}

// boop: a tiny four-step groove — coloured note cells brighten and swell in
// turn as an implied playhead advances, echoing the step-sequencer at boop's
// heart. The pulse is a smooth scale/alpha curve rather than an on/off flash,
// so the preview never strobes.
function drawBoop(cv: HTMLCanvasElement, darkRef: DarkRef, drive: Drive): Preview {
  const { ctx, w, h } = cvctx(cv)
  const NOTES = ['#FF6B5C', '#FFB03A', '#6FE0A8', '#B78BFF']
  const STEPS = NOTES.length
  const cellW = w / (STEPS + 1)
  const cy = h / 2
  let t = 0
  const step = (): void => {
    const dark = darkRef.current
    ctx.clearRect(0, 0, w, h)
    t += 0.02
    const beat = (t / 0.9) % STEPS
    for (let i = 0; i < STEPS; i++) {
      const cx = cellW * (i + 1)
      const dist = Math.min(Math.abs(beat - i), STEPS - Math.abs(beat - i))
      const hit = Math.max(0, 1 - dist * 2.4)
      const scale = 1 + hit * 0.35
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(scale, scale)
      ctx.globalAlpha = dark ? 0.5 + hit * 0.5 : 0.4 + hit * 0.6
      ctx.fillStyle = NOTES[i]!
      ctx.beginPath()
      ctx.roundRect(-9, -9, 18, 18, 5)
      ctx.fill()
      ctx.restore()
    }
    ctx.globalAlpha = 1
  }
  // The first frame already has all four cells with the playhead on the first,
  // so it needs no settling.
  return drivePreview(step, drive)
}

// silt: grains of sand fall from the top, pile up, and settle into small
// slopes — the falling-sand playground in miniature. Runs a tiny falling-sand
// cellular automaton on a coarse grid; once the pile nears the top the grid
// clears and the loop starts over. Grain colour tracks the hub theme.
function drawSilt(cv: HTMLCanvasElement, darkRef: DarkRef, drive: Drive): Preview {
  const { ctx, w, h } = cvctx(cv)
  const cols = 22
  const rows = 16
  const cell = Math.min(w / cols, h / rows)
  const offX = (w - cell * cols) / 2
  const offY = (h - cell * rows) / 2
  const makeGrid = (): boolean[][] =>
    Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false))
  let grid = makeGrid()
  let frame = 0
  const step = (): void => {
    frame++
    if (frame % 3 === 0) {
      const x = Math.floor(Math.random() * cols)
      const row = grid[0]!
      if (!row[x]) row[x] = true
    }
    for (let y = rows - 2; y >= 0; y--) {
      const row = grid[y]!
      const below = grid[y + 1]!
      for (let x = 0; x < cols; x++) {
        if (!row[x]) continue
        if (!below[x]) {
          below[x] = true
          row[x] = false
          continue
        }
        const dir = Math.random() < 0.5 ? -1 : 1
        const first = x + dir
        const second = x - dir
        if (first >= 0 && first < cols && !below[first]) {
          below[first] = true
          row[x] = false
        } else if (second >= 0 && second < cols && !below[second]) {
          below[second] = true
          row[x] = false
        }
      }
    }
    const topRow = grid[1]!
    const filled = topRow.reduce((n, cellFilled) => n + (cellFilled ? 1 : 0), 0)
    if (filled > cols * 0.6) {
      grid = makeGrid()
    }

    const col = darkRef.current ? ACCENT.dark : ACCENT.light
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = col
    for (let y = 0; y < rows; y++) {
      const row = grid[y]!
      for (let x = 0; x < cols; x++) {
        if (row[x]) ctx.fillRect(offX + x * cell, offY + y * cell, cell - 0.5, cell - 0.5)
      }
    }
  }
  // The grid starts empty and a grain only spawns every third frame, so the
  // still card needs enough frames for a settled pile (~60 grains, well short
  // of the reset threshold).
  return drivePreview(step, drive, 190)
}

// armoury: a wand and a sword crossed above a potion flask. The wand's tip glows and sheds
// sparks; every few seconds a glint runs up the sword's edge and a bubble rises in the flask.
function drawArmoury(cv: HTMLCanvasElement, darkRef: DarkRef, drive: Drive): Preview {
  const { ctx, w, h } = cvctx(cv)
  const CORES = ['#ffc95c', '#8fe3ff', '#6dff9c', '#c49bff', '#ff7a45']
  const base = { x: w * 0.2, y: h * 0.74 }
  const tip = { x: w * 0.76, y: h * 0.3 }
  const angle = Math.atan2(tip.y - base.y, tip.x - base.x)
  const length = Math.hypot(tip.x - base.x, tip.y - base.y)
  const pommel = { x: w * 0.78, y: h * 0.8 }
  const point = { x: w * 0.22, y: h * 0.18 }
  const swordAngle = Math.atan2(point.y - pommel.y, point.x - pommel.x)
  const swordLength = Math.hypot(point.x - pommel.x, point.y - pommel.y)
  const guard = 22
  const taper = swordLength * 0.84
  const edgeY = (x: number): number =>
    x < taper
      ? -5 + (1 * (x - guard)) / (taper - guard)
      : (-4 * (swordLength - x)) / (swordLength - taper)
  const POURS: [string, number][] = [
    ['#f5bd3a', 22],
    ['#e0479a', 12.5],
    ['#c7b2f0', 6.5],
  ]
  const flask = { x: w * 0.5, y: h * 0.95 }
  let t = 0
  const step = (): void => {
    const dark = darkRef.current
    ctx.clearRect(0, 0, w, h)
    t += 0.016
    const core = CORES[Math.floor(t / 3) % CORES.length]!

    ctx.save()
    ctx.translate(pommel.x, pommel.y)
    ctx.rotate(swordAngle)
    const blade = (side: number): void => {
      ctx.beginPath()
      ctx.moveTo(guard, 0)
      ctx.lineTo(guard, 5 * side)
      ctx.lineTo(taper, 4 * side)
      ctx.lineTo(swordLength, 0)
      ctx.closePath()
    }
    ctx.fillStyle = dark ? '#a7afb8' : '#8b949e'
    blade(1)
    ctx.fill()
    ctx.fillStyle = dark ? '#dde2e7' : '#b4bbc3'
    blade(-1)
    ctx.fill()
    ctx.strokeStyle = dark ? '#7f8891' : '#646c75'
    ctx.lineWidth = 0.9
    ctx.beginPath()
    ctx.moveTo(guard + 2, 0)
    ctx.lineTo(taper * 0.92, 0)
    ctx.stroke()

    const glint = (t % 4.5) - 3
    if (glint > 0 && glint < 0.6) {
      const along = guard + (swordLength - guard) * (glint / 0.6)
      const reach = swordLength * 0.05
      const shine = ctx.createLinearGradient(along - reach, 0, along + reach, 0)
      shine.addColorStop(0, 'rgba(255,255,255,0)')
      shine.addColorStop(0.5, 'rgba(255,255,255,0.95)')
      shine.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.strokeStyle = shine
      ctx.lineWidth = 1.6
      ctx.beginPath()
      for (let i = 0; i <= 4; i++) {
        const x = Math.min(swordLength, Math.max(guard, along - reach + (reach * i) / 2))
        ctx.lineTo(x, edgeY(x))
      }
      ctx.stroke()
      const spot = ctx.createRadialGradient(along, edgeY(along), 0, along, edgeY(along), 4)
      spot.addColorStop(0, 'rgba(255,255,255,0.8)')
      spot.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = spot
      ctx.beginPath()
      ctx.arc(along, edgeY(along), 4, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.fillStyle = dark ? '#6e5140' : '#4a3426'
    ctx.fillRect(2, -2.6, guard - 4, 5.2)
    ctx.fillStyle = dark ? '#d4ac5a' : '#b08a3e'
    ctx.beginPath()
    ctx.roundRect(guard - 3, -11, 3.2, 22, 1.6)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(0, 0, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    ctx.save()
    ctx.translate(base.x, base.y)
    ctx.rotate(angle)
    ctx.fillStyle = dark ? '#b07a4f' : '#8a5a36'
    ctx.beginPath()
    ctx.moveTo(0, -4.5)
    ctx.lineTo(length, -2)
    ctx.lineTo(length, 2)
    ctx.lineTo(0, 4.5)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = dark ? '#6b4329' : '#5a3a22'
    ctx.fillRect(0, -5, length * 0.3, 10)
    for (const at of [0.08, 0.3, 0.34]) ctx.fillRect(length * at, -6, 2.5, 12)
    ctx.restore()

    ctx.save()
    ctx.translate(flask.x, flask.y)
    ctx.beginPath()
    ctx.moveTo(-2.4, -32)
    ctx.lineTo(-2.4, -27)
    ctx.bezierCurveTo(-2.4, -22, -10, -16, -10, -10)
    ctx.arc(0, -10, 10, Math.PI, 0, true)
    ctx.bezierCurveTo(10, -16, 2.4, -22, 2.4, -27)
    ctx.lineTo(2.4, -32)
    ctx.fillStyle = dark ? 'rgba(236,229,218,0.12)' : 'rgba(255,255,255,0.45)'
    ctx.fill()
    ctx.save()
    ctx.clip()
    for (const [pour, level] of POURS) {
      ctx.fillStyle = pour
      ctx.fillRect(-11, -level, 22, level)
    }
    ctx.restore()
    ctx.strokeStyle = dark ? 'rgba(236,229,218,0.7)' : 'rgba(44,50,46,0.55)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.fillStyle = dark ? '#c9a077' : '#a97c50'
    ctx.fillRect(-2, -36, 4, 5.5)
    ctx.lineWidth = 1.4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-3.6, -32)
    ctx.lineTo(3.6, -32)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.arc(0, -10, 7, Math.PI * 0.8, Math.PI * 1.15)
    ctx.stroke()
    const rise = (t % 4) / 1.4
    if (rise < 1) {
      ctx.globalAlpha = 0.9 * Math.min(1, 3 * Math.sin(Math.PI * rise))
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(1.5 * Math.sin(rise * 7), -4 - rise * 15, 1.3, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    const pulse = 0.8 + 0.2 * Math.sin(t * 3)
    const glow = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 26 * pulse)
    glow.addColorStop(0, core)
    glow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(tip.x, tip.y, 26 * pulse, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = core
    for (let i = 0; i < 6; i++) {
      const a = t * 0.9 + (i * Math.PI * 2) / 6
      const r = 12 + 8 * Math.sin(t * 1.7 + i)
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2.3 + i * 1.3)
      ctx.beginPath()
      ctx.arc(tip.x + Math.cos(a) * r, tip.y + Math.sin(a) * r, 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
  return drivePreview(step, drive)
}

// fleet: planets as pies in Fleet's Deep space colours. Your planet picks three of its four
// slices, sends them as a fleet to the foe's planet, and the foe's planet changes hands.
function drawFleet(cv: HTMLCanvasElement, darkRef: DarkRef, drive: Drive): Preview {
  const { ctx, w, h } = cvctx(cv)
  const YOU = { fill: '#1e3c96', ring: '#3a96ec' }
  const FOE = { fill: '#8a2a16', ring: '#ff7a45' }
  const NEUTRAL = '#4c5266'
  const NAVY = '#0e1228'
  const TAU = Math.PI * 2
  const TOP = -Math.PI / 2
  const spread = Math.min(w * 0.6, 170)
  const home = { x: w / 2 - spread / 2, y: h * 0.4, r: 20 }
  const foe = { x: w / 2 + spread / 2, y: h * 0.4, r: 15 }
  const neutral = { x: w / 2, y: h * 0.78, r: 11 }
  const CUT = 4
  const PICKS = [0.8, 1.3, 1.8]
  const SEND = 2.6
  const LAND = 4.8
  const HOME_REGROWS = LAND + 0.8
  const FOE_REGROWS = LAND + 1.6
  const LOOP = 7.6
  let t = drive === 'still' ? 3.7 : 0

  const clamp01 = (p: number): number => Math.min(1, Math.max(0, p))
  const ease = (p: number): number => p * p * (3 - 2 * p)
  const disc = (x: number, y: number, r: number, fill: string): void => {
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.fill()
  }
  const ring = (x: number, y: number, r: number, colour: string, dashed: boolean): void => {
    ctx.save()
    ctx.lineWidth = 1.8
    ctx.strokeStyle = colour
    if (dashed) ctx.setLineDash([4, 3])
    ctx.beginPath()
    ctx.arc(x, y, r + 3.5, 0, TAU)
    ctx.stroke()
    ctx.restore()
  }
  const count = (ships: number, x: number, y: number, px: number, onPaper = false): void => {
    ctx.font = `800 ${px}px ui-rounded, 'SF Pro Rounded', system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (onPaper && !darkRef.current) {
      ctx.fillStyle = NAVY
      ctx.fillText(String(ships), x, y)
      return
    }
    ctx.lineJoin = 'round'
    ctx.strokeStyle = 'rgba(8,12,32,0.85)'
    ctx.lineWidth = 3
    ctx.strokeText(String(ships), x, y)
    ctx.fillStyle = '#fff'
    ctx.fillText(String(ships), x, y)
  }
  const dart = (x: number, y: number, heading: number, outline: string): void => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(heading)
    ctx.beginPath()
    ctx.moveTo(6, 0)
    ctx.lineTo(-4.2, 3.7)
    ctx.lineTo(-2.1, 0)
    ctx.lineTo(-4.2, -3.7)
    ctx.closePath()
    ctx.fillStyle = YOU.ring
    ctx.fill()
    ctx.strokeStyle = outline
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
  }

  const step = (): void => {
    const dark = darkRef.current
    if (drive === 'motion') t = (t + 0.016) % LOOP
    ctx.clearRect(0, 0, w, h)
    const fade = Math.min(1, t / 0.3, (LOOP - t) / 0.4)
    ctx.globalAlpha = fade

    disc(neutral.x, neutral.y, neutral.r, NEUTRAL)
    count(4, neutral.x, neutral.y, 11)

    const captured = clamp01((t - LAND) / 0.3)
    disc(foe.x, foe.y, foe.r, FOE.fill)
    ring(foe.x, foe.y, foe.r, FOE.ring, true)
    if (captured > 0) {
      ctx.globalAlpha = fade * captured
      disc(foe.x, foe.y, foe.r, YOU.fill)
      ring(foe.x, foe.y, foe.r, YOU.ring, false)
      ctx.globalAlpha = fade
    }
    const landing = (t - LAND) / 0.6
    if (landing > 0 && landing < 1) {
      ctx.globalAlpha = fade * (1 - landing)
      ctx.strokeStyle = YOU.ring
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(foe.x, foe.y, foe.r + 3.5 + landing * 9, 0, TAU)
      ctx.stroke()
      ctx.globalAlpha = fade
    }
    count(t < LAND ? 5 : t < FOE_REGROWS ? 4 : 5, foe.x, foe.y, 12)

    const span = TAU / CUT
    disc(home.x, home.y, home.r, YOU.fill)
    if (t < SEND) {
      ctx.fillStyle = '#fff'
      ctx.strokeStyle = YOU.ring
      ctx.lineWidth = 1.2
      PICKS.forEach((at, i) => {
        const filling = clamp01((t - at) / 0.25)
        if (filling === 0) return
        ctx.beginPath()
        ctx.moveTo(home.x, home.y)
        ctx.arc(home.x, home.y, home.r * ease(filling), TOP + i * span, TOP + (i + 1) * span)
        ctx.closePath()
        ctx.fill()
        if (!dark) ctx.stroke()
      })
    }
    ctx.lineCap = 'round'
    ctx.beginPath()
    for (let i = 0; i < CUT; i++) {
      ctx.moveTo(home.x, home.y)
      ctx.lineTo(
        home.x + Math.cos(TOP + i * span) * home.r,
        home.y + Math.sin(TOP + i * span) * home.r,
      )
    }
    ctx.strokeStyle = '#c9d8ff'
    ctx.lineWidth = 2.2
    ctx.stroke()
    ctx.strokeStyle = NAVY
    ctx.lineWidth = 1
    ctx.stroke()
    ring(home.x, home.y, home.r, YOU.ring, false)
    count(t < SEND ? 12 : t < HOME_REGROWS ? 3 : 4, home.x, home.y + home.r + 12, 12, true)

    if (t >= SEND && t < LAND) {
      const p = ease((t - SEND) / (LAND - SEND))
      const fromX = home.x + home.r + 6
      const toX = foe.x - foe.r - 4
      const x = fromX + (toX - fromX) * p
      const y = home.y - Math.sin(Math.PI * p) * 8
      const heading = Math.atan2(-Math.cos(Math.PI * p) * 8 * Math.PI, toX - fromX)
      const cos = Math.cos(heading)
      const sin = Math.sin(heading)
      const outline = dark ? 'rgba(255,255,255,0.85)' : 'rgba(14,18,40,0.75)'
      for (const [dx, dy] of [
        [0, 0],
        [-9, -6],
        [-9, 6],
      ] as const) {
        dart(x + dx * cos - dy * sin, y + dx * sin + dy * cos, heading, outline)
      }
      count(9, x - 5 * cos - 14 * sin, y + 14 * cos - 5 * sin, 11, true)
    }
    ctx.globalAlpha = 1
  }
  return drivePreview(step, drive)
}

function drawBoing(cv: HTMLCanvasElement, darkRef: DarkRef, drive: Drive): Preview {
  const { ctx, w, h } = cvctx(cv)
  const SIDES = ['#f28c28', '#1fa99c'] as const
  const GOLD = '#ffc83a'
  const TAU = Math.PI * 2
  const GRAVITY = 0.08
  const SWING = 0.05
  const SHOT_SPEED = 2.6
  const HITS_TO_BREAK = 3
  const BURST_FRAMES = 60
  const STILL_FRAME = 270
  const x0 = 6
  const x1 = w - 6
  const y0 = 6
  const y1 = h - 6
  const cores = [
    { x: x0 + 17, y: y1 - 15, hits: 0 },
    { x: x1 - 17, y: y1 - 15, hits: 0 },
  ]
  const CORE_R = 10
  const cannons = [
    { x: x0 + 15, y: y0 + 18, phase: 0 },
    { x: x1 - 15, y: y0 + 18, phase: Math.PI },
  ]
  const pegs = [
    { x: w / 2, y: h * 0.52, r: 7 },
    { x: w / 2 - 26, y: h * 0.3, r: 4 },
    { x: w / 2 + 26, y: h * 0.3, r: 4 },
  ]
  const MARBLE_R = 4
  const start = (): { x: number; y: number; vx: number; vy: number; side: number }[] => [
    { x: w * 0.3, y: y0 + 10, vx: 1.3, vy: 0, side: 0 },
    { x: w * 0.4, y: y0 + 30, vx: -0.9, vy: -1, side: 0 },
    { x: w * 0.7, y: y0 + 14, vx: -1.2, vy: 0, side: 1 },
    { x: w * 0.6, y: y0 + 34, vx: 1, vy: -0.8, side: 1 },
  ]
  let marbles = start()
  let shots: { x: number; y: number; vx: number; vy: number; side: number }[] = []
  let flashes: { at: number; age: number }[] = []
  let broken = -1
  let burst = 0
  let f = 0

  const aimOf = (side: number): number => {
    const c = cannons[side]!
    const target = cores[1 - side]!
    return Math.atan2(target.y - c.y, target.x - c.x)
  }
  const bounceOff = (
    m: { x: number; y: number; vx: number; vy: number },
    cx: number,
    cy: number,
    r: number,
  ): void => {
    const dx = m.x - cx
    const dy = m.y - cy
    const d = Math.hypot(dx, dy)
    if (d === 0 || d >= r + MARBLE_R) return
    const nx = dx / d
    const ny = dy / d
    m.x = cx + nx * (r + MARBLE_R)
    m.y = cy + ny * (r + MARBLE_R)
    const along = m.vx * nx + m.vy * ny
    if (along < 0) {
      m.vx -= 2 * along * nx
      m.vy -= 2 * along * ny
    }
  }

  const simulate = (): void => {
    f++
    for (let sub = 0; sub < 2; sub++) {
      for (const m of marbles) {
        m.vy += GRAVITY / 2
        m.x += m.vx / 2
        m.y += m.vy / 2
        m.x = Math.min(Math.max(m.x, x0 + MARBLE_R), x1 - MARBLE_R)
        if (m.x === x0 + MARBLE_R) m.vx = Math.abs(m.vx)
        if (m.x === x1 - MARBLE_R) m.vx = -Math.abs(m.vx)
        m.y = Math.min(Math.max(m.y, y0 + MARBLE_R), y1 - MARBLE_R)
        if (m.y === y0 + MARBLE_R) m.vy = Math.abs(m.vy)
        if (m.y === y1 - MARBLE_R) m.vy = -Math.abs(m.vy)
        for (const p of pegs) bounceOff(m, p.x, p.y, p.r)
        cores.forEach((c, i) => {
          if (i !== broken) bounceOff(m, c.x, c.y, CORE_R)
        })
      }
    }
    if (broken < 0) {
      cannons.forEach((c, side) => {
        const before = Math.sin((f - 1) * SWING + c.phase)
        const now = Math.sin(f * SWING + c.phase)
        if (before < 0 && now >= 0) {
          const a = aimOf(side)
          shots.push({
            x: c.x + Math.cos(a) * 14,
            y: c.y + Math.sin(a) * 14,
            vx: Math.cos(a) * SHOT_SPEED,
            vy: Math.sin(a) * SHOT_SPEED,
            side,
          })
        }
      })
    }
    shots = shots.filter((s) => {
      s.x += s.vx
      s.y += s.vy
      const target = cores[1 - s.side]!
      if (Math.hypot(s.x - target.x, s.y - target.y) > CORE_R) return true
      if (broken < 0) {
        target.hits++
        flashes.push({ at: 1 - s.side, age: 0 })
        if (target.hits >= HITS_TO_BREAK) broken = 1 - s.side
      }
      return false
    })
    flashes = flashes.filter((fl) => ++fl.age < 16)
    if (broken >= 0 && ++burst > BURST_FRAMES) {
      broken = -1
      burst = 0
      shots = []
      marbles = start()
      for (const c of cores) c.hits = 0
    }
  }

  const paint = (): void => {
    const dark = darkRef.current
    const ink = dark ? '#ece5da' : '#2d2a3a'
    ctx.clearRect(0, 0, w, h)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'

    ctx.beginPath()
    ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 8)
    ctx.fillStyle = dark ? 'rgba(236,229,218,0.06)' : '#f3ead6'
    ctx.fill()
    ctx.strokeStyle = dark ? 'rgba(236,229,218,0.35)' : 'rgba(45,42,58,0.35)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    for (const p of pegs) {
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, TAU)
      ctx.fillStyle = '#fffaf0'
      ctx.fill()
      ctx.strokeStyle = ink
      ctx.lineWidth = 1.3
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r * 0.4, 0, TAU)
      ctx.fillStyle = GOLD
      ctx.fill()
    }

    cores.forEach((c, i) => {
      if (i === broken) {
        const p = burst / BURST_FRAMES
        ctx.globalAlpha = Math.max(0, 1 - p * 1.6)
        ctx.fillStyle = SIDES[i]!
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * TAU + 0.3
          const d = 4 + p * 34
          ctx.fillRect(c.x + Math.cos(a) * d - 2, c.y + Math.sin(a) * d - 2, 4, 4)
        }
        ctx.globalAlpha = 1
        return
      }
      const s = CORE_R
      ctx.beginPath()
      ctx.roundRect(c.x - s, c.y - s, s * 2, s * 2, 5)
      ctx.fillStyle = SIDES[i]!
      ctx.fill()
      ctx.strokeStyle = ink
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(c.x, c.y, s * 0.42, 0, TAU)
      ctx.fillStyle = '#fffaf0'
      ctx.fill()
      ctx.strokeStyle = ink
      ctx.lineWidth = 1.1
      for (let k = 0; k < c.hits; k++) {
        const a = k * 2.2 + (i === 0 ? 0.5 : 2.6)
        const nx = Math.cos(a)
        const ny = Math.sin(a)
        ctx.beginPath()
        ctx.moveTo(c.x + nx * 2, c.y + ny * 2)
        ctx.lineTo(c.x + nx * 5 - ny * 2.5, c.y + ny * 5 + nx * 2.5)
        ctx.lineTo(c.x + nx * 9.5, c.y + ny * 9.5)
        ctx.stroke()
      }
    })

    for (const fl of flashes) {
      const c = cores[fl.at]!
      ctx.globalAlpha = 1 - fl.age / 16
      ctx.strokeStyle = GOLD
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(c.x, c.y, CORE_R + 2 + fl.age * 0.9, 0, TAU)
      ctx.stroke()
      ctx.globalAlpha = 1
    }

    for (const m of marbles) {
      ctx.beginPath()
      ctx.arc(m.x, m.y, MARBLE_R, 0, TAU)
      ctx.fillStyle = SIDES[m.side]!
      ctx.fill()
      ctx.strokeStyle = ink
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(m.x - 1.3, m.y - 1.3, 1.1, 0, TAU)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
    }

    cannons.forEach((c, side) => {
      const a = aimOf(side) + Math.sin(f * SWING + c.phase) * 0.45
      ctx.save()
      ctx.translate(c.x, c.y)
      ctx.rotate(a)
      ctx.beginPath()
      ctx.roundRect(-2, -3.5, 16, 7, 3)
      ctx.fillStyle = '#4a4560'
      ctx.fill()
      ctx.strokeStyle = ink
      ctx.lineWidth = 1.3
      ctx.stroke()
      ctx.restore()
      ctx.beginPath()
      ctx.arc(c.x, c.y, 6, 0, TAU)
      ctx.fillStyle = SIDES[side]!
      ctx.fill()
      ctx.strokeStyle = ink
      ctx.lineWidth = 1.3
      ctx.stroke()
    })

    for (const s of shots) {
      ctx.beginPath()
      ctx.arc(s.x, s.y, 2.8, 0, TAU)
      ctx.fillStyle = ink
      ctx.fill()
      ctx.strokeStyle = SIDES[s.side]!
      ctx.lineWidth = 1.4
      ctx.stroke()
    }
  }

  if (drive === 'still') for (let i = 0; i < STILL_FRAME; i++) simulate()
  const step = (): void => {
    if (drive === 'motion') simulate()
    paint()
  }
  return drivePreview(step, drive)
}

function drawIdle(cv: HTMLCanvasElement, darkRef: DarkRef, drive: Drive): Preview {
  const { ctx, w, h } = cvctx(cv)
  let t = 0
  const step = (): void => {
    const dark = darkRef.current
    ctx.clearRect(0, 0, w, h)
    t += 0.02
    const r = 9 + Math.sin(t) * 3
    ctx.strokeStyle = dark ? 'rgba(236,229,218,0.28)' : 'rgba(44,50,46,0.2)'
    ctx.lineWidth = 1.5
    ctx.setLineDash([3, 4])
    ctx.beginPath()
    ctx.arc(w / 2, h / 2 - 4, r, 0, 6.28)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = dark ? 'rgba(236,229,218,0.4)' : 'rgba(44,50,46,0.28)'
    ctx.font = "600 8px 'Space Grotesk',sans-serif"
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('IN THE WORKS', w / 2, h / 2 + 20)
  }
  // The dashed ring and its label are both on the first frame.
  return drivePreview(step, drive)
}
