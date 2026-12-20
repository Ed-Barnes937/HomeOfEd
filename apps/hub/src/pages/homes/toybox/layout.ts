import type { AppEntry } from '../../appRegistry.ts'
import { rotatedBounds, type Scene } from './scene.ts'
import type { ToySize } from './toy.ts'

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export interface ToyToPlace {
  id: string
  size: ToySize
  label: ToySize
  tilt: number
  nest: boolean
}

export interface RestingPlace {
  id: string
  x: number
  y: number
  rotation: number
  nested: boolean
  toy: Box
  label: Box
  tilt: number
}

export interface ToyLayout {
  scale: number
  places: RestingPlace[]
}

export interface LaidOutToys extends ToyLayout {
  tries: number
}

const GAP = 8
const MAX_TILT = 14
const NEST_TILT = -1
const TRIES = 900
const CANDIDATES = 32
const SETTLE_AFTER = 150
const PROBE_TRIES = 8000
const PRECISION = 0.01
const STEP_UP = 0.01
const STEPS_UP = 3
const MIN_SCALE = 0.3
const SEED = 0x70b0c5
const SEEDS = 12
const ROOMY_ENOUGH = 0.6
const ROW_SLACK = 12
const LABEL_TARGET = 44
const CAPITAL_EM = 0.6
const LETTER_EM = 0.42

export function labelText(app: Pick<AppEntry, 'name' | 'href'>): string {
  return app.href === null ? `${app.name} - soon` : app.name
}

export function labelSize(text: string, phone: boolean): ToySize {
  const fontSize = phone ? 15 : 17
  const ems = [...text].reduce(
    (sum, char) => sum + (/[A-Z]/.test(char) ? CAPITAL_EM : LETTER_EM),
    0,
  )
  return { width: Math.ceil(28 + ems * fontSize), height: LABEL_TARGET }
}

export function toysToPlace(
  apps: readonly AppEntry[],
  sizeOf: (app: AppEntry) => ToySize,
  phone: boolean,
): ToyToPlace[] {
  return apps.map((app, i) => ({
    id: app.id,
    size: sizeOf(app),
    label: labelSize(labelText(app), phone),
    tilt: app.href === null ? -8 : ((i * 37) % 13) - 6,
    nest: app.href === null,
  }))
}

interface Effort {
  tries: number
  limit: number
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function overlaps(a: Box, b: Box, gap: number): boolean {
  return (
    a.x < b.x + b.width + gap &&
    b.x < a.x + a.width + gap &&
    a.y < b.y + b.height + gap &&
    b.y < a.y + a.height + gap
  )
}

function distance(a: Box, b: Box): number {
  const dx = Math.max(0, a.x - (b.x + b.width), b.x - (a.x + a.width))
  const dy = Math.max(0, a.y - (b.y + b.height), b.y - (a.y + a.height))
  return Math.hypot(dx, dy)
}

function within(inner: Box, outer: Box): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
  )
}

function placeAt(
  { id, tilt }: Pick<ToyToPlace, 'id' | 'tilt'>,
  centre: { x: number; y: number },
  art: ToySize,
  label: ToySize,
  rotation: number,
  nested: boolean,
): RestingPlace {
  const toy = { x: centre.x - art.width / 2, y: centre.y - art.height / 2, ...art }
  const labelY = nested ? toy.y - label.height : toy.y + toy.height
  return {
    id,
    x: centre.x,
    y: centre.y,
    rotation,
    nested,
    toy,
    label: { x: centre.x - label.width / 2, y: labelY, ...label },
    tilt,
  }
}

function fits(place: RestingPlace, area: Box, taken: readonly Box[]): boolean {
  return (
    within(place.toy, area) &&
    within(place.label, area) &&
    taken.every((box) => !overlaps(place.toy, box, GAP) && !overlaps(place.label, box, GAP))
  )
}

function roominess(place: RestingPlace, floor: Box, taken: readonly Box[]): number {
  const unit = {
    x: Math.min(place.toy.x, place.label.x),
    y: place.toy.y,
    width: Math.max(place.toy.width, place.label.width),
    height: place.toy.height + place.label.height,
  }
  const edge = Math.min(
    unit.x - floor.x,
    unit.y - floor.y,
    floor.x + floor.width - (unit.x + unit.width),
    floor.y + floor.height - (unit.y + unit.height),
  )
  return taken.reduce((least, box) => Math.min(least, distance(unit, box)), edge * 1.5)
}

interface Candidate {
  place: RestingPlace
  room: number
}

function tightest(candidates: readonly Candidate[]): RestingPlace {
  return candidates.reduce((best, next) => (next.room < best.room ? next : best)).place
}

function roomyEnough(candidates: readonly Candidate[], random: () => number): Candidate {
  const most = Math.max(...candidates.map((candidate) => candidate.room))
  const roomy = candidates.filter((candidate) => candidate.room >= most * ROOMY_ENOUGH)
  return roomy[Math.floor(random() * roomy.length)]!
}

