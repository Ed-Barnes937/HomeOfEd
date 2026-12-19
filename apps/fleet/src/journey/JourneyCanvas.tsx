import { useEffect, useRef } from 'react'

import { JOURNEY_HOOK_KEY, type JourneyTestHook } from '../board/testHook.ts'
import type { Theme } from '../themes/theme.ts'
import type { JourneyStop } from './journey.ts'
import styles from './JourneyCanvas.module.scss'
import { journeyLayout, stopAt, toughLayout } from './journeyLayout.ts'

interface JourneyCanvasProps {
  theme: Theme
  stops: readonly JourneyStop[]
  onPlay: (level: number) => void
  onTough: (level: number) => void
  onSandbox: () => void
}

export function JourneyCanvas({ theme, stops, onPlay, onTough, onSandbox }: JourneyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const discs = () => journeyLayout(canvas.clientWidth, canvas.clientHeight, stops.length)
    const toughDiscs = () => toughLayout(canvas.clientWidth, canvas.clientHeight, stops.length)
    const shownTough = (stop: JourneyStop) =>
      stop.kind === 'level' && stop.tough && stop.tough !== 'locked' ? stop.tough : null

    const draw = () => {
      canvas.width = Math.round(canvas.clientWidth * window.devicePixelRatio)
      canvas.height = Math.round(canvas.clientHeight * window.devicePixelRatio)
      const ratio = canvas.width / Math.max(1, canvas.clientWidth)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      theme.drawBackground(ctx, canvas.clientWidth, canvas.clientHeight)
      const toughs = toughDiscs()
      theme.drawJourney(
        ctx,
        discs().map((disc, i) => {
          const tough = shownTough(stops[i]!)
          return {
            ...disc,
            state: stops[i]!.state,
            sandbox: stops[i]!.kind === 'sandbox',
            ...(tough && { tough: { ...toughs[i]!, state: tough } }),
          }
        }),
      )
    }
    let shown = true
    draw()
    void theme.ready?.then(() => {
      if (shown) draw()
    })
    window.addEventListener('resize', draw)

    const onClick = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const toughs = toughDiscs()
      const shown = stops.flatMap((stop, i) =>
        stop.kind === 'level' && shownTough(stop) ? [{ level: stop.level, disc: toughs[i]! }] : [],
      )
      const point = { x: event.clientX - rect.left, y: event.clientY - rect.top }
      const hit = stopAt([...discs(), ...shown.map((tough) => tough.disc)], point)
      if (hit !== null && hit >= stops.length) return onTough(shown[hit - stops.length]!.level)
      const stop = hit === null ? null : stops[hit]
      if (stop?.kind === 'level' && stop.state !== 'locked') onPlay(stop.level)
      if (stop?.kind === 'sandbox' && stop.state !== 'locked') onSandbox()
    }
    canvas.addEventListener('click', onClick)

    const hook: JourneyTestHook = {
      stops: () => {
        const toughs = toughDiscs()
        return discs().map((disc, i) => {
          const stop = stops[i]!
          const toughDisc = stop.kind === 'level' && stop.tough ? toughs[i] : undefined
          return { ...stop, ...disc, ...(toughDisc && { toughDisc }) }
        })
      },
    }
    ;(canvas as unknown as Record<string, JourneyTestHook>)[JOURNEY_HOOK_KEY] = hook

    return () => {
      shown = false
      window.removeEventListener('resize', draw)
      canvas.removeEventListener('click', onClick)
    }
  }, [theme, stops, onPlay, onTough, onSandbox])

  return (
    <canvas
      ref={canvasRef}
      className={styles.journey}
      data-testid="journey-canvas"
      aria-label={theme.journeyName}
    />
  )
}
