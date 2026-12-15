# 33 - Tray, arm and stamp

**What to build:** A child can build. The tray sits down the left in two columns with all ten parts as large
icon-only buttons. Tap a part to arm it, tap the arena to stamp it, as many times as you like.
Press and slide shows a ghost that lands on lift. Part limits show as dots. See the spec's
"The editor" section and [the editor ticket](10-editor-for-six-year-olds.md).

**Blocked by:** 32 (Play, pause, reset and speed)

**Status:** ready-for-agent

- [ ] The tray reads its parts, limits and settings from the mode through the seam
- [ ] An armed part stays armed and wiggles; tapping it again puts it down
- [ ] A stamped part snaps to the grid (blocks to a coarser one) and takes the side of the half it lands in
- [ ] Press and slide shows a ghost that follows and lands on lift; on touch the ghost rides above the fingertip
- [ ] A side part's tray icon is drawn half in each side's colour
- [ ] Limits show as dots under the icon, one row per side in that side's colour; a used dot goes hollow
- [ ] With none left for that side the tray icon shakes and nothing is placed
- [ ] The tray and arena are locked during a run
- [ ] Works with a mouse and with touch; no hover is needed anywhere
- [ ] Tested as iwft, reading the arena through the snapshot hook

**Notes:** The editor prototype (branch `core-clash-editor-prototype`, variant "D - Tray and ring") is the reference for feel. Evidence, not code to port.
