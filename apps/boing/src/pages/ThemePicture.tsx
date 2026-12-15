import { useEffect, useRef } from 'react'

import {
  createStage,
  PICKER_SCENE,
  PICKER_VIEW,
  type SidePair,
  sidesIn,
  type Theme,
} from '../themes/index.ts'

interface ThemePictureProps {
  readonly theme: Theme
  readonly pair: SidePair
  readonly className?: string
}

export function ThemePicture({ theme, pair, className }: ThemePictureProps) {
  const [left, right] = pair

  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const stage = createStage(canvas, theme, sidesIn(theme, [left, right]), PICKER_VIEW)
    stage.draw(PICKER_SCENE)
    return () => stage.destroy()
  }, [theme, left, right])

  return <canvas ref={canvasRef} className={className} />
}
