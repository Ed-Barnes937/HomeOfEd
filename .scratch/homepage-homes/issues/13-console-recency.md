# 13 - Last opened: the shell stamps it, Console orders by it

Status: done (PR #279, merged into homepage-homes)
Blocked by: 12
Model: Sonnet
Gate: iwft green
Prototype: kid-b.html (the "Carry on" line)
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

Real recency in place of the prototype's stub (decision 12).

- The shell stamps the preferences store when a visitor follows an app link from any home. One mechanism in the shell, not one per home, and it does not delay or block the navigation.
- Console orders its tiles most recently opened first, then registry order, and starts focused on the first.
- The hero says "Carry on, 2 days ago" for an app with a stamp, in the coarse units `features/account/lastSaved.ts` uses, and nothing for an app with none. Share the elapsed-time wording with `savedAgo` only if that leaves `lastSaved.ts` simpler; otherwise write the small formatter beside the console.
- A first-time or signed-out visitor sees registry order and no line. Nothing about recency depends on being signed in.

## Acceptance

- [ ] iwft: following a link from the `polish` home and from the sandbox each stamp the app; then Console lists it first with a "Carry on" line.
- [ ] iwft: with no stamps, registry order and no line.
- [ ] Unit tests for the wording at just now, minutes, hours, days.
- [ ] The time comes from an injected clock in tests.
