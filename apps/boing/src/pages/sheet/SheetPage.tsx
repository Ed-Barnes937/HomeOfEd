import { useEffect, useMemo, useRef, useState } from 'react'

import { type Snapshot } from '../../engine/index.ts'
import { PLAIN_STARTER } from '../../maps/index.ts'
import { coreDestruction } from '../../modes/index.ts'
import { partKindsFor } from '../../parts/index.ts'
import { stillOf } from '../../runner/onScreen/index.ts'
import {
  allowedPairs,
  createStage,
  DRAWN_AT,
  everythingDrawn,
  type Ghost,
  PICKER_SCENE,
  PICKER_VIEW,
  type SidePair,
  sidesIn,
  type Theme,
  THEMES,
  type View,
} from '../../themes/index.ts'
import styles from './SheetPage.module.scss'

const PX_PER_STEP = 9.5
const SMALLEST_CELL = 8
const CELL_MARGIN = 2
const CELL_HEIGHT = 6
const CANNON_POOLS = [0, 1, 2, 4, 8, 16, 32]
const SIDES = [0, 1] as const
const PICKER_PICTURE = 'picker picture'

interface Cell {
  readonly label: string
  readonly snapshot: Snapshot
  readonly ghost: Ghost | null
  readonly width: number
}

function widthOf(snapshot: Snapshot, ghost: Ghost | null): number {
  const size = (snapshot.parts[0] ?? ghost?.part)?.size ?? 0
  return Math.max(SMALLEST_CELL, size + CELL_MARGIN)
}

function stageViewFor(cells: readonly Cell[]): View {
  const width = Math.max(...cells.map((cell) => cell.width))
  return {
    x: DRAWN_AT.x - width / 2,
    y: DRAWN_AT.y - CELL_HEIGHT / 2,
    width,
    height: CELL_HEIGHT,
  }
}

function sheetCells(): Cell[] {
  return everythingDrawn(partKindsFor(coreDestruction())).flatMap(({ thing, states }) => {
    const cells = states.map(({ state, snapshot, ghost }) => ({
      label: `${thing} ${state}`,
      snapshot,
      ghost,
      width: widthOf(snapshot, ghost),
    }))
    const placed = cells[0]
    if (thing !== 'cannon' || !placed) return cells
    return [
      ...cells,
      ...CANNON_POOLS.map((pool) => ({
        label: `cannon pool ${pool}`,
        snapshot: { ...placed.snapshot, pools: [pool, pool] },
        ghost: null,
        width: placed.width,
      })),
    ]
  })
}

function onSide(cell: Cell, side: number): Cell {
  const { snapshot, ghost } = cell
  return {
    ...cell,
    snapshot: {
      ...snapshot,
      parts: snapshot.parts.map((part) => ({ ...part, side })),
      marbles: snapshot.marbles.map((marble) => ({ ...marble, side })),
      shots: snapshot.shots.map((shot) => ({ ...shot, side })),
    },
    ghost: ghost && { ...ghost, part: { ...ghost.part, side } },
  }
}

function keyOf(theme: Theme, [left, right]: SidePair, label: string): string {
  return `${theme.name}|${left}|${right}|${label}`
}

function idOf(theme: Theme, [left, right]: SidePair): string {
  return `${theme.name}-${left}-${right}`.replaceAll(' ', '-')
}

function offscreenCanvas(view: View): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.className = styles.offscreen ?? ''
  canvas.style.width = `${view.width * PX_PER_STEP}px`
  canvas.style.height = `${view.height * PX_PER_STEP}px`
  document.body.append(canvas)
  return canvas
}

function copyInto(
  target: HTMLCanvasElement,
  source: HTMLCanvasElement,
  { from, width }: { readonly from: number; readonly width: number },
  { slot, of }: { readonly slot: number; readonly of: number },
) {
  const scale = source.width / from
  const copied = Math.round(width * scale)
  if (target.width !== copied * of || target.height !== source.height) {
    target.width = copied * of
    target.height = source.height
  }
  const left = Math.round(((from - width) / 2) * scale)
  target
    .getContext('2d')!
    .drawImage(source, left, 0, copied, source.height, slot * copied, 0, copied, source.height)
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()))
}

