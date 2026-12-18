# 51 - Cannons swing smoothly through a wider arc

Status: resolved
Blocked by: none
Branch: `boing` (goes into PR #252, before launch)

## Why

Ed, 2026-12-16: "They should swing more and do it continuously." Today a cannon sweeps plus
or minus 7.5 degrees in five steps, one step per shot (spec.md:368, `engine/cannons.ts`), so
shots fly on five fixed lines and the barrel only moves when it fires.

## What to build

- Every cannon swings smoothly around the aim its builder set, like a pendulum, for the whole
  match, whether or not it is firing. A shot leaves at the angle the barrel has at that moment.
- Starting figures, as two named constants in one place: 20 degrees each way, one full swing
  (there and back) every 4 seconds, eased at the ends (a sine). Ed will tune them by eye.
  Ticket 52 replaced the sine with an even sweep that rests at the aim and at each end
  (ADR 0143).
- The swing comes from match time in simulation steps, never the wall clock, so a match stays
  deterministic and the balance check repeatable.
- Nothing new for the builder to set and nothing new in a saved map: the map format does not
  change. In build mode the cannon rests at its set aim, as now.
- The barrel is drawn at the current angle in every frame of play (it already follows the aim).
- spec.md line 368 and ticket 08/27 wording ("with a small sweep") are updated to say what
  ships. The firing-style setting stays as it is.

## Acceptance

- [x] Unit tests: the angle over time (centre at the set aim, extremes at plus and minus the
      constant, period as set, same result for the same step count); a shot's direction equals
      the barrel angle at the step it fires; an idle cannon with an empty pool still swings.
- [x] A component test shows the drawn barrel angle changing between frames while no shot is
      fired, using the existing cue log, without a fixed-time wait.
- [x] Saved maps from before this change load and play; the map format tests are untouched.
- [ ] `balance:check` is run and its figures are in the report, beside the figures from before
      the change. If a mark fails, report it and park: no mark is loosened and no other
      balance figure is changed to pass.
- [x] Screenshots or a short frame strip of a match in Chromium and WebKit show the swing;
      paths in the report.
- [x] typecheck, lint, unit and component tests green.

## Out of scope

A per-cannon swing setting. New firing styles. Showing the swing arc in build mode.
