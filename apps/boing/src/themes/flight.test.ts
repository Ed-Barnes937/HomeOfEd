import { describe, expect, it } from 'vitest'

import { type PartView, type Point, type QueuedView, type Snapshot } from '../engine/index.ts'
import { confettiOf, HOP } from './cardboard/flight.ts'
import {
  type FlightTiming,
  flightTracker,
  type InFlight,
  type Puck,
  puckOf,
  streakOf,
} from './flight.ts'
import { flights } from './pixels/flights.ts'

const STREAK: FlightTiming = { steps: 24, lagSteps: 9, bow: 0.22 }

const QUEUED_AT = 10
const WHILE_QUEUED = [0, 3, 6, 12, 20]
const AFTER_LANDING = [22, 30, 45]

function part(id: number, kind: string, side: number, x: number, y: number): PartView {
  return { id, kind, side, x, y, angle: 0, size: kind === 'doubler' ? 10 : 0, setting: {} }
}

const PARTS: PartView[] = [
  part(1, 'doubler', 0, 40, 70),
  part(2, 'dropper', 0, 20, 6),
  part(3, 'doubler', 1, 60, 60),
  part(4, 'dropper', 1, 70, 12),
  part(5, 'doubler', 0, 30, 40),
  part(6, 'dropper', 0, 50, 40),
  part(7, 'doubler', 1, 70, 30),
  part(8, 'dropper', 1, 60, 50),
]

const UPWARD = { dropper: 2, by: 1, side: 0, value: 2, queuedAt: QUEUED_AT }
const UPWARD_RIGHT = { dropper: 4, by: 3, side: 1, value: 4, queuedAt: QUEUED_AT + 2 }
const LEVEL = { dropper: 6, by: 5, side: 0, value: 8, queuedAt: QUEUED_AT }
const DROPPER_BELOW = { dropper: 8, by: 7, side: 1, value: 2, queuedAt: QUEUED_AT }
const QUEUE: QueuedView[] = [UPWARD, UPWARD_RIGHT, LEVEL, DROPPER_BELOW]

function snapshot(steps: number, queued: QueuedView[]): Snapshot {
  return {
    step: QUEUED_AT + steps,
    pools: [0, 0],
    queued,
    parts: PARTS,
    marbles: [],
    cannons: [],
    shots: [],
  }
}

const FRAMES: Snapshot[] = [
  ...WHILE_QUEUED.map((steps) => snapshot(steps, QUEUE)),
  ...AFTER_LANDING.map((steps) => snapshot(steps, [])),
]

function rounded(n: number): number {
  return Math.round(n * 1e4) / 1e4
}

function xy({ x, y }: Point): string {
  return `${rounded(x)},${rounded(y)}`
}

function flown(timing: FlightTiming): InFlight[][] {
  const track = flightTracker(timing)
  return FRAMES.map((frame) => track(frame))
}

function progress(frames: InFlight[][]): string[][] {
  return frames.map((inFlight) =>
    inFlight.map(
      ({ flight, tail, head, queued }) =>
        `${flight.value}@${flight.queuedAt} tail ${rounded(tail)} head ${rounded(head)}${queued ? ' queued' : ''}`,
    ),
  )
}