async function paintSheet(
  cells: readonly Cell[],
  canvasFor: (key: string) => HTMLCanvasElement | undefined,
  stopped: () => boolean,
): Promise<void> {
  for (const theme of THEMES) {
    const pairs = allowedPairs()
    const view = stageViewFor(cells)
    const cellCanvas = offscreenCanvas(view)
    const pickerCanvas = offscreenCanvas(PICKER_VIEW)
    const first = sidesIn(theme, pairs[0]!)
    const stage = createStage(cellCanvas, theme, first, view)
    const picker = createStage(pickerCanvas, theme, first, PICKER_VIEW)
    try {
      for (const pair of pairs) {
        if (stopped()) return
        const sides = sidesIn(theme, pair)
        stage.rebake(theme, sides)
        picker.rebake(theme, sides)
        for (const cell of cells) {
          const target = canvasFor(keyOf(theme, pair, cell.label))
          if (!target) continue
          for (const side of SIDES) {
            const { snapshot, ghost } = onSide(cell, side)
            stage.draw(snapshot, ghost)
            copyInto(
              target,
              cellCanvas,
              { from: view.width, width: cell.width },
              { slot: side, of: SIDES.length },
            )
          }
        }
        const pickerTarget = canvasFor(keyOf(theme, pair, PICKER_PICTURE))
        picker.draw(PICKER_SCENE)
        if (pickerTarget) {
          copyInto(
            pickerTarget,
            pickerCanvas,
            { from: PICKER_VIEW.width, width: PICKER_VIEW.width },
            { slot: 0, of: 1 },
          )
        }
        await nextFrame()
      }
    } finally {
      stage.destroy()
      picker.destroy()
      cellCanvas.remove()
      pickerCanvas.remove()
    }
  }
}

interface PairSheetProps {
  readonly theme: Theme
  readonly pair: SidePair
  readonly cells: readonly Cell[]
  readonly still: Snapshot | null
  readonly keep: (key: string) => (canvas: HTMLCanvasElement | null) => void
}

function PairSheet({ theme, pair, cells, still, keep }: PairSheetProps) {
  const [left, right] = pair
  const sides = useMemo(() => sidesIn(theme, [left, right]), [theme, left, right])
  const icons = useMemo(() => [...theme.trayIcons(sides)], [theme, sides])
  const mapPicture = useMemo(() => still && theme.pictures(sides)(still), [theme, sides, still])

  return (
    <section
      id={idOf(theme, pair)}
      aria-label={`${theme.name}, ${left} and ${right}`}
      className={styles.pair}
    >
      <h3 className={styles.pairName}>
        <span className={styles.swatch} style={{ background: sides[0] }} />
        {left}
        <span className={styles.swatch} style={{ background: sides[1] }} />
        {right}
      </h3>
      <div className={styles.cells}>
        {cells.map(({ label, width }) => (
          <figure key={label} className={styles.cell}>
            <canvas
              ref={keep(keyOf(theme, pair, label))}
              className={styles.drawing}
              style={{
                width: width * PX_PER_STEP * SIDES.length,
                height: CELL_HEIGHT * PX_PER_STEP,
              }}
            />
            <figcaption>{label}</figcaption>
          </figure>
        ))}
        {icons.map(([kind, icon]) => (
          <figure key={kind} className={styles.cell}>
            <img src={icon} alt="" className={styles.icon} />
            <figcaption>tray icon {kind}</figcaption>
          </figure>
        ))}
        <figure className={styles.cell}>
          <canvas
            ref={keep(keyOf(theme, pair, PICKER_PICTURE))}
            className={styles.drawing}
            style={{
              width: PICKER_VIEW.width * PX_PER_STEP,
              height: PICKER_VIEW.height * PX_PER_STEP,
            }}
          />
          <figcaption>{PICKER_PICTURE}</figcaption>
        </figure>
        <figure className={styles.cell}>
          {mapPicture && <img src={mapPicture} alt="" className={styles.map} />}
          <figcaption>map picture</figcaption>
        </figure>
      </div>
    </section>
  )
}

export function SheetPage() {
  const cells = useMemo(sheetCells, [])
  const pairs = useMemo(allowedPairs, [])
  const canvases = useRef(new Map<string, HTMLCanvasElement>())
  const [painted, setPainted] = useState(false)
  const [still, setStill] = useState<Snapshot | null>(null)

  const keep = useMemo(() => {
    const keepers = new Map<string, (canvas: HTMLCanvasElement | null) => void>()
    return (key: string) => {
      let keeper = keepers.get(key)
      if (!keeper) {
        keeper = (canvas) => {
          if (canvas) canvases.current.set(key, canvas)
          else canvases.current.delete(key)
        }
        keepers.set(key, keeper)
      }
      return keeper
    }
  }, [])

  useEffect(() => {
    let stopped = false
    void stillOf(PLAIN_STARTER).then((snapshot) => {
      if (!stopped) setStill(snapshot)
    })
    void paintSheet(
      cells,
      (key) => canvases.current.get(key),
      () => stopped,
    ).then(() => {
      if (!stopped) setPainted(true)
    })
    return () => {
      stopped = true
    }
  }, [cells])

  return (
    <main data-testid="sheet-page" aria-busy={!(painted && still)} className={styles.page}>
      {THEMES.map((theme) => (
        <section key={theme.name} aria-label={theme.name}>
          <h2 className={styles.themeName}>{theme.name}</h2>
          <nav className={styles.index}>
            {pairs.map((pair) => (
              <a key={pair.join()} href={`#${idOf(theme, pair)}`}>
                {pair.join(' and ')}
              </a>
            ))}
          </nav>
          {pairs.map((pair) => (
            <PairSheet
              key={pair.join()}
              theme={theme}
              pair={pair}
              cells={cells}
              still={still}
              keep={keep}
            />
          ))}
        </section>
      ))}
    </main>
  )
}
