# 04 - The home picker

Status: done (PR #261, merged into homepage-homes)
Blocked by: 03
Model: Sonnet
Gate: iwft green; picker screenshots at four views
Prototype: none (decision 11)
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

The picker from the spec ("Home picker") and decision 11: a small "homes" button beside the who's-playing chip, opening a sheet of named thumbnails, one per registered home, the current one marked.

- Choosing a home saves it and swaps the home in place with no reload.
- Keyboard: the button is focusable, the sheet's options are a single group moved through with arrow keys, Enter or Space chooses, Escape closes, focus returns to the button.
- Big touch targets (44px or more). Each option is a picture and a name.
- Draw the `polish` thumbnail ("Cards") in code, in the page's style. Later homes add their own.
- The button and chip sit clear of each other and of the home beneath at 1440x800 and 390x844, light and dark.
- Because only `polish` exists yet, test switching with a second home registered by the test harness.

## Acceptance

- [ ] iwft: choosing a home swaps it without a navigation, and the choice survives a remount.
- [ ] iwft: the whole flow works by keyboard alone, and Escape restores focus.
- [ ] iwft: the current home is marked for a screen reader (`aria-checked` or equivalent).
- [ ] iwft: button and chip do not overlap each other at either size.
- [ ] Reduced motion: the sheet opens with no animation.
