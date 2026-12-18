import { type OnScreenRun, playOnScreen, type Speed } from '../../runner/onScreen/index.ts'
import { stressMatch } from '../../stress/stressMatch.ts'
import { createStage, FIRST_OPEN_PAIR, heaviestTheme, sidesIn, THEMES } from '../../themes/index.ts'
import { switchOnSoundForBench } from './benchSound.ts'
import { createMeasurement, type RunStats } from './measure.ts'

export interface BenchRunSettings {
  readonly canvas: HTMLCanvasElement
  readonly speed: Speed
  readonly seconds: number
  readonly readClock: () => number
}

export interface BenchRunResult {
  readonly stats: RunStats
  readonly visibleThroughout: boolean
}

export async function runBench({
  canvas,
  speed,
  seconds,
  readClock,
}: BenchRunSettings): Promise<BenchRunResult> {
  const measurement = createMeasurement(readClock, speed)
  const theme = heaviestTheme(THEMES)
  const stage = createStage(canvas, theme, sidesIn(theme, FIRST_OPEN_PAIR))
  const benchSound = switchOnSoundForBench()
  let visibleThroughout = !document.hidden
  const onVisibility = () => {
    if (document.hidden) visibleThroughout = false
  }
  document.addEventListener('visibilitychange', onVisibility)

  let startedAt: number | null = null
  const playing: { run: OnScreenRun | null } = { run: null }
  let finished = false
  let finish: () => void = () => {}
  const allDone = new Promise<void>((resolve) => {
    finish = resolve
  })

  async function startMatch() {
    const run = await playOnScreen({
      canvas,
      map: stressMatch.map,
      seed: stressMatch.seed,
      rules: stressMatch.rules,
      wrapEngine: (engine) => measurement.timeSteps(engine),
      onMoments: benchSound.hear,
      draw(snapshot) {
        stage.draw(snapshot)
        measurement.frame(snapshot.step)
        startedAt ??= readClock()
        if (!finished && readClock() - startedAt >= seconds * 1000) {
          finished = true
          finish()
        }
      },
      onOver: () => void Promise.resolve().then(restartMatch),
      onDone: () => {},
    })
    if (finished) {
      run.stop()
      return
    }
    run.setSpeed(speed)
    playing.run = run
  }

  async function restartMatch() {
    if (finished) return
    playing.run?.stop()
    playing.run = null
    measurement.matchRestarted()
    benchSound.restart()
    await startMatch()
  }

  measurement.playPressed()
  await startMatch()
  await allDone
  playing.run?.stop()
  benchSound.stop()
  stage.destroy()
  document.removeEventListener('visibilitychange', onVisibility)
  return { stats: measurement.result(), visibleThroughout }
}
