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
    const painter = document.createElement('canvas')
    Object.assign(painter.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: `${canvas.clientWidth}px`,
      height: `${canvas.clientHeight}px`,
      visibility: 'hidden',
      pointerEvents: 'none',
    })
    document.body.append(painter)
    try {
      const stage = createStage(painter, theme, sidesIn(theme, [left, right]), PICKER_VIEW)
      try {
        stage.draw(PICKER_SCENE)
        canvas.width = painter.width
        canvas.height = painter.height
        canvas.getContext('2d')!.drawImage(painter, 0, 0)
      } finally {
        stage.destroy()
      }
    } finally {
      painter.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
      painter.remove()
    }
  }, [theme, left, right])

  return <canvas ref={canvasRef} className={className} />
}