describe('a doubled marble in flight', () => {
  it('bows each path away from the middle of the arena, including a level flight and one with the dropper below its doubler', () => {
    const [first] = flown(STREAK)
    expect(
      first!.map(({ flight }) => `${xy(flight.from)} via ${xy(flight.bend)} to ${xy(flight.to)}`),
    ).toMatchInlineSnapshot(`
      [
        "40,70 via 15.92,42.4 to 20,6",
        "60,60 via 75.56,38.2 to 70,12",
        "30,40 via 40,44.4 to 50,40",
        "70,30 via 69.4,42.2 to 60,50",
      ]
    `)
  })

  it('in toy box and neon, eases the head and lags the tail behind it until the trail is gone', () => {
    expect(progress(flown(STREAK))).toMatchInlineSnapshot(`
      [
        [
          "2@10 tail 0 head 0 queued",
          "4@12 tail 0 head 0 queued",
          "8@10 tail 0 head 0 queued",
          "2@10 tail 0 head 0 queued",
        ],
        [
          "2@10 tail 0 head 0.3301 queued",
          "4@12 tail 0 head 0.1199 queued",
          "8@10 tail 0 head 0.3301 queued",
          "2@10 tail 0 head 0.3301 queued",
        ],
        [
          "2@10 tail 0 head 0.5781 queued",
          "4@12 tail 0 head 0.4213 queued",
          "8@10 tail 0 head 0.5781 queued",
          "2@10 tail 0 head 0.5781 queued",
        ],
        [
          "2@10 tail 0.3301 head 0.875 queued",
          "4@12 tail 0.1199 head 0.8015 queued",
          "8@10 tail 0.3301 head 0.875 queued",
          "2@10 tail 0.3301 head 0.875 queued",
        ],
        [
          "2@10 tail 0.8411 head 0.9954 queued",
          "4@12 tail 0.7559 head 0.9844 queued",
          "8@10 tail 0.8411 head 0.9954 queued",
          "2@10 tail 0.8411 head 0.9954 queued",
        ],
        [
          "2@10 tail 0.9037 head 1",
          "4@12 tail 0.8411 head 1",
          "8@10 tail 0.9037 head 1",
          "2@10 tail 0.9037 head 1",
        ],
        [
          "2@10 tail 0.998 head 1",
          "4@12 tail 0.991 head 1",
          "8@10 tail 0.998 head 1",
          "2@10 tail 0.998 head 1",
        ],
        [],
      ]
    `)
  })

  it('in cardboard, hops on a slower, deeper bow', () => {
    const frames = flown(HOP)
    expect(frames[0]!.map(({ flight }) => xy(flight.bend))).toMatchInlineSnapshot(`
      [
        "10.8,44",
        "79.4,39",
        "40,46",
        "71,43",
      ]
    `)
    expect(progress(frames)).toMatchInlineSnapshot(`
      [
        [
          "2@10 tail 0 head 0 queued",
          "4@12 tail 0 head 0 queued",
          "8@10 tail 0 head 0 queued",
          "2@10 tail 0 head 0 queued",
        ],
        [
          "2@10 tail 0 head 0.2882 queued",
          "4@12 tail 0 head 0.1034 queued",
          "8@10 tail 0 head 0.2882 queued",
          "2@10 tail 0 head 0.2882 queued",
        ],
        [
          "2@10 tail 0 head 0.5149 queued",
          "4@12 tail 0 head 0.3703 queued",
          "8@10 tail 0 head 0.5149 queued",
          "2@10 tail 0 head 0.5149 queued",
        ],
        [
          "2@10 tail 0.1993 head 0.8134 queued",
          "4@12 tail 0 head 0.7343 queued",
          "8@10 tail 0.1993 head 0.8134 queued",
          "2@10 tail 0.1993 head 0.8134 queued",
        ],
        [
          "2@10 tail 0.7343 head 0.9767 queued",
          "4@12 tail 0.6356 head 0.9544 queued",
          "8@10 tail 0.7343 head 0.9767 queued",
          "2@10 tail 0.7343 head 0.9767 queued",
        ],
        [
          "2@10 tail 0.8134 head 1",
          "4@12 tail 0.7343 head 1",
          "8@10 tail 0.8134 head 1",
          "2@10 tail 0.8134 head 1",
        ],
        [
          "2@10 tail 0.9767 head 1",
          "4@12 tail 0.9544 head 1",
          "8@10 tail 0.9767 head 1",
          "2@10 tail 0.9767 head 1",
        ],
        [],
      ]
    `)
  })

  it('carries the puck at the head while queued', () => {
    expect(
      flown(STREAK).map((inFlight) =>
        inFlight
          .filter(({ queued }) => queued)
          .map(puckOf)
          .map((puck) => `${puck.side}x${puck.value} ${xy(puck)}`),
      ),
    ).toMatchInlineSnapshot(`
      [
        [
          "0x2 40,70",
          "1x4 60,60",
          "0x8 30,40",
          "1x2 70,30",
        ],
        [
          "0x2 27.1715,50.8209",
          "1x4 63.4267,54.7107",
          "0x8 36.6016,41.9459",
          "1x2 68.6451,37.5745",
        ],
        [
          "0x2 21.5694,35.1463",
          "1x4 69.3621,40.8505",
          "0x8 41.5625,42.1463",
          "1x2 66.365,42.6356",
        ],
        [
          "0x2 19.42,14.9625",
          "1x4 71.3751,22.2278",
          "0x8 47.5,40.9625",
          "1x2 62.2125,47.9813",
        ],
        [
          "0x2 19.9628,6.3368",
          "1x4 70.1686,12.8177",
          "0x8 49.9074,40.0406",
          "1x2 60.0868,49.9277",
        ],
        [],
        [],
        [],
      ]
    `)
  })

  it('lays the toy box and neon streak from a thin tail to a marble-sized head', () => {
    const streaks = flown(STREAK).map((inFlight) =>
      inFlight.map((flying) => {
        const dots: string[] = []
        streakOf(flying, (at, radius) => dots.push(`${xy(at)} r${rounded(radius)}`))
        return `${dots.length} dots, ${dots[0]} to ${dots.at(-1)}`
      }),
    )
    expect(streaks).toMatchInlineSnapshot(`
      [
        [
          "1 dots, 40,70 r0.75 to 40,70 r0.75",
          "1 dots, 60,60 r0.75 to 60,60 r0.75",
          "1 dots, 30,40 r0.75 to 30,40 r0.75",
          "1 dots, 70,30 r0.75 to 70,30 r0.75",
        ],
        [
          "149 dots, 40,70 r0.2 to 27.1715,50.8209 r0.75",
          "41 dots, 60,60 r0.2 to 63.4267,54.7107 r0.75",
          "46 dots, 30,40 r0.2 to 36.6016,41.9459 r0.75",
          "51 dots, 70,30 r0.2 to 68.6451,37.5745 r0.75",
        ],
        [
          "260 dots, 40,70 r0.2 to 21.5694,35.1463 r0.75",
          "139 dots, 60,60 r0.2 to 69.3621,40.8505 r0.75",
          "79 dots, 30,40 r0.2 to 41.5625,42.1463 r0.75",
          "88 dots, 70,30 r0.2 to 66.365,42.6356 r0.75",
        ],
        [
          "245 dots, 27.1715,50.8209 r0.2 to 19.42,14.9625 r0.75",
          "224 dots, 63.4267,54.7107 r0.2 to 71.3751,22.2278 r0.75",
          "74 dots, 36.6016,41.9459 r0.2 to 47.5,40.9625 r0.75",
          "83 dots, 68.6451,37.5745 r0.2 to 62.2125,47.9813 r0.75",
        ],
        [
          "70 dots, 19.4144,17.3476 r0.2 to 19.9628,6.3368 r0.75",
          "76 dots, 71.456,24.5307 r0.2 to 70.1686,12.8177 r0.75",
          "22 dots, 46.8215,41.1763 r0.2 to 49.9074,40.0406 r0.75",
          "25 dots, 62.7656,47.4096 r0.2 to 60.0868,49.9277 r0.75",
        ],
        [
          "45 dots, 19.4754,12.9277 r0.2 to 20,6 r0.75",
          "53 dots, 71.2338,20.2166 r0.2 to 70,12 r0.75",
          "14 dots, 48.0744,40.7657 r0.2 to 50,40 r0.75",
          "16 dots, 61.7285,48.4572 r0.2 to 60,50 r0.75",
        ],
        [
          "2 dots, 19.9842,6.1422 r0.2 to 20,6 r0.75",
          "4 dots, 70.0988,12.4735 r0.2 to 70,12 r0.75",
          "2 dots, 49.9609,40.0172 r0.2 to 50,40 r0.75",
          "2 dots, 60.0367,49.9695 r0.2 to 60,50 r0.75",
        ],
        [],
      ]
    `)
  })

  it('scatters cardboard confetti at fixed spacing between tail and head', () => {
    const confetti = flown(HOP).map((inFlight) =>
      inFlight.map((hop) => {
        const laid = confettiOf(hop)
        return laid.length === 0 ? 'none' : `${laid.length}, ${xy(laid[0]!)} to ${xy(laid.at(-1)!)}`
      }),
    )
    expect(confetti).toMatchInlineSnapshot(`
      [
        [
          "none",
          "none",
          "none",
          "none",
        ],
        [
          "11, 38.5985,68.7246 to 27.0958,55.185",
          "3, 61.2613,58.5933 to 63.592,55.74",
          "3, 31.6667,40.9167 to 35,42.25",
          "3, 70.0828,31.9645 to 69.8225,35.6805",
        ],
        [
          "21, 38.5985,68.7246 to 20.1618,40.2177",
          "11, 61.2613,58.5933 to 70.3547,43.7933",
          "6, 31.6667,40.9167 to 40,43",
          "6, 70.0828,31.9645 to 68.3669,40.7219",
        ],
        [
          "25, 29.0308,58.0071 to 17.8717,20.3724",
          "22, 61.2613,58.5933 to 72.9653,25.9733",
          "7, 35,42.25 to 45,42.25",
          "8, 69.8225,35.6805 to 64.4379,46.4497",
        ],
        [
          "10, 17.7965,23.8227 to 19.5741,7.8465",
          "9, 73.0667,29.3333 to 71.1253,15.5733",
          "3, 45,42.25 to 48.3333,40.9167",
          "3, 64.4379,46.4497 to 61.6213,48.8876",
        ],
        [
          "7, 17.9779,18.6258 to 19.5741,7.8465",
          "7, 72.8187,24.2733 to 70.5947,13.7933",
          "2, 46.6667,41.6667 to 48.3333,40.9167",
          "2, 63.1006,47.7041 to 61.6213,48.8876",
        ],
        [
          "none",
          "1, 70.5947,13.7933 to 70.5947,13.7933",
          "none",
          "none",
        ],
        [],
      ]
    `)
  })

  it('in pixels, hops straight in eight steps with a dotted trail', () => {
    const hops = FRAMES.map((frame) => {
      const trails = new Map<string, string[]>()
      const name = ({ side, value }: Puck) => `${side}x${value}`
      const pucks = flights(frame, (dot) => {
        trails.set(name(dot), [...(trails.get(name(dot)) ?? []), xy(dot)])
      })
      return pucks.map((puck) => {
        const trail = trails.get(name(puck)) ?? []
        return `${name(puck)} ${xy(puck)}, trail ${trail.length} to ${trail.at(-1) ?? 'none'}`
      })
    })
    expect(hops).toMatchInlineSnapshot(`
      [
        [
          "0x2 40,70, trail 0 to none",
          "1x4 60,60, trail 0 to none",
          "0x8 30,40, trail 0 to none",
          "1x2 70,30, trail 0 to none",
        ],
        [
          "0x2 37.5,61.9063, trail 17 to 37.639,62.3563",
          "1x4 60,60, trail 0 to none",
          "0x8 32.5,39.9063, trail 6 to 32.4982,39.9063",
          "1x2 68.75,32.4063, trail 6 to 68.8475,32.2185",
        ],
        [
          "0x2 35,53.8125, trail 34 to 35.1305,54.2349",
          "1x4 61.25,53.9063, trail 13 to 61.2057,54.1224",
          "0x8 35,39.8125, trail 11 to 34.9965,39.8126",
          "1x2 67.5,34.8125, trail 11 to 67.6951,34.437",
        ],
        [
          "0x2 30,37.625, trail 68 to 30.1134,37.9921",
          "1x4 63.75,41.7188, trail 38 to 63.7175,41.8774",
          "0x8 40,39.625, trail 21 to 39.993,39.6253",
          "1x2 65,39.625, trail 22 to 65.1596,39.3178",
        ],
        [
          "0x2 25,21.4375, trail 102 to 25.0963,21.7493",
          "1x4 67.5,23.4375, trail 75 to 67.4349,23.7547",
          "0x8 45,39.4375, trail 31 to 44.9895,39.4379",
          "1x2 62.5,44.4375, trail 33 to 62.6242,44.1985",
        ],
        [],
        [],
        [],
      ]
    `)
  })
})
