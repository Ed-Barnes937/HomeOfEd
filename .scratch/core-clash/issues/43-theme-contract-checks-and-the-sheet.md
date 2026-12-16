# 43 - Theme contract, checks and the sheet

**What to build:** Toy box is completed to the full theme contract, and automatic checks prove a theme reads
in every colour pair a child can pick. A hidden sheet page shows every drawing. This lands
before any second theme. See the spec's "Themes and colours" section and
[the theme contract](20-theme-contract-and-checks.md).

**Blocked by:** 41 (Sound on toy box), 42 (Side colours and the paintbrush)

**Status:** ready-for-agent

- [ ] The theme contract is one interface: backdrop; every part kind as placed, ghost, tray icon, three damage stages where it can be hurt, and each setting that changes behaviour; four marble looks; one shot design at eight sizes; the mode layer; an effect entry per moment; a sound per moment and editor sound; the page furniture's style; smooth or stepped motion; the picker picture
- [ ] Toy box supplies all of it, including three damage stages and an effect entry for every moment (an entry may say "nothing")
- [x] The tray, ring, shelf and buttons are page furniture restyled by the theme; one shared set of button icons is recoloured by it
- [ ] Completeness check: any part kind missing a state, or any moment missing an effect entry or a sound, in any theme, fails
- [ ] Tell-apart checks measure the baked pictures at the size they appear on the Air, for every theme and each of the 20 pairs: the two sides, the four marble values, and parts against the backdrop
- [ ] Pass marks are calibrated so red against pink fails and orange against teal passes, and are recorded in a file in the repo
- [ ] The checks are required in CI and a failure blocks the merge; no pair is ever disabled for one theme
- [ ] A colour-blind run writes a report kept in the repo and does not block, except that orange and teal must pass it in every theme
- [x] The sheet page shows every part, state, marble and shot in every theme and pair
- [x] The seven-line watch test from the spec holds in toy box
- [ ] The bench uses the heaviest theme available
- [ ] An ADR records four code-drawn themes with colour-alone sides, and the theme contract and its checks

**Notes:** This is one of the two largest tickets. If it will not fit one context, split at the natural line: the contract and completeness check first, then the tell-apart checks, pass marks and the sheet. How the measuring is done (which colour difference, which colour-blind simulation, where baking runs in CI) is this ticket's call.
