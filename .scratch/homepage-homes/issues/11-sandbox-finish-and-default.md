# 11 - Sandbox: phone fixes, final look, becomes the default

Status: ready-for-agent
Blocked by: 07, 08, 09, 10
Model: Opus
Gate: four-view screenshots against toy-a.html, then HANDS-ON STOP 1
Prototype: toy-a.html
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

Finish the sandbox as a whole and make it the default.

- Fix the two rough edges Ed named: the moving Boids label overlapping other labels, and the hint text sitting over the sand bed on a phone.
- With all eleven apps on at 390x844, nothing overlaps, every label is readable and every link has a 44px target. This is the all-on default; do not ship a smaller phone set (decision 5).
- The first two seconds of arriving feel like the prototype: what is already in motion, what settles.
- Flip the default home constant to `sandbox` (decision 19) and update the tests that assumed `polish`.

## Acceptance

- [ ] iwft at 390x844 and 1440x800 with every app on: no two labels intersect, none sits under the chip, the picker or the hint; no horizontal overflow.
- [ ] iwft: a first-time visitor gets the sandbox, and the `polish` chunk is not requested.
- [ ] Whole hub suite green.
- [ ] Screenshots of the full home at the four views beside the prototype's.

## After this ticket

The orchestrator stops for hands-on stop 1 and starts the dev server. Ed looks at the shell, picker, Cards and Sandbox, and approves the blurbs in `for-user.md`.
