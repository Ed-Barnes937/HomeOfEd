import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium, type Page } from '@playwright/test'
import { createServer } from 'vite'

import type { Snapshot } from '../src/engine/index.ts'
import plain from '../src/maps/starters/plain.json' with { type: 'json' }

const APP_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outArgument = process.argv[2]
if (!outArgument) throw new Error('usage: node scripts/watchTest.ts <out dir> [theme]')
const OUT_DIR = resolve(outArgument)
const THEME = process.argv[3]
const PORT = Number(process.env.WATCH_TEST_PORT ?? 3944)
const VIEWPORT = { width: 1440, height: 900 }
const SCALE = 2
const TICK_MS = 17
const LONGEST_MS = 300_000
const HOOK_KEY = '__boingTestHook'
const ARENA_WIDTH = 120

const SIDES = '1. which side is which'
const MAKE_AND_EAT = '2. droppers make and collectors eat'
const DOUBLER_STREAK = '3. a doubler brightens and sends back with a streak'
const BIGGER_OUT = '4. brighter in means bigger out, and the pool shows on the cannons'
const SHOTS_MEET = '5. the bigger shot wins where shots meet'
const CRACKS = '6. blocks and cores crack'

const EXTRAS = [
  { kind: 'dropper', x: 18, y: 3, size: 0 },
  { kind: 'dropper', x: 24, y: 3, size: 0 },
  { kind: 'dropper', x: 36, y: 3, size: 0 },
  { kind: 'doubler', x: 21, y: 29, size: 8 },
  { kind: 'doubler', x: 39, y: 29, size: 8 },
]
const WATCH_MAP = {
  ...plain,
  mirrorLink: false,
  parts: [
    ...plain.parts,
    ...EXTRAS.flatMap((part, at) => [
      { id: 40 + at, turn: 0, ...part },
      { id: 90 + at, turn: 12, ...part, x: ARENA_WIDTH - part.x },
    ]),
  ],
}

interface Box {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

interface Frame {
  readonly step: number
  readonly png: string
}

interface Line {
  readonly line: string
  readonly frames: Frame[]
  readonly crop: Box
  readonly note: string
}

interface Summary {
  readonly step: number
  readonly pools: readonly number[]
  readonly flying: number
  readonly marbles: readonly { side: number; value: number; x: number; y: number }[]
  readonly shots: readonly { id: number; side: number; value: number; x: number; y: number }[]
  readonly hurt: readonly { kind: string; side: number; x: number; y: number }[]
  readonly coresLeft: readonly number[]
}

function around(x: number, y: number, width: number, height: number): Box {
  const left = Math.min(Math.max(x - width / 2, 0), ARENA_WIDTH - width)
  const top = Math.min(Math.max(y - height / 2, 0), 72 - height)
  return { x: left, y: top, width, height }
}

async function summary(page: Page): Promise<Summary> {
  return page.getByTestId('arena').evaluate((arena, key) => {
    const hook = (arena as unknown as Record<string, { snapshot(): Snapshot }>)[key]!
    const snapshot = hook.snapshot()
    const hurt = snapshot.parts.filter(
      (part) => (part.damage ?? 0) > 0 && (part.damage ?? 0) < (part.health ?? 0),
    )
    const cores = snapshot.parts.filter((part) => part.kind === 'core')
    return {
      step: snapshot.step,
      pools: snapshot.pools,
      flying: snapshot.queued.filter((queued) => snapshot.step - queued.queuedAt < 24).length,
      marbles: snapshot.marbles.map(({ side, value, x, y }) => ({ side, value, x, y })),
      shots: snapshot.shots.map(({ id, side, value, x, y }) => ({ id, side, value, x, y })),
      hurt: hurt.map(({ kind, side, x, y }) => ({ kind, side, x, y })),
      coresLeft: [0, 1].map(
        (side) =>
          cores.filter((core) => core.side === side && (core.damage ?? 0) < (core.health ?? 1))
            .length,
      ),
    }
  }, HOOK_KEY)
}

function meeting(now: Summary, tried: Set<string>) {
  for (const left of now.shots.filter((shot) => shot.side === 0)) {
    for (const right of now.shots.filter((shot) => shot.side === 1)) {
      if (left.value === right.value || tried.has(`${left.id}:${right.id}`)) continue
      if (Math.hypot(left.x - right.x, left.y - right.y) < 3) return { left, right }
    }
  }
  return null
}

async function composeSheet(page: Page, lines: readonly Line[], end: string): Promise<void> {
  await page.evaluate(
    async ({ lines, end, arenaWidth }) => {
      document.body.style.margin = '0'
      document.body.style.background = '#3b3847'
      const sheet = document.createElement('div')
      Object.assign(sheet.style, {
        display: 'grid',
        gap: '20px',
        padding: '20px',
        font: '600 16px system-ui',
        color: '#f3ead6',
        width: 'max-content',
      })
      document.body.replaceChildren(sheet)
      const load = async (png: string) => {
        const image = new Image()
        image.src = `data:image/png;base64,${png}`
        await image.decode()
        return image
      }
      for (const { line, frames, crop, note } of lines) {
        const block = document.createElement('section')
        const title = document.createElement('div')
        title.textContent = `${line} - ${note}`
        const row = document.createElement('div')
        Object.assign(row.style, { display: 'flex', gap: '12px', marginTop: '6px' })
        for (const frame of frames) {
          const image = await load(frame.png)
          const scale = image.naturalWidth / arenaWidth
          const canvas = document.createElement('canvas')
          canvas.width = crop.width * scale
          canvas.height = crop.height * scale
          canvas.style.width = `${canvas.width / 2}px`
          canvas
            .getContext('2d')!
            .drawImage(
              image,
              crop.x * scale,
              crop.y * scale,
              canvas.width,
              canvas.height,
              0,
              0,
              canvas.width,
              canvas.height,
            )
          const figure = document.createElement('figure')
          figure.style.margin = '0'
          const caption = document.createElement('figcaption')
          caption.textContent = `step ${frame.step}`
          caption.style.font = '400 13px system-ui'
          figure.append(canvas, caption)
          row.append(figure)
        }
        block.append(title, row)
        sheet.append(block)
      }
      const last = document.createElement('section')
      last.textContent = '7. last core broken loses - the page at the end'
      const image = await load(end)
      image.style.cssText = 'display:block;width:960px;margin-top:6px'
      last.append(image)
      sheet.append(last)
    },
    { lines, end, arenaWidth: ARENA_WIDTH },
  )
}

const server = await createServer({
  root: APP_DIR,
  logLevel: 'error',
  server: { port: PORT, strictPort: true },
})
await server.listen()
const base = `http://localhost:${PORT}`
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] })

