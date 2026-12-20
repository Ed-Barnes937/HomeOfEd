# 02 - Home preferences store

Status: done (PR #257, merged into homepage-homes)
Blocked by: none
Model: Sonnet
Gate: unit tests green
Prototype: none
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

One logic module for everything the homepage saves on the device (spec, "Home preferences"). No UI. It takes a small storage interface; ship the `localStorage` implementation and an in-memory fake. It takes the app list as an argument, so it does not wait on ticket 01.

- **Chosen home**: read synchronously, write, default passed in by the caller. An unknown or corrupt value reads as the default.
- **Sandbox toggles**: stored as the set of switched-off ids. `isOn(id)`, `setOn(id, on)`. `setOn` refuses, and reports that it refused, when the change would leave fewer than 2 released apps on. A not-yet-released app cannot be toggled and never counts. An id no longer in the registry is ignored. A stored set that already breaks the rule (apps were removed) reads as repaired, not as a crash.
- **Last opened**: `stamp(id, now)`, and an ordering helper that returns the apps most recently opened first, then registry order for the never opened.
- Storage that throws (private mode, quota) degrades to in-memory for the session.

## Acceptance

- [ ] Unit tests for each rule above, including: the third-from-last app can be switched off and the next attempt is refused; HEIG is not counted; a new app is on by default; corrupt JSON reads as defaults; a throwing storage does not throw to the caller.
- [ ] No React import in the module.
