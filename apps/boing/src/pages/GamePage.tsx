import { useContext, useEffect, useRef } from 'react'

import { type Snapshot } from '../engine/index.ts'
import { playOnScreen } from '../runner/onScreen/index.ts'
import { createStage, FIRST_OPEN_SIDES, toyBox } from '../themes/index.ts'
import styles from './GamePage.module.scss'
import { HAND_BUILT_MAP } from './handBuiltMap.ts'
import { SeedContext } from './seed.ts'

export function GamePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const nextSeed = useContext(SeedContext)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const stage = createStage(canvas, toyBox, FIRST_OPEN_SIDES)
    let stopPlaying: (() => void) | null = null
    let left = false
    const draw = (snapshot: Snapshot) => stage.draw(snapshot)
    void playOnScreen({ canvas, map: HAND_BUILT_MAP, seed: nextSeed(), draw }).then((stop) => {
      if (left) stop()
      else stopPlaying = stop
    })
    return () => {
      left = true
      stopPlaying?.()
      stage.destroy()
    }
  }, [nextSeed])

  return (
    <main data-testid="game-page" className={styles.page}>
      <canvas data-testid="arena" ref={canvasRef} className={styles.arena} />
    </main>
  )
}
