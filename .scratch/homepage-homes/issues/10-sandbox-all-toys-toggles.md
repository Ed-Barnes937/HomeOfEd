# 10 - Sandbox: the "all toys" list and its toggles

Status: done (PR #264, merged into homepage-homes)
Blocked by: 02, 06
Model: Opus
Gate: iwft green; list screenshots at four views
Prototype: toy-a.html (the all toys button and list)
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

The "all toys" button and list from the prototype, with the toggles Ed decided (decisions 4 to 7).

- The list holds every app in registry order. A released app has its link into the app and a toggle. A switched-off app stays listed, link working, toggle off. The not-yet-released app is listed with no link and no toggle.
- Toggling removes or restores the toy on the stage at once, and saves through the preferences store.
- When only 2 released apps are on, their toggles refuse to switch off and say why in a short line a child can read. The control is announced as unavailable to a screen reader, not silently inert.
- The button shows how many toys are on. The list is keyboard-operable and scrolls inside itself on a phone.

## Acceptance

- [ ] iwft: switching an app off removes its toy and label from the stage; it stays in the list with a working link; switching it on restores it.
- [ ] iwft: with 2 on, neither can be switched off, and the reason is shown (the named minimum test).
- [ ] iwft: HEIG has no link and no toggle, and switching off all but 2 released apps is possible with HEIG present.
- [ ] iwft: toggles survive a remount (the named persistence test).
- [ ] iwft: after switching apps off in the sandbox, the `polish` home still shows every app.
- [ ] Screenshots of the open list at the four views.