function attempt(
  toys: readonly ToyToPlace[],
  scene: Scene,
  scale: number,
  seed: number,
  tight: boolean,
  work: Effort,
): RestingPlace[] | null {
  const random = seededRandom(seed)
  const screen = { x: 0, y: 0, ...scene.viewport }
  const taken: Box[] = [...scene.keepClear]
  const placed = new Map<string, RestingPlace>()
  const footprint = (toy: ToyToPlace) =>
    Math.max(toy.size.width * scale, toy.label.width) * (toy.size.height * scale + toy.label.height)
  const order = [...toys].sort(
    (a, b) => Number(b.nest) - Number(a.nest) || footprint(b) - footprint(a),
  )
  const feet: number[] = []
  const foot = (place: RestingPlace) => place.label.y + place.label.height
  const inRow = (place: RestingPlace) =>
    feet.filter((other) => Math.abs(other - foot(place)) <= ROW_SLACK).length >= 2
  let nested = false

  for (const toy of order) {
    const scaled = { width: toy.size.width * scale, height: toy.size.height * scale }
    let place: RestingPlace | null = null

    if (toy.nest && !nested) {
      const rotation = scene.boxArt.rotation + NEST_TILT
      const nestPlace = placeAt(
        toy,
        scene.nest,
        rotatedBounds(scaled.width, scaled.height, rotation),
        toy.label,
        rotation,
        true,
      )
      if (fits(nestPlace, screen, taken)) {
        place = nestPlace
        nested = true
      }
    }

    if (!place) {
      const obstacles = [...taken, scene.box]
      const candidates: Candidate[] = []
      for (let i = 0; i < TRIES && candidates.length < CANDIDATES && work.tries < work.limit; i++) {
        if (candidates.length > 0 && i >= SETTLE_AFTER) break
        work.tries++
        const rotation = (random() * 2 - 1) * MAX_TILT
        const art = rotatedBounds(scaled.width, scaled.height, rotation)
        const unitWidth = Math.max(art.width, toy.label.width)
        const unitHeight = art.height + toy.label.height
        const x = scene.floor.x + unitWidth / 2 + random() * (scene.floor.width - unitWidth)
        const y = scene.floor.y + art.height / 2 + random() * (scene.floor.height - unitHeight)
        const candidate = placeAt(toy, { x, y }, art, toy.label, rotation, false)
        if (!fits(candidate, scene.floor, obstacles) || (!scene.phone && inRow(candidate))) continue
        candidates.push({ place: candidate, room: roominess(candidate, scene.floor, obstacles) })
      }
      if (candidates.length === 0) return null
      place = tight ? tightest(candidates) : roomyEnough(candidates, random).place
      feet.push(foot(place))
    }

    taken.push(place.toy, place.label)
    placed.set(toy.id, place)
  }

  return toys.map((toy) => placed.get(toy.id)!)
}

function preferTight(scene: Scene, seedIndex: number): boolean {
  return scene.phone || seedIndex % 2 === 1
}

function settleAt(
  toys: readonly ToyToPlace[],
  scene: Scene,
  scale: number,
  work: Effort,
): RestingPlace[] | null {
  work.limit = work.tries + PROBE_TRIES
  for (let i = 0; i < SEEDS && work.tries < work.limit; i++) {
    const places = attempt(toys, scene, scale, SEED + i * 0x9e37, preferTight(scene, i), work)
    if (places) return places
  }
  return null
}

export function layoutToys(toys: readonly ToyToPlace[], scene: Scene): LaidOutToys {
  const work = { tries: 0, limit: 0 }
  const full = settleAt(toys, scene, scene.baseScale, work)
  if (full) return { scale: scene.baseScale, places: full, tries: work.tries }
  let settled = { scale: MIN_SCALE, places: settleAt(toys, scene, MIN_SCALE, work) }
  let tooBig = scene.baseScale
  while (settled.places && tooBig - settled.scale > PRECISION) {
    const scale = (settled.scale + tooBig) / 2
    const places = settleAt(toys, scene, scale, work)
    if (places) settled = { scale, places }
    else tooBig = scale
  }
  const bisected = settled.scale
  for (let step = 1; settled.places && step <= STEPS_UP; step++) {
    const scale = bisected + step * STEP_UP
    if (scale >= scene.baseScale) break
    const places = settleAt(toys, scene, scale, work)
    if (places) settled = { scale, places }
  }
  if (settled.places) return { scale: settled.scale, places: settled.places, tries: work.tries }
  const scale = MIN_SCALE
  return {
    scale,
    tries: work.tries,
    places: toys.map((toy) =>
      placeAt(
        toy,
        { x: scene.viewport.width / 2, y: scene.viewport.height / 2 },
        { width: toy.size.width * scale, height: toy.size.height * scale },
        toy.label,
        0,
        false,
      ),
    ),
  }
}
