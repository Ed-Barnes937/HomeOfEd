# 42 - Side colours and the paintbrush

**What to build:** Each side's colour can be picked from eight. A paintbrush button in the tray's top row,
usable only while building, opens a small wordless panel: the theme pictures, and a row of
colour dots for each side. See [name and look](11-name-and-look.md).

**Blocked by:** 33 (Tray, arm and stamp)

**Status:** ready-for-agent

- [ ] Eight colours in wheel order: orange, yellow, green, teal, blue, purple, pink, red
- [ ] The neighbour rule: a side cannot take the other side's colour or a colour next to it on the wheel; blocked dots are greyed; 20 pairs are allowed
- [ ] Sides open as orange and teal
- [ ] Changing a colour rebakes the sprites and recolours the arena, the tray and the shelf pictures
- [ ] The choice lives on the device and is remembered; a map knows only left and right
- [ ] The panel shows a picture per theme, each one fixed tiny scene (a core, a cannon, a few marbles) drawn live in the current colours; with one theme built there is one picture
- [ ] The chosen theme is remembered on the device
- [ ] Tested as iwft
