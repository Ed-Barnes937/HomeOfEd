# 11 - Sandbox: phone fixes, final look, becomes the default

Status: done
Blocked by: 07, 08, 09, 10, 21
Model: Opus
Gate: four-view screenshots against toy-a.html, then HANDS-ON STOP 1
Prototype: toy-a.html
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

Finish the sandbox as a whole and make it the default.

- Fix the two rough edges Ed named: the moving Boids label overlapping other labels, and the hint text sitting over the sand bed on a phone.
- With all eleven apps on at 390x844, nothing overlaps, every label is readable and every link has a 44px target. This is the all-on default; do not ship a smaller phone set (decision 5).
- The first two seconds of arriving feel like the prototype: what is already in motion, what settles.
- Look notes carried from round 4 (`../reports/07.md`, `08.md`, `09.md`): on a
  phone the Silt label sits on Fleet's big planet, the Boids and Armoury labels
  are about 8px apart, Silt's stream passes under the HEIG label, and the sword
  is at scale 0.78 against the prototype's 0.72; on desktop the boing block
  touches the boop label and the Boids flock drifts up to about y 8. Nudge
  slots in `slots.ts` to settle these.
- The hint text and the hover blurb from the prototype are not built yet
  (ticket 06 left them out). Build both. The blurb text is the registry's
  drafted blurb, never the prototype's.
- Flip the default home constant to `sandbox` (decision 19) and update the tests that assumed `polish`.

## Acceptance

- [ ] iwft at 390x844 and 1440x800 with every app on: no two labels intersect, none sits under the chip, the picker or the hint; no horizontal overflow.
- [ ] iwft: a first-time visitor gets the sandbox, and the `polish` chunk is not requested.
- [ ] iwft: with `polish` saved, the sandbox is never painted or fetched (the
      reverse of ticket 06's no-flash test, now that the default has flipped).
- [ ] Whole hub suite green.
- [ ] Screenshots of the full home at the four views beside the prototype's.

## After this ticket

The orchestrator stops for hands-on stop 1 and starts the dev server. Ed looks at the shell, picker, Cards and Sandbox, and approves the blurbs in `for-user.md`.

## Not in this ticket

The stage mechanics from the toy tickets (frame-rate independence, `dispose()`,
rebuild on width only, fallback overlap, poke-test hardening) are ticket 21,
which merges first.