try {
  mkdirSync(OUT_DIR, { recursive: true })
  const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: SCALE })
  await page.clock.install()
  await page.goto(`${base}/`)
  const arena = page.getByTestId('arena')
  await arena.waitFor()
  if (THEME) {
    const paintbrush = page.getByRole('button', { name: 'Themes and colours' })
    await paintbrush.click()
    await page.getByRole('radio', { name: THEME, exact: true }).check()
    await paintbrush.click()
  }
  await page.getByRole('button', { name: 'Shelf', exact: true }).click()
  const shelf = page.getByRole('group', { name: 'Shelf' })
  const chooser = page.waitForEvent('filechooser')
  await shelf.getByRole('button', { name: 'Load maps', exact: true }).click()
  await (
    await chooser
  ).setFiles({
    name: 'watch.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(WATCH_MAP)),
  })
  await shelf.getByRole('button', { name: 'Map 2', exact: true }).click()
  await page.waitForTimeout(500)
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await page.clock.pauseAt(Date.now() + 1_000)

  const shoot = async (step: number): Promise<Frame> => ({
    step,
    png: (await arena.screenshot()).toString('base64'),
  })
  const found = new Map<string, Line>()
  const wanted = (line: string) => !found.has(line)
  const keep = (line: Line) => found.set(line.line, line)
  const most = { pool: 0, marble: 0, shot: 0 }
  let end: string | null = null

  const tried = new Set<string>()

  async function stepOn(ticks: number): Promise<Frame> {
    await page.clock.runFor(TICK_MS * ticks)
    const now = await summary(page)
    return shoot(now.step)
  }

  async function watchMeet(left: Summary['shots'][number], right: Summary['shots'][number]) {
    tried.add(`${left.id}:${right.id}`)
    const [small, big] = left.value < right.value ? [left, right] : [right, left]
    const frames: Frame[] = []
    for (let tick = 0; tick < 8; tick++) {
      await page.clock.runFor(TICK_MS)
      const now = await summary(page)
      frames.push(await shoot(now.step))
      const left = new Set(now.shots.map((shot) => shot.id))
      if (left.has(small.id)) continue
      if (!left.has(big.id)) return null
      return [...frames.slice(-3), await stepOn(3)]
    }
    return null
  }

  for (let elapsed = 0; elapsed < LONGEST_MS && !end; elapsed += TICK_MS) {
    await page.clock.runFor(TICK_MS)
    const now = await summary(page)
    const bySide = [0, 1].map((side) => now.marbles.filter((marble) => marble.side === side))

    if (wanted(SIDES) && now.step > 180 && bySide.every((marbles) => marbles.length >= 3)) {
      keep({
        line: SIDES,
        frames: [await shoot(now.step)],
        crop: { x: 0, y: 0, width: ARENA_WIDTH, height: 72 },
        note: 'the whole arena, each side in its own colour',
      })
    } else if (
      wanted(MAKE_AND_EAT) &&
      bySide[0]!.length >= 4 &&
      bySide[0]!.some((marble) => marble.y > 29 && Math.abs(marble.x - 30) < 10)
    ) {
      keep({
        line: MAKE_AND_EAT,
        frames: [await shoot(now.step), await stepOn(2), await stepOn(2)],
        crop: around(30, 19, 36, 38),
        note: 'marbles leave the dropper, the collector takes them',
      })
    } else if (wanted(DOUBLER_STREAK) && now.flying > 0) {
      keep({
        line: DOUBLER_STREAK,
        frames: [await shoot(now.step), await stepOn(3), await stepOn(3)],
        crop: around(30, 16, 36, 32),
        note: `${now.flying} marble(s) streaking from the doubler back to the dropper`,
      })
    }
    const backedUp = Math.max(...now.pools)
    if (backedUp >= 2 && backedUp > most.pool && most.pool < 5) {
      const side = now.pools.indexOf(backedUp)
      keep({
        line: BIGGER_OUT,
        frames: [await shoot(now.step), await stepOn(1), await stepOn(2), await stepOn(3)],
        crop: around(side === 0 ? 14 : 106, 40, 28, 30),
        note: `side ${side} pool at ${backedUp}: the cannon fills, then fires a bigger shot`,
      })
    }
    const meet = wanted(SHOTS_MEET) ? meeting(now, tried) : null
    const meetFrames = meet && (await watchMeet(meet.left, meet.right))
    if (meet && meetFrames) {
      const at = { x: (meet.left.x + meet.right.x) / 2, y: (meet.left.y + meet.right.y) / 2 }
      keep({
        line: SHOTS_MEET,
        frames: meetFrames,
        crop: around(at.x, at.y, 24, 16),
        note: `side 0 shot ${meet.left.value} meets side 1 shot ${meet.right.value}`,
      })
    }
    const core = now.hurt.find((part) => part.kind === 'core')
    const block = now.hurt.find((part) => part.kind === 'block' && part.side === core?.side)
    if (wanted(CRACKS) && core && block) {
      keep({
        line: CRACKS,
        frames: [await shoot(now.step)],
        crop: around((core.x + block.x) / 2, (core.y + block.y) / 2, 32, 32),
        note: `a cracked core and a cracked block on side ${core.side}`,
      })
    }
    if (now.coresLeft.some((left) => left === 0)) {
      await page.clock.runFor(2_500)
      end = (await page.screenshot()).toString('base64')
      console.log(`match over at step ${now.step}; cores left ${now.coresLeft.join(' and ')}`)
    }
    most.pool = Math.max(most.pool, backedUp)
    most.marble = Math.max(most.marble, ...now.marbles.map((marble) => marble.value))
    most.shot = Math.max(most.shot, ...now.shots.map((shot) => shot.value))
  }

  console.log(`most: pool ${most.pool}, marble ${most.marble}, shot ${most.shot}`)
  for (const line of found.values()) console.log(`${line.line}: ${line.note}`)
  if (!end) throw new Error('the match did not end in time')
  writeFileSync(resolve(OUT_DIR, 'watch-end.png'), Buffer.from(end, 'base64'))
  await composeSheet(
    page,
    [...found.values()].sort((a, b) => a.line.localeCompare(b.line)),
    end,
  )
  await page.screenshot({ path: resolve(OUT_DIR, 'watch-test.png'), fullPage: true })
  console.log(`watch test sheet in ${OUT_DIR}`)
} finally {
  await browser.close()
  await server.close()
}
